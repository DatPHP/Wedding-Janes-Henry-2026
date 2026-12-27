import { del, list } from "@vercel/blob";
import { sql } from "@vercel/postgres";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { MOMENTS_PREFIX, type RemovedDuplicates } from "@/lib/moments";

export const runtime = "nodejs";

/** File chưa có trong DB có thể đang được tải lên dở, chỉ dọn khi đã đủ cũ */
const ORPHAN_MIN_AGE_MS = 60 * 60 * 1000;

async function isAdmin(): Promise<boolean> {
    const session = (await cookies()).get("admin_session");
    const expected = process.env.ADMIN_SECRET;
    return !!expected && session?.value === expected;
}

async function listMomentBlobs() {
    const blobs = [];
    let cursor: string | undefined;
    do {
        const page = await list({ prefix: MOMENTS_PREFIX, limit: 1000, cursor });
        blobs.push(...page.blobs);
        cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
    return blobs;
}

/**
 * POST: xóa ảnh trùng khỏi DB và Blob, mỗi nhóm giữ lại ảnh tải lên trước nhất.
 * Chỉ tính là trùng khi nội dung file giống hệt (cùng etag và dung lượng), nên các ảnh
 * chụp liên tiếp trông gần giống nhau không bị xóa.
 */
export async function POST(): Promise<NextResponse> {
    if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    try {
        const [blobs, { rows }] = await Promise.all([
            listMomentBlobs(),
            sql`SELECT id, image_name, image_url FROM wedding_moments ORDER BY id ASC`,
        ]);

        const rowByUrl = new Map(rows.map((row) => [row.image_url as string, row]));
        const groups = new Map<string, typeof blobs>();
        for (const blob of blobs) {
            // Thiếu mã nội dung thì không đủ căn cứ để xóa
            if (!blob.etag) continue;
            const key = `${blob.etag}:${blob.size}`;
            groups.set(key, [...(groups.get(key) ?? []), blob]);
        }

        const duplicateIds: number[] = [];
        const orphanUrls: string[] = [];
        for (const group of groups.values()) {
            const saved = group
                .flatMap((blob) => rowByUrl.get(blob.url) ?? [])
                .sort((a, b) => a.id - b.id);
            // Không có ảnh nào trong album thì không có gì để giữ lại, bỏ qua
            if (saved.length === 0) continue;

            duplicateIds.push(...saved.slice(1).map((row) => row.id as number));
            for (const blob of group) {
                const age = Date.now() - new Date(blob.uploadedAt).getTime();
                if (!rowByUrl.has(blob.url) && age > ORPHAN_MIN_AGE_MS) orphanUrls.push(blob.url);
            }
        }

        // Xóa trong DB trước để trang chính không bao giờ trỏ tới file đã mất
        const removed =
            duplicateIds.length > 0
                ? (
                      await sql`
                          DELETE FROM wedding_moments
                          WHERE id = ANY(${`{${duplicateIds.join(",")}}`}::int[])
                          RETURNING image_name, image_url
                      `
                  ).rows
                : [];

        const urls = [...removed.map((row) => row.image_url as string), ...orphanUrls];
        const sizeByUrl = new Map(blobs.map((blob) => [blob.url, blob.size]));
        const result: RemovedDuplicates = {
            names: removed.map((row) => row.image_name as string),
            files: urls.length,
            bytes: urls.reduce((sum, url) => sum + (sizeByUrl.get(url) ?? 0), 0),
            blobError: false,
        };

        if (urls.length > 0) {
            try {
                await del(urls);
            } catch (error) {
                // File còn sót sẽ được dọn ở lần lọc sau
                console.error("Duplicate blob cleanup failed:", error);
                result.blobError = true;
            }
        }

        return NextResponse.json(result);
    } catch (error) {
        // 42P01: bảng chưa được tạo
        if ((error as { code?: string }).code === "42P01") {
            return NextResponse.json({ names: [], files: 0, bytes: 0, blobError: false } satisfies RemovedDuplicates);
        }
        console.error("POST /api/admin/moments/duplicates error:", error);
        return NextResponse.json({ error: "Could not remove duplicates" }, { status: 500 });
    }
}

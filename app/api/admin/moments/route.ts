import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { del } from "@vercel/blob";
import { sql } from "@vercel/postgres";
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { MOMENTS_PREFIX, MOMENT_MAX_UPLOAD_BYTES } from "@/lib/moments";

export const runtime = "nodejs";

async function isAdmin(): Promise<boolean> {
    const session = (await cookies()).get("admin_session");
    const expected = process.env.ADMIN_SECRET;
    return !!expected && session?.value === expected;
}

function jsonError(message: string, status: number) {
    return NextResponse.json({ error: message }, { status });
}

/** Chỉ nhận URL ảnh nằm trong thư mục moments/ của Vercel Blob */
function isMomentUrl(value: string): boolean {
    try {
        const url = new URL(value);
        return (
            url.protocol === "https:" &&
            url.hostname.endsWith(".public.blob.vercel-storage.com") &&
            url.pathname.startsWith(`/${MOMENTS_PREFIX}`)
        );
    } catch {
        return false;
    }
}

const saveSchema = z.object({
    url: z.string().refine(isMomentUrl, "Invalid image url"),
    name: z.string().trim().max(255).default(""),
    width: z.number().int().positive().max(20000),
    height: z.number().int().positive().max(20000),
    size: z.number().int().positive(),
});

/** Bảng được tạo ở lần lưu ảnh đầu tiên (dự án không có migration) */
async function ensureTable() {
    await sql`
        CREATE TABLE IF NOT EXISTS wedding_moments (
            id SERIAL PRIMARY KEY,
            image_name TEXT NOT NULL,
            image_url TEXT NOT NULL UNIQUE,
            width INTEGER NOT NULL,
            height INTEGER NOT NULL,
            size_bytes INTEGER NOT NULL,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
    `;
}

// ─── POST: cấp token để trình duyệt upload thẳng lên Blob ────────────────────
// Không dùng onUploadCompleted: PUT bên dưới là nơi lưu DB duy nhất.
export async function POST(request: Request): Promise<NextResponse> {
    if (!(await isAdmin())) return jsonError("Unauthorized", 401);

    try {
        const body = (await request.json()) as HandleUploadBody;
        const result = await handleUpload({
            body,
            request,
            onBeforeGenerateToken: async (pathname) => {
                if (!pathname.startsWith(MOMENTS_PREFIX)) throw new Error("Invalid upload path");
                return {
                    allowedContentTypes: ["image/jpeg"],
                    maximumSizeInBytes: MOMENT_MAX_UPLOAD_BYTES,
                    addRandomSuffix: true,
                };
            },
        });
        return NextResponse.json(result);
    } catch (error) {
        return jsonError((error as Error).message, 400);
    }
}

// ─── PUT: lưu ảnh vừa upload vào DB ──────────────────────────────────────────
export async function PUT(request: NextRequest): Promise<NextResponse> {
    if (!(await isAdmin())) return jsonError("Unauthorized", 401);

    const parsed = saveSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return jsonError(parsed.error.issues[0].message, 400);
    const { url, name, width, height, size } = parsed.data;

    try {
        await ensureTable();
        await sql`
            INSERT INTO wedding_moments (image_name, image_url, width, height, size_bytes)
            VALUES (${name}, ${url}, ${width}, ${height}, ${size})
            ON CONFLICT (image_url) DO NOTHING
        `;
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("PUT /api/admin/moments error:", error);
        // Không lưu được thì xóa file để không bỏ rác trên Blob
        await del(url).catch((err) => console.error("Blob cleanup failed:", err));
        return jsonError("DB save failed", 500);
    }
}

// ─── DELETE: xóa ảnh khỏi DB rồi khỏi Blob ───────────────────────────────────
export async function DELETE(request: NextRequest): Promise<NextResponse> {
    if (!(await isAdmin())) return jsonError("Unauthorized", 401);

    const body = await request.json().catch(() => null);
    const id = body?.id;
    if (!Number.isInteger(id)) return jsonError("Missing moment id", 400);

    try {
        const { rows } = await sql`DELETE FROM wedding_moments WHERE id = ${id} RETURNING image_url`;
        if (rows.length === 0) return jsonError("Moment not found", 404);

        try {
            await del(rows[0].image_url);
        } catch (error) {
            console.error("Blob cleanup failed:", error);
            return NextResponse.json({ success: true, warning: "Record deleted, Blob cleanup failed" });
        }
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("DELETE /api/admin/moments error:", error);
        return jsonError("Delete failed", 500);
    }
}

// ─── GET: danh sách ảnh cho trang admin ──────────────────────────────────────
export async function GET(): Promise<NextResponse> {
    if (!(await isAdmin())) return jsonError("Unauthorized", 401);

    try {
        const { rows } = await sql`
            SELECT id, image_name, image_url, width, height, size_bytes, created_at
            FROM wedding_moments
            ORDER BY id ASC
        `;
        return NextResponse.json(rows, { headers: { "Cache-Control": "no-store" } });
    } catch (error) {
        // 42P01: bảng chưa được tạo
        if ((error as { code?: string }).code === "42P01") return NextResponse.json([]);
        console.error("GET /api/admin/moments error:", error);
        return jsonError("Could not fetch moments", 500);
    }
}

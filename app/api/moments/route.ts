import { sql } from "@vercel/postgres";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const CACHE = { "Cache-Control": "public, s-maxage=10, stale-while-revalidate=30" };

/** GET /api/moments: ảnh khoảnh khắc đám cưới theo thứ tự đã tải lên */
export async function GET() {
    if (!process.env.POSTGRES_URL) {
        console.warn("[GET /api/moments] POSTGRES_URL is missing. Returning empty array.");
        return NextResponse.json([], { headers: CACHE });
    }

    try {
        const { rows } = await sql`
            SELECT id, image_url, width, height
            FROM wedding_moments
            ORDER BY id ASC
        `;
        return NextResponse.json(rows, { headers: CACHE });
    } catch (error) {
        // 42P01: bảng chưa được tạo vì admin chưa tải ảnh nào
        if ((error as { code?: string }).code === "42P01") {
            return NextResponse.json([], { headers: CACHE });
        }
        console.error("[GET /api/moments]", error);
        return NextResponse.json({ error: "Could not fetch moments" }, { status: 500 });
    }
}

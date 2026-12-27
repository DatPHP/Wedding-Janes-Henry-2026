/**
 * Vẽ thiệp mời cá nhân hoá (PNG) bằng Canvas 2D — không phụ thuộc thư viện ngoài.
 * Chỉ chạy ở trình duyệt.
 */

export interface InvitationData {
    script: string; // "Lễ Vu Quy" / "Lễ Thành Hôn"
    side: string; // "Nhà Gái" / "Nhà Trai"
    place: string;
    weekday: string;
    day: number;
    month: number;
    year: number;
    lunar: string;
    ceremony: { lead: string; time: [string, string]; venue: string; address: string };
    party: { receive: string; start: string; venueKind: string; venueName: string; address: string };
}

export const MAX_GUEST_NAME_LENGTH = 40;

const W = 1200;
const H = 2000;
const WINE = "#8E1B3A";
const INK = "#2B1D21";
const SOFT = "#6B4A53";
const CREAM = "#FFFBF4";
const CX = W / 2;

/** Đọc tên font thực tế (next/font đặt tên hash) từ class Tailwind */
function resolveFamily(className: string): string {
    const el = document.createElement("span");
    el.className = className;
    el.style.cssText = "position:absolute;visibility:hidden;pointer-events:none";
    el.textContent = "x";
    document.body.appendChild(el);
    const family = getComputedStyle(el).fontFamily;
    el.remove();
    return family;
}

/** Chữ giãn cách (không dùng ctx.letterSpacing để tương thích Safari/Firefox cũ) */
function spaced(ctx: CanvasRenderingContext2D, text: string, cx: number, y: number, spacing: number) {
    const chars = Array.from(text);
    const widths = chars.map((c) => ctx.measureText(c).width);
    const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
    let x = cx - total / 2;
    const prev = ctx.textAlign;
    ctx.textAlign = "left";
    chars.forEach((c, i) => {
        ctx.fillText(c, x, y);
        x += widths[i] + spacing;
    });
    ctx.textAlign = prev;
}

/** Ngắt dòng theo chiều rộng tối đa */
function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
    const words = text.split(/\s+/);
    const lines: string[] = [];
    let line = "";
    for (const w of words) {
        const test = line ? `${line} ${w}` : w;
        if (ctx.measureText(test).width > maxWidth && line) {
            lines.push(line);
            line = w;
        } else {
            line = test;
        }
    }
    if (line) lines.push(line);
    return lines;
}

function heart(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, color: string) {
    const s = size / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.9);
    ctx.bezierCurveTo(-s * 1.6, -s * 0.2, -s * 0.8, -s * 1.3, 0, -s * 0.45);
    ctx.bezierCurveTo(s * 0.8, -s * 1.3, s * 1.6, -s * 0.2, 0, s * 0.9);
    ctx.fill();
    ctx.restore();
}

function heartDivider(ctx: CanvasRenderingContext2D, y: number, half = 150) {
    ctx.save();
    ctx.strokeStyle = WINE;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 2;
    ctx.setLineDash([2, 8]);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(CX - half, y);
    ctx.lineTo(CX - 24, y);
    ctx.moveTo(CX + 24, y);
    ctx.lineTo(CX + half, y);
    ctx.stroke();
    ctx.restore();
    heart(ctx, CX, y, 22, WINE);
}

function corner(ctx: CanvasRenderingContext2D, x: number, y: number, rotate: number) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotate);
    ctx.strokeStyle = WINE;
    ctx.globalAlpha = 0.7;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 90);
    ctx.lineTo(0, 30);
    ctx.quadraticCurveTo(0, 0, 30, 0);
    ctx.lineTo(90, 0);
    ctx.stroke();
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(18, 90);
    ctx.lineTo(18, 42);
    ctx.quadraticCurveTo(18, 18, 42, 18);
    ctx.lineTo(90, 18);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = WINE;
    ctx.beginPath();
    ctx.arc(30, 30, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

/** Tên file an toàn: bỏ dấu, ký tự đặc biệt */
export function slugify(input: string): string {
    return (
        input
            .normalize("NFD")
            .replace(/[̀-ͯ]/g, "")
            .replace(/đ/g, "d")
            .replace(/Đ/g, "D")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "") || "khach-moi"
    );
}

export async function renderInvitationBlob(inv: InvitationData, guestName: string): Promise<Blob> {
    const name = guestName.trim().replace(/\s+/g, " ").slice(0, MAX_GUEST_NAME_LENGTH);

    const script = resolveFamily("font-script");
    const display = resolveFamily("font-display");
    const num = resolveFamily("font-serif"); // Playfair: chữ số cao (lining), dễ đọc giờ/địa chỉ

    // Đảm bảo font (kể cả subset tiếng Việt) đã tải trước khi vẽ
    const sample = `${name}${inv.script}${inv.side}${inv.place}${inv.weekday}${inv.lunar}Trân Trọng Kính Mời ÀẰẦỀỒỜỪỲÃẴẪỄỖỠỮỸẠẶẬỆỘỢỰỴ`;
    await Promise.all([
        document.fonts.load(`400 100px ${script}`, sample),
        document.fonts.load(`400 30px ${display}`, sample),
        document.fonts.load(`500 30px ${display}`, sample),
        document.fonts.load(`500 30px ${num}`, "0123456789:"),
        document.fonts.load(`600 30px ${num}`, "0123456789:"),
        document.fonts.load(`600 30px ${display}`, sample),
        document.fonts.load(`700 30px ${display}`, sample),
    ]);
    await document.fonts.ready;

    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Trình duyệt không hỗ trợ canvas");

    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";

    // ── Nền giấy kem ──
    ctx.fillStyle = CREAM;
    ctx.fillRect(0, 0, W, H);

    // ── Viền đôi + góc ──
    ctx.strokeStyle = WINE;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 3;
    ctx.strokeRect(40, 40, W - 80, H - 80);
    ctx.globalAlpha = 0.2;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(66, 66, W - 132, H - 132);
    ctx.globalAlpha = 1;
    corner(ctx, 84, 84, 0);
    corner(ctx, W - 84, 84, Math.PI / 2);
    corner(ctx, W - 84, H - 84, Math.PI);
    corner(ctx, 84, H - 84, -Math.PI / 2);

    // ── Vệt hồng loang sau tên và sau ngày ──
    const wash = (y: number, w: number, h: number, alpha: number) => {
        ctx.save();
        ctx.translate(CX, y);
        ctx.scale(1, h / w);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, w / 2);
        g.addColorStop(0, `rgba(247,182,200,${alpha})`);
        g.addColorStop(1, "rgba(247,182,200,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, w / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    };
    wash(450, 1000, 260, 0.55);
    wash(890, 900, 240, 0.5);

    // ── Tiêu đề ──
    ctx.fillStyle = WINE;
    ctx.font = `600 30px ${display}`;
    spaced(ctx, `${inv.side} · ${inv.place}`.toUpperCase(), CX, 160, 9);

    ctx.fillStyle = SOFT;
    ctx.font = `600 36px ${display}`;
    spaced(ctx, "TRÂN TRỌNG KÍNH MỜI", CX, 270, 12);

    // ── Tên khách (tự co cho vừa) ──
    ctx.fillStyle = WINE;
    let size = 170;
    const maxNameWidth = 900;
    do {
        ctx.font = `400 ${size}px ${script}`;
        size -= 4;
    } while (ctx.measureText(name).width > maxNameWidth && size > 48);
    ctx.font = `400 ${size + 4}px ${script}`;
    ctx.fillText(name, CX, 480);

    heartDivider(ctx, 555);

    // ── Tên lễ ──
    ctx.fillStyle = WINE;
    ctx.font = `400 150px ${script}`;
    ctx.fillText(inv.script, CX, 705);

    // ── Ngày ──
    ctx.font = `600 32px ${display}`;
    spaced(ctx, inv.weekday.toUpperCase(), CX, 805, 14);

    ctx.font = `500 200px ${num}`;
    ctx.fillText(String(inv.day).padStart(2, "0"), CX, 975);

    ctx.strokeStyle = WINE;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 2;
    for (const x of [CX - 190, CX + 190]) {
        ctx.beginPath();
        ctx.moveTo(x, 855);
        ctx.lineTo(x, 950);
        ctx.stroke();
    }
    ctx.globalAlpha = 1;

    ctx.font = `600 28px ${display}`;
    ctx.textAlign = "right";
    spacedRight(ctx, "THÁNG", CX - 215, 895, 6);
    ctx.font = `600 50px ${num}`;
    ctx.fillText(String(inv.month).padStart(2, "0"), CX - 215, 953);
    ctx.textAlign = "left";
    ctx.font = `600 28px ${display}`;
    spacedLeft(ctx, "NĂM", CX + 215, 895, 6);
    ctx.font = `600 50px ${num}`;
    ctx.fillText(String(inv.year), CX + 215, 953);
    ctx.textAlign = "center";

    ctx.fillStyle = SOFT;
    ctx.font = `italic 400 32px ${display}`;
    mixed(ctx, `(${inv.lunar})`, CX, 1035, `italic 400 32px ${display}`, `italic 400 28px ${num}`);

    heartDivider(ctx, 1100);

    // ── Nghi lễ ──
    ctx.fillStyle = WINE;
    ctx.font = `600 28px ${display}`;
    spaced(ctx, "NGHI LỄ", CX, 1165, 10);
    ctx.fillStyle = SOFT;
    ctx.font = `italic 400 30px ${display}`;
    ctx.fillText(inv.ceremony.lead, CX, 1207);

    ctx.fillStyle = WINE;
    mixed(ctx, `${inv.ceremony.time[0]} giờ ${inv.ceremony.time[1]}`, CX, 1285, `500 76px ${display}`, `500 66px ${num}`);

    ctx.fillStyle = INK;
    ctx.font = `700 34px ${display}`;
    spaced(ctx, inv.ceremony.venue.toUpperCase(), CX, 1340, 5);
    ctx.fillStyle = "#5B4A4F";
    ctx.font = `500 28px ${display}`;
    wrap(ctx, inv.ceremony.address, 840).forEach((l, i) => mixed(ctx, l, CX, 1380 + i * 36, `500 28px ${display}`, `500 25px ${num}`));

    heartDivider(ctx, 1470);

    // ── Tiệc ──
    ctx.fillStyle = WINE;
    ctx.font = `600 28px ${display}`;
    spaced(ctx, "TIỆC CƯỚI", CX, 1530, 10);

    ctx.fillStyle = SOFT;
    ctx.font = `600 22px ${display}`;
    spaced(ctx, "ĐÓN KHÁCH", CX - 200, 1575, 5);
    spaced(ctx, "KHAI TIỆC", CX + 200, 1575, 5);
    ctx.fillStyle = WINE;
    mixed(ctx, inv.party.receive, CX - 200, 1633, `600 54px ${display}`, `600 48px ${num}`);
    mixed(ctx, inv.party.start, CX + 200, 1633, `600 54px ${display}`, `600 48px ${num}`);
    ctx.strokeStyle = WINE;
    ctx.globalAlpha = 0.4;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(CX, 1585);
    ctx.lineTo(CX, 1640);
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.fillStyle = SOFT;
    ctx.font = `600 22px ${display}`;
    spaced(ctx, inv.party.venueKind.toUpperCase(), CX, 1700, 4);
    ctx.fillStyle = WINE;
    ctx.font = `700 56px ${display}`;
    spaced(ctx, inv.party.venueName.toUpperCase(), CX, 1765, 8);
    ctx.fillStyle = "#5B4A4F";
    ctx.font = `500 26px ${display}`;
    wrap(ctx, inv.party.address, 840).forEach((l, i) => mixed(ctx, l, CX, 1812 + i * 34, `500 26px ${display}`, `500 23px ${num}`));

    // ── Chân thiệp ──
    ctx.fillStyle = WINE;
    ctx.font = `400 46px ${script}`;
    ctx.fillText("Kiều Ngân & Văn Đạt", CX, 1912);

    return await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Không tạo được ảnh"))), "image/png");
    });
}

function spacedRight(ctx: CanvasRenderingContext2D, text: string, rightX: number, y: number, spacing: number) {
    const chars = Array.from(text);
    const widths = chars.map((c) => ctx.measureText(c).width);
    const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
    let x = rightX - total;
    ctx.textAlign = "left";
    chars.forEach((c, i) => {
        ctx.fillText(c, x, y);
        x += widths[i] + spacing;
    });
    ctx.textAlign = "right";
}

function spacedLeft(ctx: CanvasRenderingContext2D, text: string, leftX: number, y: number, spacing: number) {
    let x = leftX;
    Array.from(text).forEach((c) => {
        ctx.fillText(c, x, y);
        x += ctx.measureText(c).width + spacing;
    });
}

/**
 * Vẽ một dòng căn giữa, trong đó các cụm chữ số dùng font số riêng.
 * (Cormorant mặc định dùng số "old-style": 11 trông như "II", 0 như "o".)
 */
function mixed(ctx: CanvasRenderingContext2D, text: string, cx: number, y: number, textFont: string, numFont: string) {
    const parts = text.split(/(\d+)/).filter(Boolean);
    const fontOf = (p: string) => (/^\d/.test(p) ? numFont : textFont);
    const widths = parts.map((p) => {
        ctx.font = fontOf(p);
        return ctx.measureText(p).width;
    });
    let x = cx - widths.reduce((a, b) => a + b, 0) / 2;
    const prev = ctx.textAlign;
    ctx.textAlign = "left";
    parts.forEach((p, i) => {
        ctx.font = fontOf(p);
        ctx.fillText(p, x, y);
        x += widths[i];
    });
    ctx.textAlign = prev;
}

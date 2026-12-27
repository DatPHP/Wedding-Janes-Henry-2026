import { MapPin, CalendarHeart, Heart } from "lucide-react";
import InviteDownload from "@/components/InviteDownload";

/* ─────────────────────────────────────────────────────────────
   Bảng màu lấy từ thiệp in: đỏ rượu vang + hồng loang + giấy kem
───────────────────────────────────────────────────────────── */

// ───────────────────────── Dữ liệu (chính xác theo thiệp) ─────────────────────────
const mapTuGiaNhaGai = "https://www.google.com/maps/search/?api=1&query=18A+Quang+Trung,+Xa+Phu+Cat,+Tinh+Gia+Lai,+Vietnam";
const mapCatViet = "https://www.google.com/maps/search/?api=1&query=38+Tran+Quoc+Toan,+Xa+Phu+Cat,+Tinh+Gia+Lai,+Vietnam";
const mapTuGiaNhaTrai = "https://www.google.com/maps/search/?api=1&query=51C+Nguyen+Van+Tiet,+Phuong+Lai+Thieu,+Thanh+pho+Ho+Chi+Minh,+Vietnam";
const mapMimiPalace = "https://www.google.com/maps/search/?api=1&query=58A+Nguyen+Van+Tiet,+Phuong+Lai+Thieu,+Thanh+pho+Ho+Chi+Minh,+Vietnam";

// Nhà Gái: 28/11/2026, Lễ 09:00 + Tiệc 11:00-14:00 (UTC+7 → UTC)
const calendarLinkGai = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=L%E1%BB%85+Vu+Quy+Ki%E1%BB%81u+Ng%C3%A2n+%26+V%C4%83n+%C4%90%E1%BA%A1t+(Nh%C3%A0+G%C3%A1i)&dates=20261128T020000Z/20261128T070000Z&details=L%E1%BB%85+Vu+Quy%3A+09%3A00+t%E1%BA%A1i+T%C6%B0+Gia%0ATi%E1%BB%87c+c%C6%B0%E1%BB%9Bi%3A+NH+C%C3%A1t+Vi%E1%BB%87t%2C+38+Tr%E1%BA%A7n+Qu%E1%BB%91c+To%E1%BA%A3n%0A%C4%90%C3%B3n+kh%C3%A1ch%3A+11%3A00+-+Khai+ti%E1%BB%87c%3A+11%3A30&location=18A+Quang+Trung%2C+X%C3%A3+Ph%C3%B9+C%C3%A1t%2C+T%E1%BB%89nh+Gia+Lai";
// Nhà Trai: 06/12/2026, Lễ 09:00 + Tiệc 11:00-14:00 (UTC+7 → UTC)
const calendarLinkTrai = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=L%E1%BB%85+Th%C3%A0nh+H%C3%B4n+Ki%E1%BB%81u+Ng%C3%A2n+%26+V%C4%83n+%C4%90%E1%BA%A1t+(Nh%C3%A0+Trai)&dates=20261206T020000Z/20261206T070000Z&details=L%E1%BB%85+Th%C3%A0nh+H%C3%B4n%3A+09%3A00+t%E1%BA%A1i+T%C6%B0+Gia%0ATi%E1%BB%87c+c%C6%B0%E1%BB%9Bi%3A+MIMI+PALACE%2C+58A+Nguy%E1%BB%85n+V%C4%83n+Ti%E1%BA%BFt%0A%C4%90%C3%B3n+kh%C3%A1ch%3A+11%3A00+-+Khai+ti%E1%BB%87c%3A+12%3A00&location=58A+Nguy%E1%BB%85n+V%C4%83n+Ti%E1%BA%BFt%2C+P.+Lai+Thi%C3%AAu%2C+TP.+H%E1%BB%93+Ch%C3%AD+Minh";

interface Invite {
    key: string;
    script: string;          // tên lễ (chữ thư pháp)
    side: string;            // Nhà Gái / Nhà Trai
    place: string;           // địa danh ngắn
    weekday: string;
    day: number;
    month: number;
    year: number;
    lunar: string;
    ceremony: { lead: string; time: [string, string]; venue: string; address: string; mapHref: string };
    party: { receive: string; start: string; venueKind: string; venueName: string; address: string; mapHref: string };
    calendarHref: string;
    calendarLabel: string;
}

const invites: Invite[] = [
    {
        key: "gai",
        script: "Lễ Vu Quy",
        side: "Nhà Gái",
        place: "Gia Lai",
        weekday: "Thứ Bảy",
        day: 28,
        month: 11,
        year: 2026,
        lunar: "Nhằm ngày 20 tháng 10 năm Bính Ngọ",
        ceremony: {
            lead: "Lễ Vu Quy được cử hành tại tư gia",
            time: ["09", "00"],
            venue: "Tư Gia Nhà Gái",
            address: "18A Quang Trung, Xã Phù Cát, Tỉnh Gia Lai",
            mapHref: mapTuGiaNhaGai,
        },
        party: {
            receive: "11:00",
            start: "11:30",
            venueKind: "Nhà hàng tiệc cưới",
            venueName: "Cát Việt",
            address: "38 Trần Quốc Toản, Xã Phù Cát, Tỉnh Gia Lai",
            mapHref: mapCatViet,
        },
        calendarHref: calendarLinkGai,
        calendarLabel: "Lưu lịch 28/11",
    },
    {
        key: "trai",
        script: "Lễ Thành Hôn",
        side: "Nhà Trai",
        place: "TP. Hồ Chí Minh",
        weekday: "Chủ Nhật",
        day: 6,
        month: 12,
        year: 2026,
        lunar: "Nhằm ngày 28 tháng 10 năm Bính Ngọ",
        ceremony: {
            lead: "Hôn lễ được cử hành tại tư gia",
            time: ["09", "00"],
            venue: "Tư Gia Nhà Trai",
            address: "51C Nguyễn Văn Tiết, P. Lái Thiêu, TP. Hồ Chí Minh",
            mapHref: mapTuGiaNhaTrai,
        },
        party: {
            receive: "11:00",
            start: "12:00",
            venueKind: "Trung tâm hội nghị · Tiệc cưới",
            venueName: "Mimi Palace",
            address: "58A Nguyễn Văn Tiết, P. Lái Thiêu, TP. Hồ Chí Minh",
            mapHref: mapMimiPalace,
        },
        calendarHref: calendarLinkTrai,
        calendarLabel: "Lưu lịch 06/12",
    },
];

// ───────────────────────── Thành phần nhỏ ─────────────────────────

/** Đường kẻ chấm + trái tim, giống đường chấm trên thiệp */
function HeartDivider({ className = "" }: { className?: string }) {
    return (
        <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden>
            <span className={`h-px w-16 border-t border-dotted border-wine/50`} />
            <Heart size={12} className="fill-[#8E1B3A] text-[#8E1B3A]" />
            <span className={`h-px w-16 border-t border-dotted border-wine/50`} />
        </div>
    );
}

/** Họa tiết góc thiệp */
function Corner({ pos }: { pos: "tl" | "tr" | "bl" | "br" }) {
    const place = {
        tl: "top-3 left-3",
        tr: "top-3 right-3 rotate-90",
        br: "bottom-3 right-3 rotate-180",
        bl: "bottom-3 left-3 -rotate-90",
    }[pos];
    return (
        <svg className={`absolute ${place} h-9 w-9 text-wine opacity-70`} viewBox="0 0 36 36" fill="none" aria-hidden>
            <path d="M2 34V10C2 5.6 5.6 2 10 2h24" stroke="currentColor" strokeWidth="1.2" />
            <path d="M8 34V14c0-3.3 2.7-6 6-6h20" stroke="currentColor" strokeWidth="0.6" />
            <circle cx="10" cy="10" r="1.8" fill="currentColor" />
        </svg>
    );
}

/** Lịch tháng mini — ngày cưới được đánh dấu bằng trái tim (như thiệp nhà gái) */
function MiniCalendar({ month, year, highlight }: { month: number; year: number; highlight: number }) {
    const offset = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7; // T2 = 0
    const total = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const cells: (number | null)[] = [...Array(offset).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
    const heads = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

    return (
        <div className="mx-auto w-full max-w-[17rem]" aria-label={`Lịch tháng ${month}/${year}`}>
            <div className={`grid grid-cols-7 gap-y-1 text-center font-display text-[11px] font-semibold uppercase tracking-wider text-wine/80`}>
                {heads.map((h) => (
                    <span key={h} className="pb-1">{h}</span>
                ))}
                {cells.map((d, i) =>
                    d === null ? (
                        <span key={`b${i}`} />
                    ) : d === highlight ? (
                        <span key={d} className="relative mx-auto flex h-7 w-7 items-center justify-center">
                            <Heart size={28} className="absolute fill-[#8E1B3A] text-[#8E1B3A]" />
                            <span className="relative -mt-0.5 text-[11px] font-bold text-white">{d}</span>
                        </span>
                    ) : (
                        <span key={d} className="py-0.5 text-[12px] font-medium text-[#4A3A3F]">{d}</span>
                    ),
                )}
            </div>
        </div>
    );
}

/** Nhãn nhỏ viết hoa giãn chữ */
function Eyebrow({ children }: { children: React.ReactNode }) {
    return (
        <p className={`font-display text-[13px] font-semibold uppercase tracking-[0.32em] text-wine`}>
            {children}
        </p>
    );
}

function InviteCard({ inv }: { inv: Invite }) {
    return (
        <article className="group relative">
            {/* Bóng đổ như tấm thiệp cứng đặt trên bàn */}
            <div className="absolute inset-x-6 -bottom-3 h-8 rounded-[50%] bg-[#8E1B3A]/15 blur-xl transition-opacity duration-500 group-hover:opacity-70" aria-hidden />

            <div className="relative overflow-hidden rounded-md bg-[#FFFBF4] px-6 pb-10 pt-12 shadow-[0_18px_45px_-18px_rgba(142,27,58,0.35)] ring-1 ring-[#8E1B3A]/15 transition-transform duration-500 group-hover:-translate-y-1.5 sm:px-10">
                {/* Viền đôi */}
                <div className={`pointer-events-none absolute inset-2.5 border border-wine/45`} aria-hidden />
                <div className={`pointer-events-none absolute inset-4 border border-wine/20`} aria-hidden />
                <Corner pos="tl" /><Corner pos="tr" /><Corner pos="bl" /><Corner pos="br" />

                {/* ── Tiêu đề ── */}
                <header className="relative text-center">
                    <Eyebrow>{inv.side} · {inv.place}</Eyebrow>
                    <h3 className={`mt-2 font-script text-[3.4rem] leading-[1.15] sm:text-6xl text-wine`}>
                        {inv.script}
                    </h3>
                    <HeartDivider className="mt-2" />
                </header>

                {/* ── Ngày — điểm nhấn lớn nhất ── */}
                <div className="relative mt-8 text-center">
                    {/* Vệt hồng loang như thiệp nhà gái */}
                    <div
                        className="pointer-events-none absolute left-1/2 top-1/2 h-32 w-[88%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-[#F7B6C8]/45 blur-2xl"
                        aria-hidden
                    />
                    <p className={`relative font-display text-sm font-semibold uppercase tracking-[0.4em] text-wine`}>
                        {inv.weekday}
                    </p>
                    <div className="relative mt-1 flex items-center justify-center gap-4 sm:gap-6">
                        <div className={`text-right font-display text-xs font-semibold uppercase leading-tight tracking-[0.25em] text-wine`}>
                            Tháng
                            <span className="block text-2xl tracking-normal">{String(inv.month).padStart(2, "0")}</span>
                        </div>
                        <span className={`h-16 w-px border-wine/50 border-l`} aria-hidden />
                        <span className={`font-display text-8xl font-medium leading-none sm:text-[7rem] text-wine`}>
                            {String(inv.day).padStart(2, "0")}
                        </span>
                        <span className={`h-16 w-px border-wine/50 border-l`} aria-hidden />
                        <div className={`text-left font-display text-xs font-semibold uppercase leading-tight tracking-[0.25em] text-wine`}>
                            Năm
                            <span className="block text-2xl tracking-normal">{inv.year}</span>
                        </div>
                    </div>
                    <p className="relative mt-2 font-display text-[15px] italic text-[#6B4A53]">
                        ({inv.lunar})
                    </p>
                </div>

                {/* ── Lịch mini ── */}
                <div className="relative mt-7">
                    <MiniCalendar month={inv.month} year={inv.year} highlight={inv.day} />
                </div>

                <HeartDivider className="mt-8" />

                {/* ── Nghi lễ ── */}
                <section className="relative mt-8 text-center">
                    <Eyebrow>Nghi lễ</Eyebrow>
                    <p className="mt-2 font-display text-[15px] italic text-[#6B4A53]">{inv.ceremony.lead}</p>
                    <p className={`mt-3 font-display text-5xl font-medium leading-none text-wine`}>
                        {inv.ceremony.time[0]}
                        <span className="mx-2 align-middle text-xl font-semibold uppercase tracking-[0.2em]">giờ</span>
                        {inv.ceremony.time[1]}
                    </p>
                    <p className="mt-4 font-display text-xl font-semibold uppercase tracking-[0.14em] text-[#2B1D21]">
                        {inv.ceremony.venue}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-[#5B4A4F]">{inv.ceremony.address}</p>
                    <a
                        href={inv.ceremony.mapHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`mt-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-wine underline-offset-4 hover:underline`}
                    >
                        <MapPin size={13} /> Chỉ đường tư gia
                    </a>
                </section>

                <HeartDivider className="mt-8" />

                {/* ── Tiệc cưới ── */}
                <section className="relative mt-8 text-center">
                    <Eyebrow>Tiệc cưới</Eyebrow>
                    <p className="mt-2 font-display text-[15px] italic text-[#6B4A53]">
                        Trân trọng kính mời đến dự buổi tiệc chung vui
                    </p>

                    <div className="mt-4 grid grid-cols-2 divide-x divide-[#8E1B3A]/30">
                        <div className="px-2">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#6B4A53]">Đón khách</p>
                            <p className={`mt-1 font-display text-4xl font-semibold text-wine`}>{inv.party.receive}</p>
                        </div>
                        <div className="px-2">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#6B4A53]">Khai tiệc</p>
                            <p className={`mt-1 font-display text-4xl font-semibold text-wine`}>{inv.party.start}</p>
                        </div>
                    </div>

                    <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#6B4A53]">
                        {inv.party.venueKind}
                    </p>
                    <p className={`mt-1 font-display text-4xl font-bold uppercase tracking-[0.12em] sm:text-5xl text-wine`}>
                        {inv.party.venueName}
                    </p>
                    <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-[#5B4A4F]">{inv.party.address}</p>
                </section>

                {/* ── Hành động ── */}
                <div className="relative mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
                    <a
                        href={inv.party.mapHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-[#8E1B3A] px-6 py-3 text-sm font-semibold tracking-wide text-white shadow-md shadow-[#8E1B3A]/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#751630] hover:shadow-lg"
                    >
                        <MapPin size={16} /> Xem bản đồ
                    </a>
                    <a
                        href={inv.calendarHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center justify-center gap-2 rounded-full border border-wine/40 bg-white/60 px-6 py-3 text-sm font-semibold tracking-wide text-wine transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#8E1B3A] hover:text-white`}
                    >
                        <CalendarHeart size={16} /> {inv.calendarLabel}
                    </a>
                    <InviteDownload invite={inv} fileKey={inv.key === "gai" ? "nha-gai" : "nha-trai"} />
                </div>
            </div>
        </article>
    );
}

// ───────────────────────── Section chính ─────────────────────────

export default function EventInfo() {
    return (
        <section className="relative overflow-hidden bg-gradient-to-b from-white via-[#FFF3F6] to-white px-4 py-24 text-center lining-nums sm:px-6">
            {/* Nền hoa nhẹ */}
            <div className="absolute left-0 top-0 h-72 w-72 -translate-x-1/2 -translate-y-1/3 rounded-full bg-accent-light opacity-70 blur-3xl" aria-hidden />
            <div className="absolute bottom-0 right-0 h-96 w-96 translate-x-1/3 translate-y-1/4 rounded-full bg-accent-light opacity-70 blur-3xl" aria-hidden />

            <div className="relative z-10 mx-auto max-w-6xl">
                {/* ── Tiêu đề section ── */}
                <header className="mb-12">
                    <Eyebrow>Trân trọng kính mời</Eyebrow>
                    <h2 className={`mt-3 font-script text-6xl leading-tight sm:text-7xl text-wine`}>
                        Thiệp Mời Hôn Lễ
                    </h2>
                    <p className="mx-auto mt-3 max-w-xl font-display text-lg italic text-[#6B4A53]">
                        Sự hiện diện của quý khách là niềm vinh hạnh cho gia đình chúng tôi
                    </p>
                    <HeartDivider className="mt-5" />
                </header>

                {/* ── Dải thời gian hai chặng ── */}
                <ol className="mx-auto mb-14 flex max-w-2xl items-start justify-center gap-3 sm:gap-6" aria-label="Hai lễ cưới">
                    {invites.map((inv, i) => (
                        <li key={inv.key} className="contents">
                            {i === 1 && (
                                <div className="mt-5 flex flex-1 items-center" aria-hidden>
                                    <span className={`h-px flex-1 border-t border-dashed border-wine/40`} />
                                    <Heart size={18} className="mx-2 fill-[#8E1B3A] text-[#8E1B3A]" />
                                    <span className={`h-px flex-1 border-t border-dashed border-wine/40`} />
                                </div>
                            )}
                            <div className="text-center">
                                <p className={`font-display text-3xl font-semibold leading-none sm:text-4xl text-wine`}>
                                    {String(inv.day).padStart(2, "0")}.{String(inv.month).padStart(2, "0")}
                                </p>
                                <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6B4A53]">
                                    {inv.script}
                                </p>
                                <p className="text-xs text-[#6B4A53]">{inv.place}</p>
                            </div>
                        </li>
                    ))}
                </ol>

                {/* ── Hai tấm thiệp ── */}
                <div className="grid gap-10 lg:grid-cols-2 lg:gap-12">
                    {invites.map((inv) => (
                        <InviteCard key={inv.key} inv={inv} />
                    ))}
                </div>

                <p className={`mt-14 font-script text-3xl text-wine`}>With Love, Kiều Ngân &amp; Văn Đạt</p>
            </div>
        </section>
    );
}

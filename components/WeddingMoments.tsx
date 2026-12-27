"use client";

import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { Camera, ChevronLeft, ChevronRight, X } from "lucide-react";
import FadeIn from "@/components/FadeIn";
import { useMoments } from "@/lib/useMoments";
import type { Moment } from "@/lib/moments";

const PAGE_SIZE = 12;
const SWIPE_DISTANCE = 50;

const altText = (index: number) => `Khoảnh khắc đám cưới ${index + 1}`;

interface LightboxProps {
    moments: Moment[];
    index: number;
    onChange: (index: number) => void;
    onClose: () => void;
}

function Lightbox({ moments, index, onChange, onClose }: LightboxProps) {
    const touchX = useRef<number | null>(null);
    const closeRef = useRef<HTMLButtonElement>(null);

    const step = useCallback(
        (delta: number) => onChange((index + delta + moments.length) % moments.length),
        [index, moments.length, onChange]
    );

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
            if (e.key === "ArrowLeft") step(-1);
            if (e.key === "ArrowRight") step(1);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [step, onClose]);

    // Khóa cuộn trang, đưa focus vào lightbox và trả lại khi đóng
    useEffect(() => {
        const opener = document.activeElement as HTMLElement | null;
        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        closeRef.current?.focus();
        return () => {
            document.body.style.overflow = previous;
            opener?.focus({ preventScroll: true });
        };
    }, []);

    const arrow =
        "absolute top-1/2 -translate-y-1/2 w-11 h-11 md:w-12 md:h-12 rounded-full bg-black/40 hover:bg-white/25 text-white flex items-center justify-center transition";

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Xem ảnh khoảnh khắc đám cưới"
            className="fixed inset-0 z-[120] bg-black/90 backdrop-blur-xl animate-fade-in"
            onClick={onClose}
            onTouchStart={(e) => {
                touchX.current = e.touches.length === 1 ? e.touches[0].clientX : null;
            }}
            onTouchEnd={(e) => {
                if (touchX.current === null) return;
                const distance = e.changedTouches[0].clientX - touchX.current;
                touchX.current = null;
                if (moments.length > 1 && Math.abs(distance) > SWIPE_DISTANCE) step(distance > 0 ? -1 : 1);
            }}
        >
            <div className="absolute inset-x-2 inset-y-16 md:inset-x-20">
                <Image
                    key={moments[index].id}
                    src={moments[index].image_url}
                    alt={altText(index)}
                    fill
                    className="object-contain"
                    sizes="100vw"
                    priority
                />
            </div>

            <p className="absolute left-5 top-6 text-sm text-white/80">
                {index + 1} / {moments.length}
            </p>
            <button
                ref={closeRef}
                onClick={onClose}
                aria-label="Đóng"
                className="absolute right-3 top-3 w-11 h-11 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center transition"
            >
                <X size={22} />
            </button>

            {moments.length > 1 && (
                <>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            step(-1);
                        }}
                        aria-label="Ảnh trước"
                        className={`${arrow} left-3`}
                    >
                        <ChevronLeft size={26} />
                    </button>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            step(1);
                        }}
                        aria-label="Ảnh sau"
                        className={`${arrow} right-3`}
                    >
                        <ChevronRight size={26} />
                    </button>
                </>
            )}
        </div>
    );
}

/** Chỉ hiển thị khi admin đã tải lên ít nhất 1 ảnh */
export default function WeddingMoments() {
    const moments = useMoments();
    const [visible, setVisible] = useState(PAGE_SIZE);
    const [openIndex, setOpenIndex] = useState<number | null>(null);
    const close = useCallback(() => setOpenIndex(null), []);

    if (moments.length === 0) return null;

    // Mỗi ảnh rộng theo đúng tỉ lệ nên các ảnh cùng hàng luôn cao bằng nhau và không bị cắt
    const rowHeight =
        moments.length === 1
            ? "[--row:420px] [--row-max:420px] md:[--row:620px] md:[--row-max:620px]"
            : "[--row:150px] [--row-max:300px] md:[--row:260px] md:[--row-max:420px]";

    return (
        <section
            id="moments"
            className="relative overflow-hidden bg-gradient-to-b from-[#FFF0F3] via-white to-white px-4 py-24 md:px-8 md:py-32"
        >
            <FadeIn className="mx-auto max-w-6xl text-center">
                <header className="mb-12 md:mb-16">
                    <p className="mb-3 flex items-center justify-center gap-2 text-xs font-medium uppercase tracking-[0.25em] text-[#C9A96E] md:text-sm">
                        <Camera size={14} /> Ngày Chung Đôi
                    </p>
                    <h2 className="mb-4 font-serif text-4xl tracking-wide text-[#3B1C2C] md:text-5xl lg:text-6xl">
                        Khoảnh Khắc Đám Cưới
                    </h2>
                    <p className="mx-auto max-w-2xl font-serif text-base italic leading-relaxed text-neutral-500 md:text-lg">
                        Cảm ơn bạn đã cùng chúng mình viết nên một ngày thật đẹp.
                    </p>
                </header>

                <div className={`flex flex-wrap justify-center gap-2 md:gap-4 ${rowHeight}`}>
                    {moments.slice(0, visible).map((moment, index) => {
                        const ratio = moment.width / moment.height;
                        return (
                            <button
                                key={moment.id}
                                type="button"
                                onClick={() => setOpenIndex(index)}
                                aria-label={`Phóng to ảnh ${index + 1}`}
                                style={
                                    {
                                        "--ratio": ratio,
                                        aspectRatio: ratio,
                                        flexGrow: ratio,
                                        flexBasis: "calc(var(--ratio) * var(--row))",
                                        maxWidth: "min(100%, calc(var(--ratio) * var(--row-max)))",
                                    } as CSSProperties
                                }
                                className="group relative min-w-0 cursor-pointer overflow-hidden rounded-xl bg-accent-light shadow-[0_6px_25px_rgba(255,133,161,0.12)] md:rounded-2xl"
                            >
                                <Image
                                    src={moment.image_url}
                                    alt={altText(index)}
                                    fill
                                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                                    sizes={
                                        moments.length === 1
                                            ? "(max-width: 768px) 100vw, 930px"
                                            : "(max-width: 768px) 70vw, 600px"
                                    }
                                />
                            </button>
                        );
                    })}
                </div>

                {visible < moments.length && (
                    <button
                        type="button"
                        onClick={() => setVisible((count) => count + PAGE_SIZE)}
                        className="mt-10 rounded-full border border-accent/40 bg-white px-7 py-3 text-sm font-medium text-accent transition-colors hover:bg-accent hover:text-white"
                    >
                        Xem thêm {moments.length - visible} ảnh
                    </button>
                )}
            </FadeIn>

            {/* Portal ra body vì FadeIn có transform làm lệch `fixed` */}
            {openIndex !== null &&
                createPortal(
                    <Lightbox moments={moments} index={openIndex} onChange={setOpenIndex} onClose={close} />,
                    document.body
                )}
        </section>
    );
}

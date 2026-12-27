"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Download, Loader2, X } from "lucide-react";
import { toast } from "react-toastify";
import {
    InvitationData,
    MAX_GUEST_NAME_LENGTH,
    renderInvitationBlob,
    slugify,
} from "@/lib/drawInvitation";

interface Props {
    invite: InvitationData;
    /** Dùng để đặt tên file, ví dụ "nha-gai" */
    fileKey: string;
}

export default function InviteDownload({ invite, fileKey }: Props) {
    const [open, setOpen] = useState(false);
    const [name, setName] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const inputRef = useRef<HTMLInputElement>(null);
    const titleId = useId();

    useEffect(() => {
        if (!open) return;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        inputRef.current?.focus();
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape" && !busy) setOpen(false);
        };
        window.addEventListener("keydown", onKey);
        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener("keydown", onKey);
        };
    }, [open, busy]);

    const close = () => {
        if (busy) return;
        setOpen(false);
        setError("");
    };

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        const clean = name.trim().replace(/\s+/g, " ");
        if (!clean) {
            setError("Vui lòng nhập tên của bạn");
            inputRef.current?.focus();
            return;
        }
        setError("");
        setBusy(true);
        try {
            const blob = await renderInvitationBlob(invite, clean);
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `thiep-moi-${fileKey}-${slugify(clean)}.png`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 2000);
            toast.success("Đã tải thiệp mời về máy của bạn 💌");
            setOpen(false);
        } catch (err) {
            console.error("[InviteDownload]", err);
            setError("Không thể tạo thiệp, vui lòng thử lại.");
        } finally {
            setBusy(false);
        }
    };

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-wine/40 bg-white/60 px-6 py-3 text-sm font-semibold tracking-wide text-wine transition-all duration-300 hover:-translate-y-0.5 hover:bg-wine hover:text-white"
            >
                <Download size={16} /> Tải thiệp online
            </button>

            {/* Portal ra body: thẻ thiệp có transform nên `fixed` bên trong sẽ bị lệch.
                `open` chỉ bật sau khi click (client) nên an toàn với SSR. */}
            {open &&
                createPortal(
                    <div
                        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
                        onMouseDown={(e) => e.target === e.currentTarget && close()}
                    >
                        <form
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby={titleId}
                            onSubmit={submit}
                            className="relative w-full max-w-md rounded-md bg-[#FFFBF4] p-8 text-center shadow-2xl ring-1 ring-wine/20"
                        >
                            <div className="pointer-events-none absolute inset-2 border border-wine/30" aria-hidden />
                            <button
                                type="button"
                                onClick={close}
                                aria-label="Đóng"
                                className="absolute right-4 top-4 text-wine/60 transition hover:text-wine"
                            >
                                <X size={20} />
                            </button>

                            <p className="font-display text-[13px] font-semibold uppercase tracking-[0.3em] text-wine">
                                {invite.script}
                            </p>
                            <h4 id={titleId} className="mt-2 font-script text-5xl leading-tight text-wine">
                                Thiệp mời của bạn
                            </h4>
                            <p className="mt-2 font-display text-base italic text-[#6B4A53]">
                                Vui lòng nhập tên của bạn
                            </p>

                            <input
                                ref={inputRef}
                                value={name}
                                onChange={(e) => {
                                    setName(e.target.value);
                                    if (error) setError("");
                                }}
                                maxLength={MAX_GUEST_NAME_LENGTH}
                                placeholder="Ví dụ: Anh Minh & Chị Lan"
                                autoComplete="name"
                                aria-invalid={!!error}
                                aria-describedby={error ? `${titleId}-err` : undefined}
                                className="relative mt-6 w-full rounded-lg border border-wine/30 bg-white px-4 py-3 text-center font-display text-xl text-[#2B1D21] outline-none transition focus:border-wine focus:ring-2 focus:ring-wine/20"
                            />
                            <p
                                id={`${titleId}-err`}
                                role="alert"
                                className="mt-2 min-h-5 text-sm text-red-600"
                            >
                                {error}
                            </p>

                            <div className="relative mt-4 flex gap-3">
                                <button
                                    type="button"
                                    onClick={close}
                                    disabled={busy}
                                    className="flex-1 rounded-full border border-wine/30 px-5 py-3 text-sm font-semibold text-wine transition hover:bg-wine/5 disabled:opacity-50"
                                >
                                    Hủy
                                </button>
                                <button
                                    type="submit"
                                    disabled={busy}
                                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-wine px-5 py-3 text-sm font-semibold text-white shadow-md shadow-wine/25 transition hover:bg-[#751630] disabled:opacity-70"
                                >
                                    {busy ? (
                                        <>
                                            <Loader2 size={16} className="animate-spin" /> Đang tạo...
                                        </>
                                    ) : (
                                        "OK"
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>,
                    document.body,
                )}
        </>
    );
}

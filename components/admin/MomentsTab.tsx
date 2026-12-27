"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Camera, CopyX, Loader2, Trash2, UploadCloud } from "lucide-react";
import { toast } from "react-toastify";
import { upload } from "@vercel/blob/client";
import { compressImage } from "@/lib/compressImage";
import {
    type AdminMoment,
    type RemovedDuplicates,
    MOMENTS_PREFIX,
    MOMENT_MAX_EDGE,
    MOMENT_TARGET_BYTES,
} from "@/lib/moments";

const API = "/api/admin/moments";

function formatSize(bytes: number): string {
    return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
}

async function fetchMoments(): Promise<AdminMoment[]> {
    const res = await fetch(API, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}

/** Nén → upload lên Blob → lưu DB. Trả về dung lượng sau khi nén. */
async function uploadMoment(file: File): Promise<number> {
    const { blob, width, height } = await compressImage(file, {
        maxEdge: MOMENT_MAX_EDGE,
        targetBytes: MOMENT_TARGET_BYTES,
    });

    const uploaded = await upload(`${MOMENTS_PREFIX}photo.jpg`, blob, {
        access: "public",
        handleUploadUrl: API,
        contentType: "image/jpeg",
    });

    const res = await fetch(API, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: uploaded.url, name: file.name.slice(0, 255), width, height, size: blob.size }),
    });
    if (!res.ok) throw new Error("không lưu được vào cơ sở dữ liệu");

    return blob.size;
}

/** Xóa các bản sao giống hệt khỏi album và Blob */
async function removeDuplicates(): Promise<RemovedDuplicates> {
    const res = await fetch(`${API}/duplicates`, { method: "POST" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}

export default function MomentsTab() {
    const [moments, setMoments] = useState<AdminMoment[]>([]);
    const [loading, setLoading] = useState(true);
    const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);
    const [failures, setFailures] = useState<string[]>([]);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [filtering, setFiltering] = useState(false);
    const [removed, setRemoved] = useState<RemovedDuplicates | null>(null);
    const busy = progress !== null || filtering;

    const refresh = useCallback(
        () =>
            fetchMoments()
                .then(setMoments)
                .catch((error) => {
                    console.error("Failed to fetch moments", error);
                    toast.error("Không tải được danh sách ảnh.");
                })
                .finally(() => setLoading(false)),
        []
    );

    useEffect(() => {
        refresh();
    }, [refresh]);

    const filterDuplicates = async ({ silentWhenNone = false } = {}) => {
        setFiltering(true);
        setRemoved(null);
        try {
            const result = await removeDuplicates();
            if (result.files > 0) {
                setRemoved(result);
                if (!result.blobError) toast.success(`Đã xóa ${result.files} file trùng.`);
            } else if (!silentWhenNone) {
                toast.info("Album không có ảnh trùng.");
            }
        } catch (error) {
            console.error("Failed to remove duplicates", error);
            toast.error("Không lọc được ảnh trùng.");
        } finally {
            await refresh();
            setFiltering(false);
        }
    };

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const input = e.target;
        // Theo tên file để giữ thứ tự chụp của máy ảnh
        const files = Array.from(input.files ?? []).sort((a, b) =>
            a.name.localeCompare(b.name, undefined, { numeric: true })
        );
        if (files.length === 0) return;

        const failed: string[] = [];
        let before = 0;
        let after = 0;
        setFailures([]);

        // Lần lượt từng ảnh để không ngốn bộ nhớ khi ảnh gốc 10-20 MB
        for (const [i, file] of files.entries()) {
            setProgress({ current: i + 1, total: files.length });
            try {
                after += await uploadMoment(file);
                before += file.size;
            } catch (error) {
                console.error("Moment upload failed", file.name, error);
                failed.push(`${file.name}: ${(error as Error).message}`);
            }
        }

        const done = files.length - failed.length;
        if (done > 0) toast.success(`Đã tải lên ${done} ảnh (${formatSize(before)} → ${formatSize(after)}).`);
        if (failed.length > 0) toast.error(`${failed.length} ảnh tải lên không thành công.`);

        setFailures(failed);
        setProgress(null);
        input.value = "";
        // Ảnh vừa tải mà đã có sẵn trong album thì tự xóa bản mới
        await filterDuplicates({ silentWhenNone: true });
    };

    const handleDelete = async (id: number) => {
        if (!confirm("Bạn có chắc muốn xóa vĩnh viễn ảnh này không?")) return;
        setDeletingId(id);
        try {
            const res = await fetch(API, {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id }),
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            setMoments((prev) => prev.filter((m) => m.id !== id));
            toast.success("Đã xóa ảnh.");
        } catch (error) {
            console.error("Moment delete failed", error);
            toast.error("Không thể xóa ảnh.");
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div>
                    <h2 className="text-lg font-medium text-neutral-900">
                        Khoảnh khắc đám cưới{moments.length > 0 && ` (${moments.length})`}
                    </h2>
                    <p className="text-sm text-neutral-500">
                        Mục này hiện trên trang chính khi có ít nhất 1 ảnh. Ảnh nặng được tự động thu nhỏ trước khi tải lên, ảnh
                        trùng được tự động xóa.
                    </p>
                </div>
                <div className="flex flex-wrap sm:flex-nowrap sm:shrink-0 gap-3">
                    <button
                        type="button"
                        onClick={() => filterDuplicates()}
                        disabled={busy || moments.length < 2}
                        title="Xóa các bản sao giống hệt nhau, giữ lại ảnh tải lên trước"
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {filtering ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" /> Đang lọc...
                            </>
                        ) : (
                            <>
                                <CopyX className="w-4 h-4" /> Lọc ảnh trùng
                            </>
                        )}
                    </button>
                    <label
                        className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-stone-900 rounded-lg transition-colors shadow-sm whitespace-nowrap ${
                            busy ? "opacity-70 cursor-wait" : "hover:bg-stone-800 cursor-pointer"
                        }`}
                    >
                        {progress ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" /> Đang tải {progress.current}/{progress.total}...
                            </>
                        ) : (
                            <>
                                <UploadCloud className="w-4 h-4" /> Tải ảnh lên
                            </>
                        )}
                        <input
                            type="file"
                            accept="image/*"
                            multiple
                            className="hidden"
                            onChange={handleUpload}
                            disabled={busy}
                        />
                    </label>
                </div>
            </div>

            {removed && (
                <div role="status" className="mb-6 p-4 text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl">
                    <p className="font-medium">
                        {removed.blobError
                            ? `Đã bỏ ${removed.names.length} ảnh trùng khỏi album.`
                            : `Đã xóa ${removed.files} file trùng, giải phóng ${formatSize(removed.bytes)}.`}
                    </p>
                    {removed.names.length > 0 && (
                        <p className="mt-1 break-words">Bỏ khỏi album: {removed.names.join(", ")}. Mỗi ảnh vẫn còn 1 bản.</p>
                    )}
                    {removed.blobError && (
                        <p className="mt-1 text-red-700">Chưa xóa được file trên Blob, hãy bấm &quot;Lọc ảnh trùng&quot; lại sau.</p>
                    )}
                </div>
            )}

            {failures.length > 0 && (
                <div role="alert" className="mb-6 p-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl">
                    <p className="font-medium">Các ảnh chưa tải lên được:</p>
                    <ul className="mt-1 list-disc list-inside break-words">
                        {failures.map((failure) => (
                            <li key={failure}>{failure}</li>
                        ))}
                    </ul>
                </div>
            )}

            {loading ? (
                <div className="py-20 flex justify-center items-center text-neutral-400">
                    <Loader2 className="w-8 h-8 animate-spin" />
                </div>
            ) : moments.length === 0 ? (
                <div className="text-center py-20 border-2 border-dashed border-neutral-200 rounded-2xl bg-neutral-50">
                    <Camera className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
                    <h3 className="text-sm font-medium text-neutral-900">Chưa có ảnh nào</h3>
                    <p className="text-sm text-neutral-500 mt-1">Có thể chọn nhiều ảnh cùng lúc.</p>
                </div>
            ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                    {moments.map((moment) => (
                        <div key={moment.id} className="rounded-2xl overflow-hidden bg-white shadow-sm border border-neutral-200">
                            <div className="relative aspect-square bg-neutral-100">
                                <Image
                                    src={moment.image_url}
                                    alt={moment.image_name || "Khoảnh khắc đám cưới"}
                                    fill
                                    className="object-cover"
                                    sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                                />
                            </div>
                            <div className="flex items-center justify-between gap-2 p-3">
                                <div className="min-w-0">
                                    <p className="text-xs font-medium text-neutral-800 truncate" title={moment.image_name}>
                                        {moment.image_name}
                                    </p>
                                    <p className="text-xs text-neutral-500">
                                        {moment.width}×{moment.height} · {formatSize(moment.size_bytes)}
                                    </p>
                                </div>
                                <button
                                    onClick={() => handleDelete(moment.id)}
                                    disabled={deletingId === moment.id}
                                    aria-label={`Xóa ảnh ${moment.image_name}`}
                                    className="shrink-0 p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                                >
                                    {deletingId === moment.id ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <Trash2 className="w-4 h-4" />
                                    )}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

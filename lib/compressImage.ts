/**
 * Thu nhỏ + nén ảnh ngay trên trình duyệt trước khi upload.
 * Vẽ lại qua canvas nên EXIF (kể cả vị trí GPS) cũng bị loại bỏ.
 */

export interface CompressedImage {
    blob: Blob;
    width: number;
    height: number;
}

interface Options {
    maxEdge: number;
    targetBytes: number;
}

const QUALITIES = [0.85, 0.78, 0.7, 0.6];

function toJpeg(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
    return new Promise((resolve, reject) =>
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Không nén được ảnh"))), "image/jpeg", quality)
    );
}

export async function compressImage(file: File, { maxEdge, targetBytes }: Options): Promise<CompressedImage> {
    const src = URL.createObjectURL(file);
    try {
        const img = new Image();
        img.src = src;
        try {
            await img.decode();
        } catch {
            // Ví dụ: ảnh HEIC mở bằng Chrome/Edge trên máy tính
            throw new Error("trình duyệt không đọc được định dạng này, hãy đổi sang JPG");
        }

        // naturalWidth/Height đã tính cả hướng xoay EXIF
        const scale = Math.min(1, maxEdge / Math.max(img.naturalWidth, img.naturalHeight));
        const width = Math.max(1, Math.round(img.naturalWidth * scale));
        const height = Math.max(1, Math.round(img.naturalHeight * scale));

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("trình duyệt không hỗ trợ nén ảnh");

        // JPEG không có nền trong suốt
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, width, height);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, width, height);

        let blob = await toJpeg(canvas, QUALITIES[0]);
        for (const quality of QUALITIES.slice(1)) {
            if (blob.size <= targetBytes) break;
            blob = await toJpeg(canvas, quality);
        }

        // Trả bộ nhớ sớm (quan trọng trên iPhone khi upload nhiều ảnh)
        canvas.width = 0;
        canvas.height = 0;

        return { blob, width, height };
    } finally {
        URL.revokeObjectURL(src);
    }
}

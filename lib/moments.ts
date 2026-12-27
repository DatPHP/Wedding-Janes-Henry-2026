/** Khoảnh khắc đám cưới: kiểu dữ liệu và giới hạn dùng chung cho API, admin và landing page. */

export interface Moment {
    id: number;
    image_url: string;
    width: number;
    height: number;
}

export interface AdminMoment extends Moment {
    image_name: string;
    size_bytes: number;
    created_at: string;
}

/** Kết quả lọc ảnh trùng */
export interface RemovedDuplicates {
    /** Tên các ảnh đã bỏ khỏi album */
    names: string[];
    /** Số file và dung lượng đã xóa trên Blob (gồm cả file thừa không nằm trong album) */
    files: number;
    bytes: number;
    /** Đã bỏ khỏi album nhưng chưa xóa được file trên Blob */
    blobError: boolean;
}

/** Thư mục trên Vercel Blob */
export const MOMENTS_PREFIX = "moments/";

/** Cạnh dài tối đa sau khi nén (px): đủ nét khi xem toàn màn hình */
export const MOMENT_MAX_EDGE = 2048;

/** Dung lượng mục tiêu sau khi nén */
export const MOMENT_TARGET_BYTES = 1.5 * 1024 * 1024;

/** Chặn cứng trên Blob, phòng khi có ảnh chưa nén được gửi lên */
export const MOMENT_MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

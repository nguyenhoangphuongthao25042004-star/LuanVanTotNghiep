// Phase 7 — chỉ đúng 4 loại nghỉ phép được phép hiển thị/chọn ở toàn bộ module.
// Backend có thể trả về nhiều hơn 4 loại đang HOAT_DONG do lỗi thứ tự seed
// (xem docs/backend-gap-leave.md, mục 1) — allow-list này lọc theo ma_loai
// thật, không dựa vào trang_thai, để không bao giờ hiển thị loại nghỉ cũ.
export interface LeaveTypeMeta {
  ma_loai: string;
  emoji: string;
  shortLabel: string;
}

export const ALLOWED_LEAVE_MA_LOAI = ["NAM", "OM_DAU", "THAI_SAN", "KHONG_LUONG"] as const;

export const LEAVE_TYPE_META: Record<string, LeaveTypeMeta> = {
  NAM: { ma_loai: "NAM", emoji: "🏖", shortLabel: "Nghỉ phép năm" },
  OM_DAU: { ma_loai: "OM_DAU", emoji: "🤒", shortLabel: "Nghỉ ốm" },
  THAI_SAN: { ma_loai: "THAI_SAN", emoji: "👶", shortLabel: "Nghỉ thai sản" },
  KHONG_LUONG: { ma_loai: "KHONG_LUONG", emoji: "📄", shortLabel: "Nghỉ không lương" },
};

/**
 * Lọc danh sách loại nghỉ (từ /don-nghi-phep/me/options hoặc /loai-nghi-phep)
 * chỉ giữ lại 4 mã hợp lệ. Cảnh báo ở console (dev) nếu backend trả về mã lạ,
 * để lộ rõ seed bug thay vì âm thầm nuốt dữ liệu.
 */
export function filterAllowedLeaveOptions<T extends { ma_loai?: string | null }>(
  options: T[] | undefined | null,
): T[] {
  const list = options || [];
  const allowed = list.filter((item) =>
    ALLOWED_LEAVE_MA_LOAI.includes(String(item.ma_loai || "").toUpperCase() as any),
  );
  const rejected = list.filter((item) => !allowed.includes(item));
  if (rejected.length && import.meta.env?.DEV) {
    // eslint-disable-next-line no-console
    console.warn(
      "[leaveTypes] Backend trả về loại nghỉ ngoài 4 loại chuẩn — đã lọc bỏ khỏi UI. " +
        "Xem docs/backend-gap-leave.md mục 1.",
      rejected.map((item) => item.ma_loai),
    );
  }
  return allowed;
}

export const isMaternityMaLoai = (maLoai?: string | null) =>
  String(maLoai || "").toUpperCase() === "THAI_SAN";
export const isSickMaLoai = (maLoai?: string | null) =>
  String(maLoai || "").toUpperCase() === "OM_DAU";
export const isAnnualMaLoai = (maLoai?: string | null) =>
  String(maLoai || "").toUpperCase() === "NAM";
export const isUnpaidMaLoai = (maLoai?: string | null) =>
  String(maLoai || "").toUpperCase() === "KHONG_LUONG";

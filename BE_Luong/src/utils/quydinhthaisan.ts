/**
 * Luật BHXH 2024 — Điều 51, 52.
 * Mapping tuổi thai (tuần) → số ngày nghỉ thai lưu / sảy thai / thai ngoài tử cung.
 *
 * Lưu ý: đây là calendar days (tính cả T7/CN/lễ/Tết).
 * Thai ≥ 22 tuần + đủ điều kiện BHXH → chế độ sinh con (180 ngày) —
 * cờ `la_sinh_con` sẽ được gắn để HR verify với cơ quan BHXH.
 */
export type MaternityCase = "KHAM_THAI" | "THAI_LUU" | "SINH_CON" | "KHONG_AP_DUNG";

export const MAX_KHAM_THAI_LAN = 5;
export const MAX_KHAM_THAI_NGAY_LAM_VIEC = 2;

export const getMaternityDaysByTuoiThai = (tuoiThai: number): number => {
  if (!Number.isFinite(tuoiThai) || tuoiThai < 0) return 0;
  if (tuoiThai < 5) return 10;
  if (tuoiThai < 13) return 20;
  if (tuoiThai < 22) return 40;
  return 50; // ≥ 22 tuần
};

/**
 * Phân loại case theo loại nghỉ + tuổi thai + điều kiện BHXH.
 * - SINH_CON: thai ≥ 22 tuần VÀ đủ điều kiện BHXH
 * - THAI_LUU: thai lưu/sảy thai (mọi tuổi thai)
 * - KHAM_THAI: chế độ khám thai (mỗi lần 1-2 ngày làm việc)
 */
export const classifyMaternityCase = (input: {
  maDoiTuong?: string | null;
  tuoiThai?: number | null;
  duDieuKienBHXH?: boolean;
}): MaternityCase => {
  const code = String(input.maDoiTuong || "").toUpperCase();
  if (code.includes("KHAM_THAI")) return "KHAM_THAI";
  if (!code.includes("THAI_SAN")) return "KHONG_AP_DUNG";

  const tuoiThai = Number(input.tuoiThai || 0);
  if (tuoiThai >= 22 && input.duDieuKienBHXH) return "SINH_CON";
  return "THAI_LUU";
};

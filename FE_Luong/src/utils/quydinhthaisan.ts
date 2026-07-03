/**
 * Luật BHXH 2024 — Điều 52: bảng tuổi thai → số ngày nghỉ thai lưu / sảy thai.
 * Mirror từ BE_Luong/src/utils/quydinhthaisan.ts
 */
export const MAX_KHAM_THAI_LAN = 5;
export const MAX_KHAM_THAI_NGAY_LAM_VIEC = 2;

export type MaternityCase = "KHAM_THAI" | "THAI_LUU" | "SINH_CON" | "KHONG_AP_DUNG";

export const getMaternityDaysByTuoiThai = (tuoiThai: number): number => {
  if (!Number.isFinite(tuoiThai) || tuoiThai < 0) return 0;
  if (tuoiThai < 5) return 10;
  if (tuoiThai < 13) return 20;
  if (tuoiThai < 22) return 40;
  return 50; // ≥ 22 tuần
};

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

/** Bảng tra cho FE hiển thị */
export const MATERNITY_DAYS_TABLE = [
  { range: "< 5 tuần", days: 10 },
  { range: "5 – <13 tuần", days: 20 },
  { range: "13 – <22 tuần", days: 40 },
  { range: "≥ 22 tuần", days: 50 },
];

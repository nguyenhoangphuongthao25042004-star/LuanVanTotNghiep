/**
 * Luật BHXH 2024 + BLLĐ 2019 — rules engine cho module nghỉ phép (FE mirror).
 * Logic phải mirror BE: src/utils/quydinhnghiphep.ts.
 *
 * Pure functions. Không phụ thuộc React/AntD.
 */

// =========================
// ENUMS
// =========================

export const LOAI_CONG_VIEC = {
  BINH_THUONG: "BINH_THUONG",
  NANG_NHOC: "NANG_NHOC",
  DAC_BIET_NANG_NHOC: "DAC_BIET_NANG_NHOC",
} as const;
export type LoaiCongViec = (typeof LOAI_CONG_VIEC)[keyof typeof LOAI_CONG_VIEC];

export const MUC_HUONG_LUONG = {
  HUONG_LUONG: "HUONG_LUONG",
  HUONG_75_PCT: "HUONG_75_PCT",
  HUONG_65_PCT: "HUONG_65_PCT",
  HUONG_55_PCT: "HUONG_55_PCT",
  HUONG_50_PCT: "HUONG_50_PCT",
  HUONG_30_PCT: "HUONG_30_PCT",
  KHONG_HUONG: "KHONG_HUONG",
} as const;
export type MucHuong = (typeof MUC_HUONG_LUONG)[keyof typeof MUC_HUONG_LUONG];

// =========================
// LABELS (tiếng Việt hiển thị)
// =========================

export const MUC_HUONG_LABELS: Record<MucHuong, string> = {
  HUONG_LUONG: "Hưởng lương",
  HUONG_75_PCT: "Hưởng 75% (BHXH)",
  HUONG_65_PCT: "Hưởng 65% (BHXH)",
  HUONG_55_PCT: "Hưởng 55% (BHXH)",
  HUONG_50_PCT: "Hưởng 50% (BHXH)",
  HUONG_30_PCT: "Hưởng 30% (BHXH)",
  KHONG_HUONG: "Không hưởng lương",
};

export const MUC_HUONG_COLORS: Record<MucHuong, string> = {
  HUONG_LUONG: "green",
  HUONG_75_PCT: "blue",
  HUONG_65_PCT: "blue",
  HUONG_55_PCT: "blue",
  HUONG_50_PCT: "blue",
  HUONG_30_PCT: "gold",
  KHONG_HUONG: "default",
};

export const NHOM_DK_LABELS: Record<string, string> = {
  PHEP_NAM_12: "Phép năm 12 ngày",
  PHEP_NAM_14_18: "Phép năm 14 ngày (chưa thành niên)",
  PHEP_NAM_14_KT: "Phép năm 14 ngày (khuyết tật)",
  PHEP_NAM_14_NN: "Phép năm 14 ngày (nặng nhọc)",
  PHEP_NAM_16: "Phép năm 16 ngày (đặc biệt nặng nhọc)",
  OM_30: "Ốm đau — 30 ngày",
  OM_40: "Ốm đau — 40 ngày (15-30 năm BHXH)",
  OM_60: "Ốm đau — 60 ngày (≥30 năm BHXH)",
  OM_NN_40: "Ốm đau nặng nhọc — 40 ngày",
  OM_NN_50: "Ốm đau nặng nhọc — 50 ngày (15-30 năm BHXH)",
  OM_NN_70: "Ốm đau nặng nhọc — 70 ngày (≥30 năm BHXH)",
  VR_BAN_THAN_KET_HON: "Việc riêng — Bản thân kết hôn",
  VR_CON_KET_HON: "Việc riêng — Con kết hôn",
  VR_CHA_ME_CHET: "Việc riêng — Cha/mẹ chết",
  VR_VO_CHONG_CHET: "Việc riêng — Vợ/chồng chết",
  VR_CON_CHET: "Việc riêng — Con chết",
  VR_ONG_BA_CHET: "Việc riêng — Ông bà chết",
  VR_ANH_CHI_EM_CHET: "Việc riêng — Anh chị em chết",
  VR_CHA_ME_KET_HON: "Việc riêng — Cha/mẹ kết hôn lại",
  CON_OM_DUOI_3: "Chăm con ốm — dưới 3 tuổi",
  CON_OM_3_7: "Chăm con ốm — 3-7 tuổi",
  DS_OM_BENH_DAI_NGAY: "Dưỡng sức — Bệnh dài ngày",
  DS_OM_PHU_THUAT: "Dưỡng sức — Phẫu thuật",
  DS_OM_KHAC: "Dưỡng sức — Khác",
  DS_TS_SINH_CON_2: "Dưỡng sức — Sinh 2 con trở lên",
  DS_TS_SINH_CON_PT: "Dưỡng sức — Sinh con phẫu thuật",
  DS_TS_KHAC: "Dưỡng sức — Khác",
};

// =========================
// LOOKUP TABLES
// =========================

export interface VRRule {
  so_ngay: number;
  muc_huong: MucHuong;
  ten_dien_giai: string;
}

export const VIEC_RIENG_TABLE: Record<string, VRRule> = {
  BAN_THAN_KET_HON: { so_ngay: 3, muc_huong: MUC_HUONG_LUONG.HUONG_LUONG, ten_dien_giai: "Bản thân kết hôn" },
  CON_KET_HON: { so_ngay: 1, muc_huong: MUC_HUONG_LUONG.HUONG_LUONG, ten_dien_giai: "Con kết hôn" },
  CHA_ME_CHET: { so_ngay: 3, muc_huong: MUC_HUONG_LUONG.HUONG_LUONG, ten_dien_giai: "Cha/mẹ (ruột/ngoại/nuôi) chết" },
  VO_CHONG_CHET: { so_ngay: 3, muc_huong: MUC_HUONG_LUONG.HUONG_LUONG, ten_dien_giai: "Vợ/chồng chết" },
  CON_CHET: { so_ngay: 3, muc_huong: MUC_HUONG_LUONG.HUONG_LUONG, ten_dien_giai: "Con (ruột/nuôi) chết" },
  ONG_BA_CHET: { so_ngay: 1, muc_huong: MUC_HUONG_LUONG.KHONG_HUONG, ten_dien_giai: "Ông bà nội/ngoại chết" },
  ANH_CHI_EM_CHET: { so_ngay: 1, muc_huong: MUC_HUONG_LUONG.KHONG_HUONG, ten_dien_giai: "Anh chị em ruột chết" },
  CHA_ME_KET_HON: { so_ngay: 1, muc_huong: MUC_HUONG_LUONG.KHONG_HUONG, ten_dien_giai: "Cha/mẹ kết hôn lại" },
};

export const CHAM_CON_OM_TABLE: Record<string, { so_ngay: number; tuoi_toi_da: number; ten_dien_giai: string }> = {
  CON_OM_DUOI_3: { so_ngay: 20, tuoi_toi_da: 3, ten_dien_giai: "Con < 3 tuổi ốm" },
  CON_OM_3_7: { so_ngay: 15, tuoi_toi_da: 7, ten_dien_giai: "Con 3 đến <7 tuổi ốm" },
};

export const DUONG_SUC_OM_TABLE: Record<string, { so_ngay: number; ten_dien_giai: string }> = {
  BENH_DAI_NGAY: { so_ngay: 10, ten_dien_giai: "Sau bệnh cần chữa trị dài ngày" },
  PHU_THUAT: { so_ngay: 7, ten_dien_giai: "Sau phẫu thuật" },
  KHAC: { so_ngay: 5, ten_dien_giai: "Trường hợp khác" },
};

export const DUONG_SUC_TS_TABLE: Record<string, { so_ngay: number; ten_dien_giai: string }> = {
  SINH_CON_2: { so_ngay: 10, ten_dien_giai: "Sinh một lần từ 2 con trở lên" },
  SINH_CON_PT: { so_ngay: 7, ten_dien_giai: "Sinh con phải phẫu thuật" },
  KHAC: { so_ngay: 5, ten_dien_giai: "Trường hợp khác" },
};

// =========================
// HELPERS
// =========================

export const isLoaiNghiPhepNam = (maLoai?: string | null) =>
  String(maLoai || "").toUpperCase() === "NAM";
export const isLoaiNghiViecRieng = (maLoai?: string | null) =>
  String(maLoai || "").toUpperCase() === "VIEC_RIENG";
export const isLoaiNghiOmDau = (maLoai?: string | null) =>
  String(maLoai || "").toUpperCase() === "OM_DAU";
export const isLoaiNghiDuongSucOm = (maLoai?: string | null) =>
  String(maLoai || "").toUpperCase() === "DUONG_SUC_SAU_OM";
export const isLoaiNghiDuongSucTs = (maLoai?: string | null) =>
  String(maLoai || "").toUpperCase() === "DUONG_SUC_SAU_THAI_SAN";

/** FE mirror helper — quyết định loại route từ ma_loai */
export function resolveLoaiNghiMatch(maLoai: string | undefined) {
  if (isLoaiNghiPhepNam(maLoai)) return "NAM";
  if (isLoaiNghiViecRieng(maLoai)) return "VIEC_RIENG";
  if (isLoaiNghiOmDau(maLoai)) return "OM_DAU";
  if (isLoaiNghiDuongSucOm(maLoai)) return "DUONG_SUC_SAU_OM";
  if (isLoaiNghiDuongSucTs(maLoai)) return "DUONG_SUC_SAU_THAI_SAN";
  return "DEFAULT";
}

/** Format helper: hiển thị tên tiếng Việt + mức hưởng cho dropdown */
export const formatMucHuong = (code?: string | null) =>
  code ? MUC_HUONG_LABELS[code as MucHuong] || code : "—";

export const formatNhomDieuKien = (code?: string | null) =>
  code ? NHOM_DK_LABELS[code] || code : "—";

export const colorOfMucHuong = (code?: string | null) =>
  code ? MUC_HUONG_COLORS[code as MucHuong] || "default" : "default";

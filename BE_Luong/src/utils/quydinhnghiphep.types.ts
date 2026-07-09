/**
 * Luật BHXH 2024 + BLLĐ 2019 — Enums & types cho module nghỉ phép.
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
  HUONG_BHXH: "HUONG_BHXH",
  KHONG_HUONG: "KHONG_HUONG",
} as const;
export type MucHuong = (typeof MUC_HUONG_LUONG)[keyof typeof MUC_HUONG_LUONG];

// =========================
// LOAI_LY_DO — enum theo loại nghỉ
// =========================

/** Chăm con ốm (BHXH Điều 38) */
export const LOAI_LY_DO_CON_OM = {
  CON_OM_DUOI_3: "CON_OM_DUOI_3",
  CON_OM_3_7: "CON_OM_3_7",
} as const;
export type LoaiLyDoConOm = (typeof LOAI_LY_DO_CON_OM)[keyof typeof LOAI_LY_DO_CON_OM];

// =========================
// POLICY DIEU_KIEN (JSONB shape)
// =========================

/**
 * Điều kiện phân tier của policy (lưu ở chinh_sach_nghi_phep.dieu_kien).
 * Service dùng để filter policy khớp với employee.
 */
export interface PolicyDieuKien {
  loai_cong_viec?: LoaiCongViec;
  nhom_tuoi?: "<18" | ">=18";
  so_nam_bhxh_min?: number;
  so_nam_bhxh_max?: number;
  khuyet_tat?: boolean;
  loai_ly_do?: string;
  muc_huong_luong?: MucHuong;
}

export interface MatchContext {
  employee: {
    loai_cong_viec?: string | null;
    so_nam_bhxh?: number | string | { toString(): string } | null;
    khuyet_tat?: boolean | null;
    ngay_sinh?: Date | string | null;
  };
  tuNgay?: Date | string;
  loai_ly_do?: string | null;
}

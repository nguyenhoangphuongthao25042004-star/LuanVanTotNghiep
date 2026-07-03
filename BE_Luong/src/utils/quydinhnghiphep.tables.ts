/**
 * Luật BHXH 2024 + BLLĐ 2019 — Bảng tra cứu số ngày/mức hưởng theo loại lý do.
 */

import { MUC_HUONG_LUONG } from "./quydinhnghiphep.types";
import type {
  LoaiLyDoVR,
  LoaiLyDoConOm,
  LoaiLyDoDsOm,
  LoaiLyDoDsTs,
  MucHuong,
} from "./quydinhnghiphep.types";

// =========================
// Bảng Việc riêng (Điều 113 BLLĐ 2019)
// =========================

export const VIEC_RIENG_TABLE: Record<
  LoaiLyDoVR,
  { so_ngay: number; muc_huong: MucHuong; ten_dien_giai: string }
> = {
  BAN_THAN_KET_HON: { so_ngay: 3, muc_huong: MUC_HUONG_LUONG.HUONG_LUONG, ten_dien_giai: "Bản thân kết hôn" },
  CON_KET_HON: { so_ngay: 1, muc_huong: MUC_HUONG_LUONG.HUONG_LUONG, ten_dien_giai: "Con kết hôn" },
  CHA_ME_CHET: { so_ngay: 3, muc_huong: MUC_HUONG_LUONG.HUONG_LUONG, ten_dien_giai: "Cha/mẹ (ruột/ngoại/nuôi) chết" },
  VO_CHONG_CHET: { so_ngay: 3, muc_huong: MUC_HUONG_LUONG.HUONG_LUONG, ten_dien_giai: "Vợ/chồng chết" },
  CON_CHET: { so_ngay: 3, muc_huong: MUC_HUONG_LUONG.HUONG_LUONG, ten_dien_giai: "Con (ruột/nuôi) chết" },
  ONG_BA_CHET: { so_ngay: 1, muc_huong: MUC_HUONG_LUONG.KHONG_HUONG, ten_dien_giai: "Ông bà nội/ngoại chết" },
  ANH_CHI_EM_CHET: { so_ngay: 1, muc_huong: MUC_HUONG_LUONG.KHONG_HUONG, ten_dien_giai: "Anh chị em ruột chết" },
  CHA_ME_KET_HON: { so_ngay: 1, muc_huong: MUC_HUONG_LUONG.KHONG_HUONG, ten_dien_giai: "Cha/mẹ kết hôn lại" },
};

// =========================
// Bảng Chăm con ốm (BHXH Điều 38)
// =========================

export const CHAM_CON_OM_TABLE: Record<
  LoaiLyDoConOm,
  { so_ngay: number; tuoi_toi_da: number; ten_dien_giai: string }
> = {
  CON_OM_DUOI_3: { so_ngay: 20, tuoi_toi_da: 3, ten_dien_giai: "Con < 3 tuổi ốm" },
  CON_OM_3_7: { so_ngay: 15, tuoi_toi_da: 7, ten_dien_giai: "Con 3 đến <7 tuổi ốm" },
};

// =========================
// Bảng Dưỡng sức sau ốm (BHXH Điều 41)
// =========================

export const DUONG_SUC_OM_TABLE: Record<
  LoaiLyDoDsOm,
  { so_ngay: number; ten_dien_giai: string }
> = {
  BENH_DAI_NGAY: { so_ngay: 10, ten_dien_giai: "Sau bệnh cần chữa trị dài ngày" },
  PHU_THUAT: { so_ngay: 7, ten_dien_giai: "Sau phẫu thuật" },
  KHAC: { so_ngay: 5, ten_dien_giai: "Trường hợp khác" },
};

// =========================
// Bảng Dưỡng sức sau thai sản (BHXH Điều 41)
// =========================

export const DUONG_SUC_TS_TABLE: Record<
  LoaiLyDoDsTs,
  { so_ngay: number; ten_dien_giai: string }
> = {
  SINH_CON_2: { so_ngay: 10, ten_dien_giai: "Sinh một lần từ 2 con trở lên" },
  SINH_CON_PT: { so_ngay: 7, ten_dien_giai: "Sinh con phải phẫu thuật" },
  KHAC: { so_ngay: 5, ten_dien_giai: "Trường hợp khác" },
};

/**
 * Luật BHXH 2024 + BLLĐ 2019 — Bảng tra cứu số ngày/mức hưởng theo loại lý do.
 * Business chỉ giữ 4 loại nghỉ (năm/không lương/thai sản/ốm); "chăm con ốm" là
 * đối tượng con thuộc nhóm Nghỉ ốm (BHXH Điều 38) nên bảng này vẫn giữ.
 */

import type { LoaiLyDoConOm } from "./quydinhnghiphep.types";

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

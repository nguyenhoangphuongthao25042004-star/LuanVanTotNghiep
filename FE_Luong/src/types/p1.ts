// Types for the P1 position-salary-band module.
// Field names follow the backend verbatim (src/services/danhgiaService.ts,
// src/mapper/danhgiaMapper.ts) — the P1 endpoints live under /api/danh-gia/*.

export type TrangThaiP1 = "AP_DUNG" | "KHONG_AP_DUNG" | "NGUNG_AP_DUNG";

export interface CauHinhLuong {
  id: string;
  bien_do: number;
  so_bac: number;
  trang_thai: string;
}

export interface P1TemplatePosition {
  id_chuc_vu: string;
  ten_chuc_vu: string;
  luong_muc_giua: number | null;
}

export interface BangBacPreviewRow {
  bac: number;
  ty_le: number;
  luong: number;
}

export interface P1PreviewRowInput {
  id_chuc_vu: string;
  ten_chuc_vu?: string;
  luong_muc_giua: number;
}

export interface P1PreviewRow {
  row_index: number;
  id_chuc_vu: string | null;
  ten_chuc_vu: string;
  luong_muc_giua: number;
  hop_le: boolean;
  loi: string[];
  bang_bac: BangBacPreviewRow[];
}

export interface P1PreviewResponse {
  cau_hinh_luong: CauHinhLuong;
  buoc_nhay: number;
  bac_giua: number;
  tong_dong: number;
  so_dong_hop_le: number;
  so_dong_loi: number;
  rows: P1PreviewRow[];
}

export interface BangLuongChucVu {
  id_bang_luong_cv: string;
  id_cau_hinh_p1: string;
  id_cvu_danhgia: string;
  bac: number;
  ty_le: number;
  luong: number;
  ngay_ap_dung: string;
  trang_thai: TrangThaiP1;
}

export interface CvuDanhGiaResponse {
  id_cau_hinh_p1: string;
  id_cvu_danhgia: string;
  id_chuc_vu: string;
  id_cau_hinh_luong: string;
  ten_chuc_vu: string;
  luong_muc_giua: number;
  luong_chuan: number;
  ngay_tao: string;
  ngay_danh_gia: string;
  trang_thai: TrangThaiP1;
  nhom_danh_gia: unknown[];
  bang_luong_chuc_vu: BangLuongChucVu[];
}

export interface CreateP1DraftResponse {
  requires_confirmation?: boolean;
  message?: string;
  preview: P1PreviewResponse;
  trang_thai_mac_dinh?: "KHONG_AP_DUNG";
  data?: CvuDanhGiaResponse[];
}

export interface BacMappingInput {
  id_chuc_vu: string;
  tu_bac: number;
  den_bac: number;
}

export interface P1ApplyRequest {
  ids?: string[];
  ngay_ap_dung?: string;
  ly_do?: string;
  bac_mapping?: BacMappingInput[];
}

export interface SkippedEmployee {
  cccd: string;
  ho_ten: string;
  id_chuc_vu: string;
  bac_hien_tai?: number;
  bac_moi_du_kien?: number;
  ly_do: string;
}

export interface P1ApplyResponse {
  ngay_ap_dung: string;
  so_chuc_vu_ap_dung: number;
  so_quyet_dinh_luong_da_tao: number;
  so_nhan_vien_bo_qua: number;
  nhan_vien_bo_qua: SkippedEmployee[];
  data: CvuDanhGiaResponse[];
}

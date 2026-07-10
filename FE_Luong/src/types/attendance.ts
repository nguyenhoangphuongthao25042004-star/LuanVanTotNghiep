// Types for the parts of the Attendance module rebuilt in Phase 5 (check-in/out + giải
// trình). Field names follow the backend verbatim (chamcongMapper.ts / chamcongService.ts).
// The rest of the module (HR ky-cong/batch/adjustment tabs) is untouched and stays untyped.

export type TrangThaiNgayCong =
  | "CHUA_XU_LY"
  | "DI_LAM"
  | "DI_MUON"
  | "VE_SOM"
  | "THIEU_CHECK_IN"
  | "THIEU_CHECK_OUT"
  | string;

export interface NgayCong {
  id_ngay_cong: string;
  id_ky_cong: string;
  cccd_nv: string;
  ngay: string;
  thu?: string;
  trang_thai: TrangThaiNgayCong;
  gio_vao_dau_tien: string | null;
  gio_ra_cuoi_cung: string | null;
  so_gio_thuc_te: number;
  gia_tri_ngay_cong: number;
  ghi_chu?: string | null;
}

export type LoaiLogChamCong = "CHECK_IN" | "CHECK_OUT" | "FACE_SCAN";

export interface LogChamCong {
  id_log_cham_cong: string;
  cccd_nv: string;
  ngay_log: string;
  gio_log: string;
  loai_log: LoaiLogChamCong;
  nguon_cham_cong: string;
  ghi_chu?: string | null;
  created_at: string;
}

export type LoaiGiaiTrinh = "THIEU_CHECK_IN" | "THIEU_CHECK_OUT";

export interface CreateGiaiTrinhDto {
  ngay: string;
  loai_loi: LoaiGiaiTrinh;
  ly_do: string;
  gio_vao_de_xuat?: string;
  gio_ra_de_xuat?: string;
}

// Đăng ký công tác / làm việc tại nhà (WFH) dùng chung don_bo_sung_cong với "Giải trình"
// (backend không có loai_loi riêng cho WFH — dùng DIEU_CHINH_CONG + trang_thai_de_xuat: "WFH").
export type LoaiDangKyCongTacWfh = "CONG_TAC_NGOAI" | "DIEU_CHINH_CONG";

export interface CreateCongTacWfhDto {
  ngay: string;
  loai_loi: LoaiDangKyCongTacWfh;
  ly_do: string;
  gio_vao_de_xuat: string;
  gio_ra_de_xuat: string;
  gia_tri_ngay_cong_de_xuat: number;
  trang_thai_de_xuat?: "CONG_TAC" | "WFH";
}

export type XacNhanNhanVien = "CHO_XAC_NHAN" | "CO_YEU_CAU_BO_SUNG" | "DA_XAC_NHAN";

export interface BangCongThang {
  id_bang_cong_thang: string;
  id_ky_cong: string;
  cccd_nv: string;
  xac_nhan_nhan_vien: XacNhanNhanVien;
}

// OT (Phase 6). don_ot.trang_thai has only 3 real values ever assigned by otService.ts —
// no "Nháp"/draft, no "Đã tính lương" at the request level (see docs/backend-gap-ot.md).
export type TrangThaiDonOt = "PENDING" | "APPROVED" | "REJECTED";

export type LoaiOt = "NGAY_THUONG" | "NGAY_NGHI" | "NGAY_LE";

export interface DonOt {
  id_don_ot: string;
  id_ky_cong: string | null;
  cccd_nv: string;
  ngay: string;
  gio_bat_dau: string;
  gio_ket_thuc: string;
  so_gio_dang_ky: number;
  loai_ot: LoaiOt | null;
  ly_do?: string | null;
  trang_thai: TrangThaiDonOt;
  cap_duyet: "TRUONG_PHONG" | "GIAM_DOC";
  phan_hoi?: string | null;
  cccd_nguoi_duyet?: string | null;
  ngay_duyet?: string | null;
  created_at: string;
}

// loai_ot is server-derived (classifyOtLoai) — never sent by the client despite being
// accepted in the body; kept optional here only for reference, the FE no longer sends it.
export interface CreateOtDto {
  ngay: string;
  gio_bat_dau: string;
  gio_ket_thuc: string;
  ly_do: string;
}

export interface ResolveOtDto {
  trang_thai: "APPROVED" | "REJECTED";
  phan_hoi?: string;
}

export interface CauHinhOt {
  id_cau_hinh_ot: string;
  ten_cau_hinh: string;
  loai_ot: LoaiOt | "BAN_DEM";
  he_so: number;
  gio_bat_dau?: string | null;
  gio_ket_thuc?: string | null;
  co_tinh_thue: boolean;
  trang_thai: string;
}

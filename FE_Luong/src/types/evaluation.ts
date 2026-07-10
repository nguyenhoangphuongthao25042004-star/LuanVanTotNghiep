// Types for the Employee Evaluation (P2 competency) module.
// Field names follow the backend verbatim (frontend-contract-employee-evaluation.md).

export type TrangThaiKyDanhGia =
  | "DRAFT"
  | "EMPLOYEE_LIST_CREATED"
  | "FORM_GENERATED"
  | "OPEN"
  | "CLOSED"
  | "LOCKED"
  | "CANCELLED";

export type TrangThaiPhieuDanhGia =
  | "WAITING_EMPLOYEE"
  | "WAITING_MANAGER"
  | "WAITING_CALCULATION"
  | "PUBLISHED"
  | "REOPENED"
  | "LOCKED";

export type TrangThaiPhanHoi = "OPEN" | "ACCEPTED" | "REJECTED";

export type XepLoai = "Excellent" | "Good" | "Pass" | "Need Improvement";

export interface ChiTietMau {
  id: string;
  id_tieu_chi: string;
  ten_tieu_chi?: string;
  trong_so: number;
}

export interface MauResponse {
  id: string;
  ten_mau: string;
  mo_ta?: string | null;
  yeu_cau_nhan_xet_quan_ly: boolean;
  trang_thai: string;
  chi_tiet: ChiTietMau[];
  created_at: string;
  updated_at?: string;
}

export interface CreateEvaluationTemplateDto {
  id: string;
  ten_mau: string;
  mo_ta?: string | null;
  yeu_cau_nhan_xet_quan_ly: boolean;
  tieu_chi: { id_tieu_chi: string; trong_so: number }[];
}

// No update endpoint exists yet (templates are create-then-immutable per the
// contract) — kept ready so Edit can be wired up later without redefining the shape.
export type UpdateEvaluationTemplateDto = Partial<CreateEvaluationTemplateDto>;

export interface TieuChiOption {
  id: string;
  ten_tieu_chi: string;
}

export interface TieuChiResponse {
  id: string;
  ten_tieu_chi: string;
  mo_ta?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface CreateTieuChiDto {
  id: string;
  ten_tieu_chi: string;
  mo_ta?: string;
}

export type UpdateTieuChiDto = Pick<CreateTieuChiDto, "ten_tieu_chi" | "mo_ta">;

export interface ChiTietKhung {
  id: string;
  id_tieu_chi: string;
  ten_tieu_chi?: string;
  trong_so: number;
}

export interface KhungResponse {
  id: string;
  id_pb: string;
  ten_pb?: string;
  id_chuc_vu: string;
  ten_chuc_vu?: string;
  trang_thai: string;
  chi_tiet: ChiTietKhung[];
  created_at: string;
  updated_at?: string;
}

export interface CreateKhungDto {
  id_pb: string;
  id_chuc_vu: string;
  tieu_chi: { id_tieu_chi: string; trong_so: number }[];
}

export interface KyResponse {
  id: string;
  ma_ky: string;
  ten_ky: string;
  loai_ky: string;
  id_mau: string;
  mau?: MauResponse;
  ngay_bat_dau: string;
  ngay_ket_thuc: string;
  loai_hop_dong?: string | null;
  pham_vi_phong_ban?: { id_pb: string; ten_pb?: string }[];
  pham_vi_chuc_vu?: { id_chuc_vu: string; ten_chuc_vu?: string }[];
  trang_thai: TrangThaiKyDanhGia;
  cccd_nguoi_tao?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface GenerateEmployeeListResult {
  ky: KyResponse;
  danh_sach_nhan_vien: NhanVienDanhSachResponse[];
}

export interface NhanVienDanhSachResponse {
  cccd_nv: string;
  ten_nhan_vien: string;
  id_pb_snapshot?: string;
  id_chuc_vu_snapshot?: string;
  chuc_danh_snapshot?: string;
  cccd_manager_snapshot?: string;
  trang_thai: "VALID" | "INVALID";
}

export interface CreateEvaluationPeriodDto {
  ma_ky: string;
  ten_ky: string;
  loai_ky: string;
  id_mau: string;
  ngay_bat_dau: string;
  ngay_ket_thuc: string;
  loai_hop_dong?: string | null;
  id_phong_ban?: string[];
  id_chuc_vu?: string[];
}

export type UpdateEvaluationPeriodDto = Partial<CreateEvaluationPeriodDto>;

export interface PhieuListResponse {
  id: string;
  id_ky: string;
  ten_ky: string;
  cccd_nv: string;
  ten_nhan_vien: string;
  nhan_vien_phong_ban?: string;
  nhan_vien_chuc_vu?: string;
  cccd_manager: string;
  ten_manager?: string;
  trang_thai: TrangThaiPhieuDanhGia;
  diem_cuoi_cung: number | null;
  xep_loai: XepLoai | null;
  luong_p2_thuc_nhan: number | null;
}

export interface ChiTietTieuChi {
  id_tieu_chi: string;
  ten_tieu_chi_snapshot: string;
  trong_so_snapshot: number;
  diem_toi_da_snapshot: number;
  diem_tu_danh_gia: number | null;
  nhan_xet_tu_danh_gia: string | null;
  diem_quan_ly: number | null;
  nhan_xet_quan_ly: string | null;
}

export interface PhieuDetailResponse extends PhieuListResponse {
  chi_tiet: ChiTietTieuChi[];
  phan_hoi?: FeedbackResponse[];
  ten_mau_snapshot?: string;
  luong_p1_snapshot?: number | null;
  luong_p2_toi_da_snapshot?: number | null;
  employee_submitted_at?: string | null;
  manager_submitted_at?: string | null;
  calculated_at?: string | null;
  published_at?: string | null;
  reopened_at?: string | null;
  locked_at?: string | null;
  reopen_count?: number;
}

export interface EvaluateScoreInput {
  id_tieu_chi: string;
  diem: number;
  nhan_xet?: string;
}

export interface SelfEvaluateDto {
  scores: EvaluateScoreInput[];
  submit: boolean;
}

export type ManagerEvaluateDto = SelfEvaluateDto;

export interface FeedbackResponse {
  id: string;
  id_phieu: string;
  cccd_nv: string;
  ly_do: string;
  attachment?: string | null;
  trang_thai: TrangThaiPhanHoi;
  phan_hoi_xu_ly?: string | null;
  created_at: string;
  resolved_at?: string | null;
}

export interface CreateFeedbackDto {
  id_phieu: string;
  ly_do: string;
  attachment?: string | null;
}

export interface ProcessFeedbackDto {
  decision: "ACCEPTED" | "REJECTED";
  phan_hoi_xu_ly: string;
}

export interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
}

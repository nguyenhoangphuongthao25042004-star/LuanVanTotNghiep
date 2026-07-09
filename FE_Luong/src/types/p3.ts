// Types for the P3 KPI / performance-evaluation module.
// Field names follow the backend verbatim (src/services/p3Service.ts, src/mapper/p3Mapper.ts).
// The Prisma enum has 8 values but only 4 are ever assigned by service code — see
// docs/backend-gap-p3.md. Do not add UI branches for PUBLICIZED/DEPARTMENT_LOCKED/HR_REVIEW/
// REJECTED(stored)/EVALUATED(stored); "request changes" is DRAFT + phan_hoi_giam_doc != null.
export type TrangThaiGanKpiP3 = "DRAFT" | "SUBMITTED" | "APPROVED" | "LOCKED";

export interface HeSoP3 {
  id: string;
  diem_tu: number | null;
  diem_den: number | null;
  he_so: number | null;
  trang_thai: string;
  mo_ta?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface KpiCatalogItem {
  id: string;
  ten_kpi: string;
  don_vi_tinh?: string | null;
  mo_ta?: string | null;
  trang_thai: string;
  created_at: string;
  updated_at?: string;
}

export interface ChiTietGanKpi {
  id: string;
  id_kpi: string | null;
  ten_kpi_snapshot: string;
  don_vi_tinh_snapshot: string | null;
  trong_so_snapshot: number;
  diem_target: number;
  diem_dat: number | null;
  diem_quy_doi: number | null;
  ghi_chu?: string | null;
}

export interface PhanHoiKpi {
  id_phan_hoi: string;
  cccd_nv: string;
  ten_nhan_vien?: string;
  noi_dung: string;
  trang_thai: "OPEN" | "RESOLVED" | "REJECTED";
  phan_hoi_quan_ly?: string | null;
  cccd_nguoi_xu_ly?: string | null;
  ten_nguoi_xu_ly?: string;
  created_at: string;
  resolved_at?: string | null;
}

export interface GanKpiListItem {
  id: string;
  id_pb: string | null;
  ten_phong_ban?: string | null;
  cccd_nv: string;
  ten_nhan_vien?: string;
  nhan_vien_phong_ban?: string | null;
  nhan_vien_chuc_vu?: string | null;
  nhan_vien_nhom_chuc_danh?: string | null;
  cccd_truong_phong: string;
  ten_truong_phong?: string;
  cccd_nguoi_duyet?: string | null;
  ten_nguoi_duyet?: string;
  thang: number;
  nam: number;
  tong_diem: number | null;
  he_so_kpi: number | null;
  luong_p3_toi_da_snapshot: number | null;
  luong_p3_thuc_nhan: number | null;
  trang_thai: TrangThaiGanKpiP3;
  phan_hoi_giam_doc: string | null;
  ngay_cong_khai?: string | null;
  submitted_at?: string | null;
  approved_at?: string | null;
  rejected_at?: string | null;
  evaluated_at?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface GanKpiResponse extends GanKpiListItem {
  chi_tiet: ChiTietGanKpi[];
  phan_hoi: PhanHoiKpi[];
}

export interface FormGanKpiResponse {
  nhan_vien: { cccd: string; ho_ten: string; phong_ban: string; id_pb: string };
  chuc_vu: { id_chuc_vu: string; ten_chuc_vu: string };
  nhom_chuc_danh: { id_nhom_chuc_danh: string; ten_nhom: string; luong_p3_toi_da: number };
  thang: number;
  nam: number;
  kpi_goi_y: KpiCatalogItem[];
}

export interface KpiTargetInput {
  id_kpi?: string | null;
  ten_kpi_snapshot?: string;
  don_vi_tinh_snapshot?: string;
  trong_so: number;
  diem_target: number;
  ghi_chu?: string;
}

export interface CreateGanKpiBatchDto {
  cccd_truong_phong: string;
  thang: number;
  nam: number;
  trang_thai?: "DRAFT" | "SUBMITTED";
  nhan_vien: { cccd_nv: string; tieu_chi: KpiTargetInput[] }[];
}

export interface EvaluateScoreInput {
  id: string;
  diem_dat: number;
  ghi_chu?: string;
}

export interface EvaluateGanKpiDto {
  tieu_chi: EvaluateScoreInput[];
}

// "Yêu cầu chỉnh sửa" isn't a stored enum value — it's DRAFT with a non-null phan_hoi_giam_doc
// left over from the last reject. See docs/backend-gap-p3.md.
export type P3StatusKey = "DRAFT" | "NEEDS_REVISION" | "SUBMITTED" | "APPROVED" | "LOCKED";

export const getP3StatusKey = (item: Pick<GanKpiListItem, "trang_thai" | "phan_hoi_giam_doc">): P3StatusKey => {
  if (item.trang_thai === "DRAFT" && item.phan_hoi_giam_doc) return "NEEDS_REVISION";
  return item.trang_thai;
};

export const p3StatusLabelMap: Record<P3StatusKey, string> = {
  DRAFT: "Nháp",
  NEEDS_REVISION: "Yêu cầu chỉnh sửa",
  SUBMITTED: "Chờ Giám đốc",
  APPROVED: "Đã duyệt",
  LOCKED: "Đã hoàn thành",
};

export const p3StatusColorMap: Record<P3StatusKey, string> = {
  DRAFT: "default",
  NEEDS_REVISION: "red",
  SUBMITTED: "gold",
  APPROVED: "blue",
  LOCKED: "green",
};

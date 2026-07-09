import API from "./api";

export type LeaveStatus = "CHO_DUYET" | "CHO_HR_DUYET" | "DA_DUYET" | "TU_CHOI" | "HUY";

export interface LeaveRequestPayload {
  id_don_nghi?: string;
  cccd_nv?: string;
  id_loai_nghi: string;
  id_doi_tuong_nghi?: string;
  tu_ngay: string;
  den_ngay?: string;
  ly_do?: string;
  // Luật BHXH 2024 — Điều 51 (khám thai)
  lan_kham_thai?: number;
  // Luật BHXH 2024 — Điều 52 (thai lưu/sảy thai)
  tuoi_thai?: number;
  // HR verify: thai ≥ 22 tuần + đủ điều kiện BHXH → áp dụng chế độ sinh con
  du_dieu_kien_bhxh?: boolean;
  // Luật BHXH 2024 / BLLĐ 2019 — mở rộng (việc riêng, ốm đau, dưỡng sức, ...)
  loai_ly_do?: string;
  id_nguoi_lien_quan?: string;
  buoi_nghi?: "CA_NGAY" | "SANG" | "CHIEU";
  // Hỗ trợ "tạo trước, bổ sung sau" — URL/mã tham chiếu chứng từ (không phải upload file thật, xem docs/backend-gap-leave.md mục 3)
  tep_dinh_kem?: string;
}

export interface CreateLeaveOnBehalfPayload extends LeaveRequestPayload {
  cccd_nv: string;
  ly_do_tao_thay: string;
}

export interface LeaveRequestFilters {
  cccd_nv?: string;
  trang_thai?: LeaveStatus;
  id_loai_nghi?: string;
}

export interface MucHuongInfo {
  HUONG_LUONG: "HUONG_LUONG";
  HUONG_75_PCT: "HUONG_75_PCT";
  HUONG_65_PCT: "HUONG_65_PCT";
  HUONG_55_PCT: "HUONG_55_PCT";
  HUONG_50_PCT: "HUONG_50_PCT";
  HUONG_30_PCT: "HUONG_30_PCT";
  KHONG_HUONG: "KHONG_HUONG";
}

export interface NguoiLienQuan {
  cccd: string;
  ho_ten: string;
  ngay_sinh?: string;
  ten_quan_he?: string;
}

export interface LeaveResponseItem {
  id_don_nghi: string;
  nhan_vien: { cccd: string; ho_ten: string };
  loai_nghi_phep: {
    id_loai_nghi: string;
    ten_loai: string;
    ma_loai: string;
    huong_luong: boolean;
  };
  chinh_sach_nghi_phep: {
    id_chinh_sach: string;
    doi_tuong_ap_dung: string;
    gia_tri_doi_tuong?: string | null;
    so_ngay: number;
  } | null;
  id_han_muc?: string | null;
  doi_tuong_nghi_phep: {
    id_doi_tuong_nghi: string;
    ma_doi_tuong: string;
    ten_doi_tuong: string;
  } | null;
  tu_ngay: string;
  den_ngay: string | null;
  buoi_nghi?: string | null;
  so_ngay_yeu_cau: number;
  so_ngay_duyet: number | null;
  tuoi_thai?: number | null;
  lan_kham_thai?: number | null;
  so_ngay_lam_viec?: number | null;
  la_sinh_con?: boolean;
  // BHXH 2024 / BLLĐ 2019 — mở rộng
  loai_ly_do?: string | null;
  id_nguoi_lien_quan?: string | null;
  muc_huong_luong?: keyof MucHuongInfo | null;
  nhom_dieu_kien?: string | null;
  ly_do?: string | null;
  nguoi_duyet?: { cccd: string; ho_ten: string } | string | null;
  ngay_duyet?: string | null;
  ghi_chu_duyet?: string | null;
  // Buoc 1 (truong phong duyet) cua quy trinh 2 buoc
  nguoi_quan_ly_duyet?: { cccd: string; ho_ten: string } | string | null;
  ngay_quan_ly_duyet?: string | null;
  ghi_chu_quan_ly_duyet?: string | null;
  cccd_nguoi_tao?: string | null;
  tao_thay?: boolean;
  ly_do_tao_thay?: string | null;
  tep_dinh_kem?: string | null;
  trang_thai: LeaveStatus;
}

export interface LeavePolicyInfo {
  id_chinh_sach: string;
  so_ngay: number;
  ngay_ap_dung: string;
  ngay_ket_thuc: string | null;
  dieu_kien?: any;
}

export interface LeaveTargetInfo {
  id_doi_tuong_nghi: string;
  ma_doi_tuong: string;
  ten_doi_tuong: string;
  mo_ta?: string;
  chinh_sach: LeavePolicyInfo | null;
}

export interface LeaveHanMuc {
  id_han_muc: string;
  so_ngay_duoc_nghi: number;
  so_ngay_da_nghi: number;
  so_ngay_con_lai: number;
}

export type LeaveAdjustmentType = "GRANT" | "DEDUCT" | "CORRECTION";

export interface LeaveHanMucRecord {
  id_han_muc: string;
  cccd_nv: string;
  ten_nhan_vien?: string;
  id_loai_nghi: string;
  ten_loai?: string;
  ma_loai?: string;
  nam: number;
  so_ngay_duoc_nghi: number;
  so_ngay_da_nghi: number;
  so_ngay_con_lai: number;
  ghi_chu?: string | null;
  created_at: string;
  updated_at: string;
}

export interface LeaveHanMucFilters {
  cccd_nv?: string;
  id_loai_nghi?: string;
  nam?: number;
}

export interface AdjustHanMucPayload {
  cccd_nv: string;
  id_loai_nghi: string;
  nam: number;
  loai_dieu_chinh: LeaveAdjustmentType;
  so_ngay: number;
  ly_do: string;
}

export interface LeaveHanMucHistory {
  id_lich_su: string;
  id_han_muc: string;
  cccd_nv: string;
  id_loai_nghi: string;
  nam: number;
  loai_dieu_chinh: LeaveAdjustmentType;
  so_ngay_dieu_chinh: number;
  so_ngay_con_lai_truoc: number;
  so_ngay_con_lai_sau: number;
  ly_do: string;
  cccd_nguoi_dieu_chinh?: string | null;
  created_at: string;
}

export interface LeaveOption {
  id_loai_nghi: string;
  gioi_tinh_nhan_vien?: boolean;
  ten_loai: string;
  ma_loai: string;
  huong_luong: boolean;
  mo_ta?: string;
  nam: number;
  loai_route?:
    | "NAM"
    | "VIEC_RIENG"
    | "OM_DAU"
    | "DUONG_SUC_SAU_OM"
    | "DUONG_SUC_SAU_THAI_SAN"
    | "DEFAULT";
  kham_thai_da_dung?: number;
  kham_thai_toi_da?: number;
  om_da_nghi_trong_nam?: number;
  om_can_thiet_de_duong_suc?: number;
  han_muc: LeaveHanMuc | null;
  chinh_sach_mac_dinh: LeavePolicyInfo | null;
  chinh_sach_phu_hop: (LeavePolicyInfo & { nhom_dieu_kien?: string }) | null;
  doi_tuong_nghi_phep: LeaveTargetInfo[];
}

const listMyLeaveRequests = (params?: LeaveRequestFilters) =>
  API.get("/don-nghi-phep/me", { params });

const listManageLeaveRequests = (params?: LeaveRequestFilters) =>
  API.get("/don-nghi-phep/quan-ly", { params });

const getMyLeaveOptions = (params?: { nam?: number }) =>
  API.get("/don-nghi-phep/me/options", { params });

const getMyLeaveDetail = (id: string) => API.get(`/don-nghi-phep/${id}`);

const getManageLeaveDetail = (id: string) =>
  API.get(`/don-nghi-phep/quan-ly/${id}`);

const listLeaveRequests = listManageLeaveRequests;

const createLeaveRequest = (payload: LeaveRequestPayload) =>
  API.post("/don-nghi-phep/create", payload);

const createLeaveOnBehalf = (payload: CreateLeaveOnBehalfPayload) =>
  API.post("/don-nghi-phep/quan-ly/tao-thay", payload);

const approveLeaveRequest = (
  id: string,
  payload: { nguoi_duyet?: string; ghi_chu_duyet?: string },
) => API.put(`/don-nghi-phep/approve/${id}`, payload);

const rejectLeaveRequest = (
  id: string,
  payload: { nguoi_duyet?: string; ghi_chu_duyet?: string },
) => API.put(`/don-nghi-phep/reject/${id}`, payload);

const cancelLeaveRequest = (id: string) =>
  API.delete(`/don-nghi-phep/delete/${id}`);

const updateLeaveAttachment = (id: string, tep_dinh_kem: string) =>
  API.put(`/don-nghi-phep/${id}/tep-dinh-kem`, { tep_dinh_kem });

const listLeaveTypes = () => API.get("/loai-nghi-phep");

const createLeaveType = (payload: any) =>
  API.post("/loai-nghi-phep/create", payload);

const updateLeaveType = (id: string, payload: any) =>
  API.put(`/loai-nghi-phep/update/${id}`, payload);

const deleteLeaveType = (id: string) =>
  API.delete(`/loai-nghi-phep/delete/${id}`);

const listLeaveTargets = (params?: { id_loai_nghi?: string }) =>
  API.get("/doi-tuong-nghi-phep", { params });

const createLeaveTarget = (payload: any) =>
  API.post("/doi-tuong-nghi-phep/create", payload);

const updateLeaveTarget = (id: string, payload: any) =>
  API.put(`/doi-tuong-nghi-phep/update/${id}`, payload);

const deleteLeaveTarget = (id: string) =>
  API.delete(`/doi-tuong-nghi-phep/delete/${id}`);

const getHanMuc = (params?: LeaveHanMucFilters) => API.get("/don-nghi-phep/han-muc", { params });

const adjustHanMuc = (payload: AdjustHanMucPayload) =>
  API.post("/don-nghi-phep/han-muc/dieu-chinh", payload);

const getLichSuDieuChinhHanMuc = (params?: { id_han_muc?: string; cccd_nv?: string }) =>
  API.get("/don-nghi-phep/han-muc/lich-su", { params });

const listLeavePolicies = () => API.get("/chinh-sach-nghi-phep");

const createLeavePolicy = (payload: any) =>
  API.post("/chinh-sach-nghi-phep/create", payload);

const updateLeavePolicy = (id: string, payload: any) =>
  API.put(`/chinh-sach-nghi-phep/update/${id}`, payload);

const deleteLeavePolicy = (id: string) =>
  API.delete(`/chinh-sach-nghi-phep/delete/${id}`);

export const LeaveAPI = {
  listLeaveRequests,
  listMyLeaveRequests,
  listManageLeaveRequests,
  getMyLeaveOptions,
  getMyLeaveDetail,
  getManageLeaveDetail,
  createLeaveRequest,
  createLeaveOnBehalf,
  approveLeaveRequest,
  rejectLeaveRequest,
  cancelLeaveRequest,
  updateLeaveAttachment,
  listLeaveTypes,
  createLeaveType,
  updateLeaveType,
  deleteLeaveType,
  listLeaveTargets,
  createLeaveTarget,
  updateLeaveTarget,
  deleteLeaveTarget,
  getHanMuc,
  adjustHanMuc,
  getLichSuDieuChinhHanMuc,
  listLeavePolicies,
  createLeavePolicy,
  updateLeavePolicy,
  deleteLeavePolicy,
};

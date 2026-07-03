const toNumber = (value: any) =>
  value === null || value === undefined ? null : Number(value);

const currentNhanSu = (employee: any) => employee?.quyet_dinh_nhan_su?.[0];

const toHeSoResponse = (item: any) => ({
  id: item.id,
  diem_tu: toNumber(item.diem_tu),
  diem_den: toNumber(item.diem_den),
  he_so: toNumber(item.he_so),
  trang_thai: item.trang_thai,
  mo_ta: item.mo_ta,
  created_at: item.created_at,
  updated_at: item.updated_at,
});

const toKpiResponse = (item: any) => ({
  id: item.id,
  ten_kpi: item.ten_kpi,
  don_vi_tinh: item.don_vi_tinh,
  mo_ta: item.mo_ta,
  trang_thai: item.trang_thai,
  created_at: item.created_at,
  updated_at: item.updated_at,
});

const toKhungResponse = (item: any) => ({
  id: item.id,
  id_pb: item.id_pb,
  ten_phong_ban: item.phong_ban?.ten_pb,
  nam: item.nam,
  quy: item.quy,
  ten_khung: item.ten_khung,
  mo_ta: item.mo_ta,
  trang_thai: item.trang_thai,
  cccd_hr_tao: item.cccd_hr_tao,
  ten_hr_tao: item.hr_tao?.ho_ten,
  tong_trong_so: null,
  created_at: item.created_at,
  updated_at: item.updated_at,
  tieu_chi: [],
});

const toGanKpiResponse = (item: any) => ({
  id: item.id,
  id_pb: item.id_pb_snapshot,
  ten_phong_ban: currentNhanSu(item.nhan_vien)?.phong_ban?.ten_pb,
  cccd_nv: item.cccd_nv,
  ten_nhan_vien: item.nhan_vien?.ho_ten,
  nhan_vien_phong_ban: currentNhanSu(item.nhan_vien)?.phong_ban?.ten_pb,
  nhan_vien_chuc_vu: currentNhanSu(item.nhan_vien)?.chuc_vu?.ten_chuc_vu,
  nhan_vien_nhom_chuc_danh:
    currentNhanSu(item.nhan_vien)?.chuc_vu?.nhom_chuc_danh?.ten_nhom,
  cccd_truong_phong: item.cccd_truong_phong,
  ten_truong_phong: item.truong_phong?.ho_ten,
  cccd_nguoi_duyet: item.cccd_nguoi_duyet,
  ten_nguoi_duyet: item.nguoi_duyet?.ho_ten,
  thang: item.thang,
  nam: item.nam,
  tong_diem: toNumber(item.tong_diem),
  he_so_kpi: toNumber(item.he_so_kpi),
  luong_p3_toi_da_snapshot: toNumber(item.luong_p3_toi_da_snapshot),
  luong_p3_thuc_nhan: toNumber(item.luong_p3_thuc_nhan),
  trang_thai: item.trang_thai,
  phan_hoi_giam_doc: item.phan_hoi_giam_doc,
  ngay_cong_khai: item.ngay_cong_khai,
  ngay_chot_phong_ban: item.ngay_chot_phong_ban,
  submitted_at: item.submitted_at,
  approved_at: item.approved_at,
  rejected_at: item.rejected_at,
  hr_resubmitted_at: item.hr_resubmitted_at,
  evaluated_at: item.evaluated_at,
  created_at: item.created_at,
  updated_at: item.updated_at,
  chi_tiet: (item.chi_tiet_gan_kpi_p3 || []).map((detail: any) => ({
    id: detail.id,
    id_kpi: detail.id_kpi,
    ten_kpi_snapshot: detail.ten_kpi_snapshot,
    don_vi_tinh_snapshot: detail.don_vi_tinh_snapshot,
    trong_so_snapshot: toNumber(detail.trong_so_snapshot),
    diem_target: toNumber(detail.diem_target),
    diem_dat: toNumber(detail.diem_dat),
    diem_quy_doi: toNumber(detail.diem_quy_doi),
    ghi_chu: detail.ghi_chu,
  })),
  phan_hoi: (item.phan_hoi_kpi_p3 || []).map((feedback: any) => ({
    id_phan_hoi: feedback.id_phan_hoi,
    cccd_nv: feedback.cccd_nv,
    ten_nhan_vien: feedback.nhan_vien?.ho_ten,
    noi_dung: feedback.noi_dung,
    trang_thai: feedback.trang_thai,
    phan_hoi_quan_ly: feedback.phan_hoi_quan_ly,
    cccd_nguoi_xu_ly: feedback.cccd_nguoi_xu_ly,
    ten_nguoi_xu_ly: feedback.nguoi_xu_ly?.ho_ten,
    created_at: feedback.created_at,
    resolved_at: feedback.resolved_at,
  })),
});

const toGanKpiListResponse = (item: any) => {
  const detail = toGanKpiResponse(item);
  delete (detail as any).chi_tiet;
  delete (detail as any).phan_hoi;
  return detail;
};

const toNhomChucDanhP3Response = (item: any) => ({
  id_nhom_chuc_danh: item.id_nhom_chuc_danh,
  ten_nhom: item.ten_nhom,
  luong_p3_toi_da: toNumber(item.luong_p3_toi_da),
  mo_ta: item.mo_ta,
  chuc_vu: (item.chuc_vu || []).map((cv: any) => ({
    id_chuc_vu: cv.id_chuc_vu,
    ten_chuc_vu: cv.ten_chuc_vu,
  })),
});

export const p3Mapper = {
  toHeSoResponse,
  toKpiResponse,
  toKhungResponse,
  toGanKpiResponse,
  toGanKpiListResponse,
  toNhomChucDanhP3Response,
};

const toNumber = (value: any) =>
  value === null || value === undefined ? null : Number(value);

const toChiTietKhungResponse = (item: any) => ({
  id: item.id,
  id_tieu_chi: item.id_tieu_chi,
  ten_tieu_chi: item.tieu_chi?.ten_tieu_chi,
  trong_so: toNumber(item.trong_so),
});

const toKhungResponse = (item: any) => ({
  id: item.id,
  id_pb: item.id_pb,
  ten_pb: item.phong_ban?.ten_pb,
  id_chuc_vu: item.id_chuc_vu,
  ten_chuc_vu: item.chuc_vu?.ten_chuc_vu,
  trang_thai: item.trang_thai,
  created_at: item.created_at,
  updated_at: item.updated_at,
  chi_tiet: (item.chi_tiet || []).map(toChiTietKhungResponse),
});

const toKyResponse = (item: any) => ({
  id: item.id,
  ma_ky: item.ma_ky,
  ten_ky: item.ten_ky,
  loai_ky: item.loai_ky,
  ngay_bat_dau: item.ngay_bat_dau,
  ngay_ket_thuc: item.ngay_ket_thuc,
  yeu_cau_nhan_xet_quan_ly: item.yeu_cau_nhan_xet_quan_ly,
  loai_hop_dong: item.loai_hop_dong,
  trang_thai: item.trang_thai,
  cccd_nguoi_tao: item.cccd_nguoi_tao,
  created_at: item.created_at,
  updated_at: item.updated_at,
  pham_vi_phong_ban: (item.pham_vi_phong_ban || []).map((row: any) => ({
    id_pb: row.id_pb,
    ten_pb: row.pb?.ten_pb,
  })),
  pham_vi_chuc_vu: (item.pham_vi_chuc_vu || []).map((row: any) => ({
    id_chuc_vu: row.id_chuc_vu,
    ten_chuc_vu: row.chuc_vu?.ten_chuc_vu,
  })),
});

const toDanhSachNvResponse = (item: any) => ({
  id: item.id,
  id_ky: item.id_ky,
  cccd_nv: item.cccd_nv,
  ten_nhan_vien: item.nhan_vien?.ho_ten,
  id_pb_snapshot: item.id_pb_snapshot,
  id_chuc_vu_snapshot: item.id_chuc_vu_snapshot,
  chuc_danh_snapshot: item.chuc_danh_snapshot,
  cccd_manager_snapshot: item.cccd_manager_snapshot,
  trang_thai: item.trang_thai,
  created_at: item.created_at,
});

const getCurrentNhanSu = (employee: any) => employee?.quyet_dinh_nhan_su?.[0];

const toChiTietPhieuResponse = (item: any) => ({
  id: item.id,
  id_tieu_chi: item.id_tieu_chi,
  ten_tieu_chi_snapshot: item.ten_tieu_chi_snapshot,
  trong_so_snapshot: toNumber(item.trong_so_snapshot),
  diem_toi_da_snapshot: item.diem_toi_da_snapshot,
  diem_tu_danh_gia: item.diem_tu_danh_gia,
  nhan_xet_tu_danh_gia: item.nhan_xet_tu_danh_gia,
  diem_quan_ly: item.diem_quan_ly,
  nhan_xet_quan_ly: item.nhan_xet_quan_ly,
});

const toFeedbackResponse = (item: any) => ({
  id: item.id,
  id_phieu: item.id_phieu,
  cccd_nv: item.cccd_nv,
  ly_do: item.ly_do,
  attachment: item.attachment,
  trang_thai: item.trang_thai,
  phan_hoi_xu_ly: item.phan_hoi_xu_ly,
  cccd_nguoi_xu_ly: item.cccd_nguoi_xu_ly,
  created_at: item.created_at,
  resolved_at: item.resolved_at,
});

const toPhieuDetailResponse = (item: any) => ({
  id: item.id,
  id_ky: item.id_ky,
  ten_ky: item.ky?.ten_ky,
  cccd_nv: item.cccd_nv,
  ten_nhan_vien: item.nhan_vien?.ho_ten,
  nhan_vien_phong_ban: getCurrentNhanSu(item.nhan_vien)?.phong_ban?.ten_pb,
  nhan_vien_chuc_vu: getCurrentNhanSu(item.nhan_vien)?.chuc_vu?.ten_chuc_vu,
  cccd_manager: item.cccd_manager,
  ten_manager: item.manager?.ho_ten,
  diem_cuoi_cung: toNumber(item.diem_cuoi_cung),
  xep_loai: item.xep_loai,
  luong_p1_snapshot: toNumber(item.luong_p1_snapshot),
  luong_p2_toi_da_snapshot: toNumber(item.luong_p2_toi_da_snapshot),
  luong_p2_thuc_nhan: toNumber(item.luong_p2_thuc_nhan),
  trang_thai: item.trang_thai,
  reopen_count: item.reopen_count,
  employee_submitted_at: item.employee_submitted_at,
  manager_submitted_at: item.manager_submitted_at,
  calculated_at: item.calculated_at,
  published_at: item.published_at,
  reopened_at: item.reopened_at,
  locked_at: item.locked_at,
  created_at: item.created_at,
  updated_at: item.updated_at,
  chi_tiet: (item.chi_tiet || []).map(toChiTietPhieuResponse),
  phan_hoi: (item.phan_hoi || []).map(toFeedbackResponse),
});

const toPhieuListResponse = (item: any) => {
  const detail = toPhieuDetailResponse(item);
  delete (detail as any).chi_tiet;
  delete (detail as any).phan_hoi;
  return detail;
};

export const danhGiaNangLucMapper = {
  toKhungResponse,
  toKyResponse,
  toDanhSachNvResponse,
  toPhieuDetailResponse,
  toPhieuListResponse,
  toFeedbackResponse,
};

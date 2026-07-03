const toNumber = (value: any) => Number(value || 0);
const currentNhanSu = (employee: any) => employee?.quyet_dinh_nhan_su?.[0];

const toDetailResponse = (item: any) => {
  const ns = currentNhanSu(item.nhan_vien);
  return {
    id_chi_tiet: item.id_chi_tiet,
    cccd_nv: item.cccd_nv,
    ten_nhan_vien: item.nhan_vien?.ho_ten,
    id_pb: ns?.phong_ban?.id_pb,
    ten_phong_ban: ns?.phong_ban?.ten_pb,
    ten_chuc_vu: ns?.chuc_vu?.ten_chuc_vu,
    id_muc_tp: item.id_muc_tp,
    ten_muc: item.muc_thuong_phat?.ten_muc,
    loai_ap_dung: item.loai_ap_dung,
    gia_tri_de_xuat: toNumber(item.gia_tri_de_xuat),
    hinh_thuc_de_xuat: item.hinh_thuc_de_xuat,
    co_tinh_thue: item.co_tinh_thue,
    ly_do: item.ly_do,
    id_qd_tp: item.id_qd_tp,
    so_quyet_dinh: item.quyet_dinh?.so_quyet_dinh,
  };
};

const toResponse = (item: any) => ({
  id_de_xuat: item.id_de_xuat,
  id_pb: item.id_pb,
  ten_phong_ban: item.phong_ban?.ten_pb,
  tieu_de: item.tieu_de,
  thang: item.thang,
  nam: item.nam,
  ly_do_chung: item.ly_do_chung,
  trang_thai: item.trang_thai,
  cccd_truong_phong_lap: item.cccd_truong_phong_lap,
  ten_truong_phong_lap: item.truong_phong_lap?.ho_ten,
  cccd_hr_xu_ly: item.cccd_hr_xu_ly,
  ten_hr_xu_ly: item.hr_xu_ly?.ho_ten,
  cccd_giam_doc_duyet: item.cccd_giam_doc_duyet,
  ten_giam_doc_duyet: item.giam_doc_duyet?.ho_ten,
  ngay_nop_hr: item.ngay_nop_hr,
  ngay_hr_gui_duyet: item.ngay_hr_gui_duyet,
  ngay_giam_doc_duyet: item.ngay_giam_doc_duyet,
  phan_hoi_hr: item.phan_hoi_hr,
  phan_hoi_giam_doc: item.phan_hoi_giam_doc,
  tong_nhan_vien: item.chi_tiet?.length || 0,
  tong_tien_de_xuat: (item.chi_tiet || []).reduce(
    (sum: number, detail: any) => sum + toNumber(detail.gia_tri_de_xuat),
    0,
  ),
  chi_tiet: (item.chi_tiet || []).map(toDetailResponse),
  created_at: item.created_at,
  updated_at: item.updated_at,
});

export const dexuatthuongphatMapper = {
  toResponse,
  toDetailResponse,
};

const toNumber = (value: any) => Number(value || 0);
const nhanSuHienTai = (employee: any) => employee?.quyet_dinh_nhan_su?.[0];

const toDeductionDetails = (details: any) => {
  if (!Array.isArray(details)) return [];
  const map = new Map<string, any>();
  for (const item of details) {
    const key = String(item?.id_khau_tru || item?.ten_khau_tru || item?.ten_khoan || "khau_tru");
    const exists = map.get(key);
    const amount = toNumber(item?.so_tien);
    if (exists) {
      exists.so_tien += amount;
      continue;
    }
    const name = item?.ten_khau_tru || item?.ten_khoan || "Khau tru khac";
    map.set(key, {
      ...item,
      id_khau_tru: item?.id_khau_tru || null,
      ten_khau_tru: name,
      ten_khoan: name,
      so_tien: amount,
      bat_buoc: Boolean(item?.bat_buoc),
    });
  }
  return Array.from(map.values());
};

const toKyLuongResponse = (item: any) => ({
  id_ky_luong: item.id_ky_luong,
  thang: item.thang,
  nam: item.nam,
  ten_ky_luong: item.ten_ky_luong,
  ngay_khoa_luong: item.ngay_khoa_luong,
  han_dieu_chinh: item.han_dieu_chinh,
  trang_thai: item.trang_thai,
  ly_do_tu_choi: item.ly_do_tu_choi,
  cccd_hr_tao: item.cccd_hr_tao,
  ten_hr_tao: item.hr_tao?.ho_ten,
  cccd_nguoi_duyet: item.cccd_nguoi_duyet,
  ten_nguoi_duyet: item.nguoi_duyet?.ho_ten,
  ngay_gui_tam: item.ngay_gui_tam,
  ngay_gui_duyet: item.ngay_gui_duyet,
  ngay_duyet: item.ngay_duyet,
  ngay_cong_bo: item.ngay_cong_bo,
  ngay_khoa: item.ngay_khoa,
  tong_phieu_luong: item._count?.phieu_luong || item.phieu_luong?.length || 0,
  created_at: item.created_at,
  updated_at: item.updated_at,
});

const toPhieuLuongResponse = (item: any) => {
  const ns = nhanSuHienTai(item.nhan_vien);
  return {
    id_phieu_luong: item.id_phieu_luong,
    id_ky_luong: item.id_ky_luong,
    thang: item.ky_luong?.thang,
    nam: item.ky_luong?.nam,
    ten_ky_luong: item.ky_luong?.ten_ky_luong,
    trang_thai_ky_luong: item.ky_luong?.trang_thai,
    ngay_gui_phieu_tam: item.ky_luong?.ngay_gui_tam,
    han_dieu_chinh: item.ky_luong?.han_dieu_chinh,
    ngay_gui_duyet: item.ky_luong?.ngay_gui_duyet,
    ngay_duyet: item.ky_luong?.ngay_duyet,
    cccd_nv: item.cccd_nv,
    ten_nhan_vien: item.nhan_vien?.ho_ten,
    id_pb: item.id_pb || ns?.phong_ban?.id_pb,
    ten_phong_ban: ns?.phong_ban?.ten_pb,
    ten_chuc_vu: ns?.chuc_vu?.ten_chuc_vu,
    id_bang_cong_thang: item.id_bang_cong_thang,
    p1: toNumber(item.p1),
    p2: toNumber(item.p2),
    p3: toNumber(item.p3),
    so_ngay_cong_chuan: toNumber(item.so_ngay_cong_chuan),
    so_ngay_cong_thuc_te: toNumber(item.so_ngay_cong_thuc_te),
    so_ngay_nghi_thai_san: toNumber(item.so_ngay_nghi_thai_san),
    so_gio_ot_thuc_te: toNumber(item.so_gio_ot_thuc_te),
    luong_thoi_gian: toNumber(item.luong_thoi_gian),
    tong_phu_cap: toNumber(item.tong_phu_cap),
    phu_cap_chiu_thue: toNumber(item.phu_cap_chiu_thue),
    phu_cap_khong_chiu_thue: toNumber(item.phu_cap_khong_chiu_thue),
    phu_cap_tinh_bhxh: toNumber(item.phu_cap_tinh_bhxh),
    phu_cap_khong_tinh_bhxh: toNumber(item.phu_cap_khong_tinh_bhxh),
    tong_thuong: toNumber(item.tong_thuong),
    tong_tien_phat: toNumber(item.tong_tien_phat),
    tong_tien_ot: toNumber(item.tong_tien_ot),
    tien_ot_chiu_thue: toNumber(item.tien_ot_chiu_thue),
    tong_thu_nhap: toNumber(item.tong_thu_nhap),
    luong_dong_bao_hiem: toNumber(item.luong_dong_bao_hiem),
    tong_ty_le_bao_hiem: toNumber(item.tong_ty_le_bao_hiem),
    tien_bao_hiem: toNumber(item.tien_bao_hiem),
    thu_nhap_chiu_thue: toNumber(item.thu_nhap_chiu_thue),
    giam_tru_ban_than: toNumber(item.giam_tru_ban_than),
    so_nguoi_phu_thuoc: item.so_nguoi_phu_thuoc,
    giam_tru_nguoi_phu_thuoc: toNumber(item.giam_tru_nguoi_phu_thuoc),
    tong_giam_tru_gia_canh: toNumber(item.tong_giam_tru_gia_canh),
    thu_nhap_tinh_thue: toNumber(item.thu_nhap_tinh_thue),
    thue_tncn: toNumber(item.thue_tncn),
    tong_khau_tru: toNumber(item.tong_khau_tru),
    dieu_chinh_ky_truoc_tang: toNumber(item.dieu_chinh_ky_truoc_tang),
    dieu_chinh_ky_truoc_giam: toNumber(item.dieu_chinh_ky_truoc_giam),
    ly_do_dieu_chinh_ky_truoc: item.ly_do_dieu_chinh_ky_truoc,
    luong_thuc_linh: toNumber(item.luong_thuc_linh),
    chi_tiet_phu_cap: item.chi_tiet_phu_cap,
    chi_tiet_thuong: item.chi_tiet_thuong,
    chi_tiet_khau_tru: toDeductionDetails(item.chi_tiet_khau_tru),
    chi_tiet_bao_hiem: item.chi_tiet_bao_hiem,
    chi_tiet_thue: item.chi_tiet_thue,
    trang_thai: item.trang_thai,
    created_at: item.created_at,
    updated_at: item.updated_at,
  };
};

const toPayrollFeedbackResponse = (item: any) => ({
  id_phan_hoi: item.id_phan_hoi,
  id_ky_luong: item.id_ky_luong,
  id_phieu_luong: item.id_phieu_luong,
  cccd_nv: item.cccd_nv,
  ten_nhan_vien: item.nhan_vien?.ho_ten,
  noi_dung: item.noi_dung,
  tep_dinh_kem: item.tep_dinh_kem,
  trang_thai: item.trang_thai,
  huong_xu_ly: item.huong_xu_ly,
  phan_hoi_hr: item.phan_hoi_hr,
  cccd_hr_xu_ly: item.cccd_hr_xu_ly,
  ten_hr_xu_ly: item.hr_xu_ly?.ho_ten,
  created_at: item.created_at,
  resolved_at: item.resolved_at,
  ky_luong: item.ky_luong ? toKyLuongResponse(item.ky_luong) : undefined,
  phieu_luong: item.phieu_luong ? toPhieuLuongResponse(item.phieu_luong) : undefined,
});

const toPhienBanResponse = (item: any) => ({
  id_phien_ban: item.id_phien_ban,
  id_phieu_luong: item.id_phieu_luong,
  so_phien_ban: item.so_phien_ban,
  trang_thai: item.trang_thai,
  ly_do: item.ly_do,
  id_phan_hoi: item.id_phan_hoi,
  cccd_nguoi_tao: item.cccd_nguoi_tao,
  ten_nguoi_tao: item.nguoi_tao?.ho_ten,
  p1: toNumber(item.p1),
  p2: toNumber(item.p2),
  p3: toNumber(item.p3),
  so_ngay_cong_chuan: toNumber(item.so_ngay_cong_chuan),
  so_ngay_cong_thuc_te: toNumber(item.so_ngay_cong_thuc_te),
  so_gio_ot_thuc_te: toNumber(item.so_gio_ot_thuc_te),
  tong_phu_cap: toNumber(item.tong_phu_cap),
  tong_khau_tru: toNumber(item.tong_khau_tru),
  tien_bao_hiem: toNumber(item.tien_bao_hiem),
  thue_tncn: toNumber(item.thue_tncn),
  luong_thuc_linh: toNumber(item.luong_thuc_linh),
  created_at: item.created_at,
});

export const bangluongMapper = {
  toKyLuongResponse,
  toPhieuLuongResponse,
  toPayrollFeedbackResponse,
  toPhienBanResponse,
};

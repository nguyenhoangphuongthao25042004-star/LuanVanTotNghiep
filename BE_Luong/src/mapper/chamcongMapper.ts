const toNumber = (value: any) => Number(value || 0);
const nhanSuHienTai = (employee: any) => employee?.quyet_dinh_nhan_su?.[0];

const toKyCongResponse = (item: any) => ({
  id_ky_cong: item?.id_ky_cong,
  thang: item?.thang,
  nam: item?.nam,
  so_ngay_cong_chuan: toNumber(item?.so_ngay_cong_chuan),
  ngay_chot_cong: item?.ngay_chot_cong,
  trang_thai: item?.trang_thai,
  mo_luc: item?.mo_luc,
  dong_luc: item?.dong_luc,
  cccd_hr_tao: item?.cccd_hr_tao,
  ten_hr_tao: item?.hr_tao?.ho_ten,
  cccd_nguoi_chot: item?.cccd_nguoi_chot,
  ten_nguoi_chot: item?.nguoi_chot?.ho_ten,
  ghi_chu: item?.ghi_chu,
  tong_ngay_cong: item?._count?.ngay_cong || item?.ngay_cong?.length || 0,
  tong_bang_cong: item?._count?.bang_cong_thang || item?.bang_cong_thang?.length || 0,
  created_at: item?.created_at,
  updated_at: item?.updated_at,
});

const toNgayCongResponse = (item: any) => {
  const ns = nhanSuHienTai(item?.nhan_vien);
  return {
    id_ngay_cong: item.id_ngay_cong,
    id_ky_cong: item.id_ky_cong,
    cccd_nv: item.cccd_nv,
    ten_nhan_vien: item.nhan_vien?.ho_ten,
    id_pb: item.id_pb || ns?.phong_ban?.id_pb,
    ten_phong_ban: ns?.phong_ban?.ten_pb,
    ten_chuc_vu: ns?.chuc_vu?.ten_chuc_vu,
    ma_ca: item.ma_ca,
    ngay: item.ngay,
    thu: item.thu,
    trang_thai: item.trang_thai,
    gio_vao_dau_tien: item.gio_vao_dau_tien,
    gio_ra_cuoi_cung: item.gio_ra_cuoi_cung,
    so_gio_thuc_te: toNumber(item.so_gio_thuc_te),
    gia_tri_ngay_cong: toNumber(item.gia_tri_ngay_cong),
    so_phut_di_muon: item.so_phut_di_muon,
    so_phut_ve_som: item.so_phut_ve_som,
    so_gio_ot_thuc_te: toNumber(item.so_gio_ot_thuc_te),
    loai_ot: item.loai_ot ?? null,
    so_gio_ot_ban_dem: toNumber(item.so_gio_ot_ban_dem),
    ghi_chu: item.ghi_chu,
    created_at: item.created_at,
    updated_at: item.updated_at,
  };
};

const toBangCongResponse = (item: any) => {
  const ns = nhanSuHienTai(item?.nhan_vien);
  return {
    id_bang_cong_thang: item.id_bang_cong_thang,
    id_ky_cong: item.id_ky_cong,
    cccd_nv: item.cccd_nv,
    ten_nhan_vien: item.nhan_vien?.ho_ten,
    id_pb: item.id_pb || ns?.phong_ban?.id_pb,
    ten_phong_ban: ns?.phong_ban?.ten_pb,
    ten_chuc_vu: ns?.chuc_vu?.ten_chuc_vu,
    so_ngay_cong_chuan: toNumber(item.so_ngay_cong_chuan),
    so_ngay_cong_thuc_te: toNumber(item.so_ngay_cong_thuc_te),
    so_ngay_nghi_huong_luong: toNumber(item.so_ngay_nghi_huong_luong),
    so_ngay_nghi_khong_luong: toNumber(item.so_ngay_nghi_khong_luong),
    so_ngay_nghi_om: toNumber(item.so_ngay_nghi_om),
    so_ngay_nghi_thai_san: toNumber(item.so_ngay_nghi_thai_san),
    so_ngay_cong_tac: toNumber(item.so_ngay_cong_tac),
    so_ngay_wfh: toNumber(item.so_ngay_wfh),
    so_lan_di_muon: item.so_lan_di_muon,
    tong_phut_di_muon: item.tong_phut_di_muon,
    so_lan_ve_som: item.so_lan_ve_som,
    tong_phut_ve_som: item.tong_phut_ve_som,
    so_gio_ot_thuc_te: toNumber(item.so_gio_ot_thuc_te),
    so_gio_ot_ngay_thuong: toNumber(item.so_gio_ot_ngay_thuong),
    so_gio_ot_cuoi_tuan: toNumber(item.so_gio_ot_cuoi_tuan),
    so_gio_ot_ngay_le: toNumber(item.so_gio_ot_ngay_le),
    so_gio_ot_ban_dem: toNumber(item.so_gio_ot_ban_dem),
    trang_thai: item.trang_thai,
    xac_nhan_nhan_vien: item.xac_nhan_nhan_vien,
    ngay_xac_nhan_nhan_vien: item.ngay_xac_nhan_nhan_vien,
    xac_nhan_truong_phong: item.xac_nhan_truong_phong,
    cccd_truong_phong_xac_nhan: item.cccd_truong_phong_xac_nhan,
    ngay_xac_nhan_truong_phong: item.ngay_xac_nhan_truong_phong,
    created_at: item.created_at,
    updated_at: item.updated_at,
  };
};

export const chamcongMapper = {
  toKyCongResponse,
  toNgayCongResponse,
  toBangCongResponse,
};

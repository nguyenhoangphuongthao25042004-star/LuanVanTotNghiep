const nhanSuHienTai = (employee: any) => employee?.quyet_dinh_nhan_su?.[0];
const toNumber = (value: any) => (value === null || value === undefined ? null : Number(value));

const toNhanVienMayChamCong = (employee: any) => {
  const ns = nhanSuHienTai(employee);
  return {
    cccd_nv: employee?.cccd,
    ma_nhan_vien: employee?.cccd,
    ho_ten: employee?.ho_ten,
    trang_thai: employee?.trang_thai,
    ngay_vao_lam: employee?.ngay_vao_lam,
    ngay_nghi_viec: employee?.ngay_nghi_viec,
    id_pb: ns?.phong_ban?.id_pb,
    ten_phong_ban: ns?.phong_ban?.ten_pb,
    ten_chuc_vu: ns?.chuc_vu?.ten_chuc_vu,
    da_dang_ky_khuon_mat: Boolean(employee?.ho_so_khuon_mat),
  };
};

const toHoSoResponse = (item: any) => ({
  id_ho_so: item?.id_ho_so,
  cccd_nv: item?.cccd_nv,
  ma_nhan_vien: item?.cccd_nv,
  ho_ten: item?.nhan_vien?.ho_ten,
  ma_khuon_mat: item?.ma_khuon_mat,
  tep_embedding: item?.tep_embedding,
  anh_dai_dien: item?.anh_dai_dien,
  trang_thai: item?.trang_thai,
  ma_thiet_bi_dang_ky: item?.ma_thiet_bi_dang_ky,
  thoi_gian_dang_ky: item?.ngay_dang_ky,
  lan_dong_bo_cuoi: item?.lan_dong_bo_cuoi,
  ghi_chu: item?.ghi_chu,
});

const toHoSoEmbeddingResponse = (item: any) => ({
  ...toHoSoResponse(item),
  du_lieu_mau: item?.du_lieu_mau,
});

const toNhatKyResponse = (item: any) => ({
  id_nhat_ky: item?.id_nhat_ky,
  cccd_nv: item?.cccd_nv,
  ma_nhan_vien: item?.cccd_nv,
  ho_ten: item?.nhan_vien?.ho_ten,
  thoi_gian_nhan_dien: item?.thoi_gian_nhan_dien,
  ma_thiet_bi: item?.ma_thiet_bi,
  trang_thai: item?.ket_qua,
  ket_qua: item?.ket_qua,
  diem_tin_cay: toNumber(item?.do_tin_cay),
  anh_minh_chung: item?.anh_chup,
  nguon_sync: item?.nguon_sync,
  ma_su_kien_thiet_bi: item?.ma_su_kien_thiet_bi,
  id_log_cham_cong: item?.id_log_cham_cong,
  created_at: item?.created_at,
});

export const khuonmatMapper = {
  toNhanVienMayChamCong,
  toHoSoResponse,
  toHoSoEmbeddingResponse,
  toNhatKyResponse,
};

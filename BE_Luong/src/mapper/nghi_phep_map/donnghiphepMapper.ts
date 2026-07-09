import { formatDateOutput, parseDateInput } from "../../utils/ngaythang";

const toResponse = (item: any) => ({
  id_don_nghi: item.id_don_nghi,
  nhan_vien: {
    cccd: item.nhan_vien?.cccd || item.cccd_nv,
    ho_ten: item.nhan_vien?.ho_ten,
  },
  loai_nghi_phep: {
    id_loai_nghi: item.loai_nghi_phep?.id_loai_nghi || item.id_loai_nghi,
    ten_loai: item.loai_nghi_phep?.ten_loai,
    ma_loai: item.loai_nghi_phep?.ma_loai,
    huong_luong: item.loai_nghi_phep?.huong_luong,
  },
  chinh_sach_nghi_phep: item.chinh_sach_nghi_phep
    ? {
        id_chinh_sach: item.chinh_sach_nghi_phep.id_chinh_sach,
        doi_tuong_ap_dung: item.chinh_sach_nghi_phep.doi_tuong_ap_dung,
        gia_tri_doi_tuong: item.chinh_sach_nghi_phep.gia_tri_doi_tuong,
        so_ngay: Number(item.chinh_sach_nghi_phep.so_ngay),
      }
    : null,
  id_han_muc: item.id_han_muc,
  doi_tuong_nghi_phep: item.doi_tuong_nghi_phep
    ? {
        id_doi_tuong_nghi: item.doi_tuong_nghi_phep.id_doi_tuong_nghi,
        ma_doi_tuong: item.doi_tuong_nghi_phep.ma_doi_tuong,
        ten_doi_tuong: item.doi_tuong_nghi_phep.ten_doi_tuong,
      }
    : null,
  tu_ngay: formatDateOutput(item.tu_ngay),
  den_ngay: formatDateOutput(item.den_ngay),
  buoi_nghi: item.buoi_nghi ?? null,
  so_ngay_yeu_cau: Number(item.so_ngay_yeu_cau),
  so_ngay_duyet:
    item.so_ngay_duyet === null || item.so_ngay_duyet === undefined
      ? null
      : Number(item.so_ngay_duyet),
  // Luật BHXH 2024 — Điều 51, 52
  tuoi_thai: item.tuoi_thai ?? null,
  lan_kham_thai: item.lan_kham_thai ?? null,
  so_ngay_lam_viec:
    item.so_ngay_lam_viec === null || item.so_ngay_lam_viec === undefined
      ? null
      : Number(item.so_ngay_lam_viec),
  la_sinh_con: Boolean(item.la_sinh_con),
  // Luật BHXH 2024 / BLLĐ 2019 — mở rộng (việc riêng, ốm đau, dưỡng sức, ...)
  loai_ly_do: item.loai_ly_do ?? null,
  id_nguoi_lien_quan: item.id_nguoi_lien_quan ?? null,
  muc_huong_luong: item.muc_huong_luong ?? null,
  nhom_dieu_kien: item.nhom_dieu_kien ?? null,
  ly_do: item.ly_do,
  tep_dinh_kem: item.tep_dinh_kem ?? null,
  cccd_nguoi_tao: item.cccd_nguoi_tao || item.cccd_nv,
  tao_thay: Boolean(item.tao_thay),
  ly_do_tao_thay: item.ly_do_tao_thay || null,
  nguoi_duyet: item.nguoi_duyet_nhan_vien
    ? {
        cccd: item.nguoi_duyet_nhan_vien.cccd,
        ho_ten: item.nguoi_duyet_nhan_vien.ho_ten,
      }
    : item.nguoi_duyet,
  ngay_duyet: formatDateOutput(item.ngay_duyet),
  ghi_chu_duyet: item.ghi_chu_duyet,
  // Two-step approval — buoc 1: Truong phong
  nguoi_quan_ly_duyet: item.nguoi_quan_ly_duyet_nhan_vien
    ? {
        cccd: item.nguoi_quan_ly_duyet_nhan_vien.cccd,
        ho_ten: item.nguoi_quan_ly_duyet_nhan_vien.ho_ten,
      }
    : item.cccd_quan_ly_duyet,
  ngay_quan_ly_duyet: formatDateOutput(item.ngay_quan_ly_duyet),
  ghi_chu_quan_ly_duyet: item.ghi_chu_quan_ly_duyet,
  trang_thai: item.trang_thai,
});

const toDetailResponse = (item: any) => ({
  ...toResponse(item),
  nv_doi_tuong: item.nv_doi_tuong
    ? {
        id_nv_doi_tuong: item.nv_doi_tuong.id_nv_doi_tuong,
        ma_doi_tuong: item.nv_doi_tuong.ma_doi_tuong,
        ten_doi_tuong: item.nv_doi_tuong.ten_doi_tuong,
        ngay_bat_dau: formatDateOutput(item.nv_doi_tuong.ngay_bat_dau),
        ngay_ket_thuc: formatDateOutput(item.nv_doi_tuong.ngay_ket_thuc),
        trang_thai: item.nv_doi_tuong.trang_thai,
      }
    : null,
  created_at: item.created_at,
  updated_at: item.updated_at,
});

const toCreate = (body: any, computed: any) => ({
  id_don_nghi: body.id_don_nghi,
  cccd_nv: body.cccd_nv,
  id_loai_nghi: body.id_loai_nghi,
  id_chinh_sach: computed.id_chinh_sach || null,
  id_han_muc: computed.id_han_muc || null,
  id_doi_tuong_nghi: body.id_doi_tuong_nghi || null,
  tu_ngay: parseDateInput(body.tu_ngay),
  den_ngay: computed.den_ngay,
  buoi_nghi: body.buoi_nghi ? String(body.buoi_nghi).toUpperCase() : null,
  so_ngay_yeu_cau: computed.so_ngay_yeu_cau,
  tuoi_thai: computed.tuoi_thai ?? null,
  lan_kham_thai: computed.lan_kham_thai ?? null,
  so_ngay_lam_viec: computed.so_ngay_lam_viec ?? null,
  la_sinh_con: Boolean(computed.la_sinh_con),
  // BHXH 2024 / BLLĐ 2019 — mở rộng
  loai_ly_do: body.loai_ly_do || null,
  id_nguoi_lien_quan: body.id_nguoi_lien_quan || null,
  muc_huong_luong: computed.muc_huong_luong || null,
  nhom_dieu_kien: computed.nhom_dieu_kien || null,
  ly_do: body.ly_do || null,
  tep_dinh_kem: body.tep_dinh_kem || null,
  cccd_nguoi_tao: body.cccd_nguoi_tao || body.cccd_nv,
  tao_thay: Boolean(body.tao_thay),
  ly_do_tao_thay: body.ly_do_tao_thay || null,
  trang_thai: "CHO_DUYET",
});

export const donnghiphepMapper = {
  toResponse,
  toDetailResponse,
  toCreate,
};

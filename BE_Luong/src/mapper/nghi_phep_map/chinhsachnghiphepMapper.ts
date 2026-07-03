import { formatDateOutput, parseDateInput } from "../../utils/ngaythang";

const toResponse = (item: any) => {
  return {
    id_chinh_sach: item.id_chinh_sach,
    nam: item.nam,
    doi_tuong_ap_dung: item.doi_tuong_ap_dung,
    gia_tri_doi_tuong: item.gia_tri_doi_tuong,
    doi_tuong_nghi_phep: item.doi_tuong_nghi_phep
      ? {
          id_doi_tuong_nghi: item.doi_tuong_nghi_phep.id_doi_tuong_nghi,
          ma_doi_tuong: item.doi_tuong_nghi_phep.ma_doi_tuong,
          ten_doi_tuong: item.doi_tuong_nghi_phep.ten_doi_tuong,
        }
      : null,
    so_ngay: Number(item.so_ngay),
    ngay_ap_dung: formatDateOutput(item.ngay_ap_dung),
    ngay_ket_thuc: formatDateOutput(item.ngay_ket_thuc),
    trang_thai: item.trang_thai,
    // Luật BHXH 2024 / BLLĐ 2019 — điều kiện phân tier
    dieu_kien: item.dieu_kien || null,
    loai_nghi_phep: {
      id_loai_nghi: item.loai_nghi_phep?.id_loai_nghi,
      ten_loai: item.loai_nghi_phep?.ten_loai,
      ma_loai: item.loai_nghi_phep?.ma_loai,
      huong_luong: item.loai_nghi_phep?.huong_luong,
    },
  };
};

const toDetailResponse = (item: any) => {
  return {
    ...toResponse(item),
    created_at: item.created_at,
    updated_at: item.updated_at,
  };
};

const toCreate = (body: any) => {
  return {
    id_chinh_sach: body.id_chinh_sach,
    id_loai_nghi: body.id_loai_nghi,
    nam: Number(body.nam),
    doi_tuong_ap_dung: body.doi_tuong_ap_dung,
    gia_tri_doi_tuong: body.gia_tri_doi_tuong || null,
    id_doi_tuong_nghi: body.id_doi_tuong_nghi || null,
    so_ngay: Number(body.so_ngay),
    ngay_ap_dung: parseDateInput(body.ngay_ap_dung),
    ngay_ket_thuc: body.ngay_ket_thuc
      ? parseDateInput(body.ngay_ket_thuc)
      : null,
    dieu_kien: body.dieu_kien || null,
    trang_thai: "AP_DUNG",
  };
};

const toUpdate = (body: any) => {
  return {
    id_loai_nghi: body.id_loai_nghi,
    nam: Number(body.nam),
    doi_tuong_ap_dung: body.doi_tuong_ap_dung,
    gia_tri_doi_tuong: body.gia_tri_doi_tuong || null,
    id_doi_tuong_nghi: body.id_doi_tuong_nghi || null,
    so_ngay: Number(body.so_ngay),
    ngay_ap_dung: parseDateInput(body.ngay_ap_dung),
    ngay_ket_thuc: body.ngay_ket_thuc
      ? parseDateInput(body.ngay_ket_thuc)
      : null,
    dieu_kien: body.dieu_kien || null,
    trang_thai: body.trang_thai,
  };
};

export const chinhsachnghiphepMapper = {
  toResponse,
  toDetailResponse,
  toCreate,
  toUpdate,
};

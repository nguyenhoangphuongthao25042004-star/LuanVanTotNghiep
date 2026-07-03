import { formatDateOutput, parseDateInput } from "../../utils/ngaythang";

const toResponse = (item: any) => {
  return {
    id_bac_thue: item.id_bac_thue,
    ten_bac_thue: item.ten_bac_thue,
    thu_nhap_tu: Number(item.thu_nhap_tu),
    thu_nhap_den: Number(item.thu_nhap_den),
    phan_tram_thue: Number(item.phan_tram_thue),
    ngay_ap_dung: formatDateOutput(item.ngay_ap_dung),
    ngay_ket_thuc: formatDateOutput(item.ngay_ket_thuc),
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
    id_bac_thue: body.id_bac_thue,
    ten_bac_thue: body.ten_bac_thue,
    thu_nhap_tu: Number(body.thu_nhap_tu),
    thu_nhap_den: Number(body.thu_nhap_den),
    phan_tram_thue: Number(body.phan_tram_thue),
    ngay_ap_dung: parseDateInput(body.ngay_ap_dung),
    ngay_ket_thuc: body.ngay_ket_thuc
      ? parseDateInput(body.ngay_ket_thuc)
      : null,
  };
};

const toUpdate = (body: any) => {
  return {
    ten_bac_thue: body.ten_bac_thue,
    thu_nhap_tu: Number(body.thu_nhap_tu),
    thu_nhap_den: Number(body.thu_nhap_den),
    phan_tram_thue: Number(body.phan_tram_thue),
    ngay_ap_dung: parseDateInput(body.ngay_ap_dung),
    ngay_ket_thuc: body.ngay_ket_thuc
      ? parseDateInput(body.ngay_ket_thuc)
      : null,
  };
};

export const bacthueMapper = {
  toResponse,
  toDetailResponse,
  toCreate,
  toUpdate,
};

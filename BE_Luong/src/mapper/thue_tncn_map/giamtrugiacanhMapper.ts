import { formatDateOutput, parseDateInput } from "../../utils/ngaythang";

const toResponse = (item: any) => {
  return {
    id_giam_tru: item.id_giam_tru,
    giam_tru_ban_than: Number(item.giam_tru_ban_than),
    giam_tru_nguoi_phu_thuoc: Number(item.giam_tru_nguoi_phu_thuoc),
    ngay_ap_dung: formatDateOutput(item.ngay_ap_dung),
    ngay_ket_thuc: formatDateOutput(item.ngay_ket_thuc),
    so_luong_lich_su: item._count?.lich_su_thue_tncn || 0,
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
    id_giam_tru: body.id_giam_tru,
    giam_tru_ban_than: Number(body.giam_tru_ban_than),
    giam_tru_nguoi_phu_thuoc: Number(body.giam_tru_nguoi_phu_thuoc),
    ngay_ap_dung: parseDateInput(body.ngay_ap_dung),
    ngay_ket_thuc: body.ngay_ket_thuc
      ? parseDateInput(body.ngay_ket_thuc)
      : null,
  };
};

const toUpdate = (body: any) => {
  return {
    giam_tru_ban_than: Number(body.giam_tru_ban_than),
    giam_tru_nguoi_phu_thuoc: Number(body.giam_tru_nguoi_phu_thuoc),
    ngay_ap_dung: parseDateInput(body.ngay_ap_dung),
    ngay_ket_thuc: body.ngay_ket_thuc
      ? parseDateInput(body.ngay_ket_thuc)
      : null,
  };
};

export const giamtrugiacanhMapper = {
  toResponse,
  toDetailResponse,
  toCreate,
  toUpdate,
};

import { formatDateOutput, parseDateInput } from "../../utils/ngaythang";

const toResponse = (item: any) => {
  return {
    id_muc_tp: item.id_muc_tp,
    ten_muc: item.ten_muc,
    gia_tri: Number(item.gia_tri),
    hinh_thuc: item.hinh_thuc,
    co_tinh_thue: item.co_tinh_thue,
    ngay_ap_dung: formatDateOutput(item.ngay_ap_dung),
    ngay_ket_thuc: formatDateOutput(item.ngay_ket_thuc),
    mo_ta: item.mo_ta,
    trang_thai: item.trang_thai,
    loai_thuong_phat: {
      id_loai_tp: item.loai_thuong_phat?.id_loai_tp,
      ten_loai: item.loai_thuong_phat?.ten_loai,
      loai: item.loai_thuong_phat?.loai,
    },
    so_luong_quyet_dinh: item._count?.quyet_dinh_thuong_phat || 0,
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
    id_muc_tp: body.id_muc_tp,
    id_loai_tp: body.id_loai_tp,
    ten_muc: body.ten_muc,
    gia_tri: Number(body.gia_tri),
    hinh_thuc: body.hinh_thuc,
    co_tinh_thue: body.co_tinh_thue ?? true,
    ngay_ap_dung: parseDateInput(body.ngay_ap_dung),
    ngay_ket_thuc: body.ngay_ket_thuc
      ? parseDateInput(body.ngay_ket_thuc)
      : null,
    mo_ta: body.mo_ta || null,
    trang_thai: "AP_DUNG",
  };
};

const toUpdate = (body: any) => {
  return {
    id_loai_tp: body.id_loai_tp,
    ten_muc: body.ten_muc,
    gia_tri: Number(body.gia_tri),
    hinh_thuc: body.hinh_thuc,
    co_tinh_thue: body.co_tinh_thue,
    ngay_ap_dung: parseDateInput(body.ngay_ap_dung),
    ngay_ket_thuc: body.ngay_ket_thuc
      ? parseDateInput(body.ngay_ket_thuc)
      : null,
    mo_ta: body.mo_ta || null,
    trang_thai: body.trang_thai,
  };
};

export const mucthuongphatMapper = {
  toResponse,
  toDetailResponse,
  toCreate,
  toUpdate,
};

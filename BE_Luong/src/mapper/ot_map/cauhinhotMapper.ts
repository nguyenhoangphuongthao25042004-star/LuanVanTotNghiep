import { formatDateOutput, parseDateInput } from "../../utils/ngaythang";

const toResponse = (item: any) => {
  return {
    id_cau_hinh_ot: item.id_cau_hinh_ot,
    ten_cau_hinh: item.ten_cau_hinh,
    loai_ot: item.loai_ot,
    he_so: Number(item.he_so),
    gio_bat_dau: item.gio_bat_dau,
    gio_ket_thuc: item.gio_ket_thuc,
    co_tinh_thue: item.co_tinh_thue,
    mo_ta: item.mo_ta,
    ngay_ap_dung: formatDateOutput(item.ngay_ap_dung),
    ngay_ket_thuc: formatDateOutput(item.ngay_ket_thuc),
    trang_thai: item.trang_thai,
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
    id_cau_hinh_ot: body.id_cau_hinh_ot,
    ten_cau_hinh: body.ten_cau_hinh,
    loai_ot: body.loai_ot,
    he_so: Number(body.he_so),
    gio_bat_dau: body.gio_bat_dau || null,
    gio_ket_thuc: body.gio_ket_thuc || null,
    co_tinh_thue: body.co_tinh_thue ?? true,
    mo_ta: body.mo_ta || null,
    ngay_ap_dung: parseDateInput(body.ngay_ap_dung),
    ngay_ket_thuc: body.ngay_ket_thuc
      ? parseDateInput(body.ngay_ket_thuc)
      : null,
    trang_thai: "AP_DUNG",
  };
};

const toUpdate = (body: any) => {
  return {
    ten_cau_hinh: body.ten_cau_hinh,
    loai_ot: body.loai_ot,
    he_so: Number(body.he_so),
    gio_bat_dau: body.gio_bat_dau || null,
    gio_ket_thuc: body.gio_ket_thuc || null,
    co_tinh_thue: body.co_tinh_thue,
    mo_ta: body.mo_ta || null,
    ngay_ap_dung: parseDateInput(body.ngay_ap_dung),
    ngay_ket_thuc: body.ngay_ket_thuc
      ? parseDateInput(body.ngay_ket_thuc)
      : null,
    trang_thai: body.trang_thai,
  };
};

export const cauhinhotMapper = {
  toResponse,
  toDetailResponse,
  toCreate,
  toUpdate,
};

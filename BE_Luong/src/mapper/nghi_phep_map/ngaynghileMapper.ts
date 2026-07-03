import { formatDateOutput, parseDateInput } from "../../utils/ngaythang";

const toResponse = (item: any) => {
  return {
    id_ngay_nghi: item.id_ngay_nghi,
    ten_ngay_nghi: item.ten_ngay_nghi,
    ngay: formatDateOutput(item.ngay),
    ngay_bat_dau: formatDateOutput(item.ngay_bat_dau || item.ngay),
    ngay_ket_thuc: formatDateOutput(item.ngay_ket_thuc || item.ngay),
    so_ngay: Number(item.so_ngay) || 1,
    nam: item.nam,
    huong_luong: item.huong_luong,
    mo_ta: item.mo_ta,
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
    id_ngay_nghi: body.id_ngay_nghi,
    ten_ngay_nghi: body.ten_ngay_nghi,
    ngay: parseDateInput(body.ngay_bat_dau),
    ngay_bat_dau: parseDateInput(body.ngay_bat_dau),
    ngay_ket_thuc: parseDateInput(body.ngay_ket_thuc),
    so_ngay: Number(body.so_ngay),
    nam: Number(body.nam),
    huong_luong: body.huong_luong ?? true,
    mo_ta: body.mo_ta || null,
    trang_thai: "HOAT_DONG",
  };
};

const toUpdate = (body: any) => {
  return {
    ten_ngay_nghi: body.ten_ngay_nghi,
    ngay: parseDateInput(body.ngay_bat_dau),
    ngay_bat_dau: parseDateInput(body.ngay_bat_dau),
    ngay_ket_thuc: parseDateInput(body.ngay_ket_thuc),
    so_ngay: Number(body.so_ngay),
    nam: Number(body.nam),
    huong_luong: body.huong_luong,
    mo_ta: body.mo_ta || null,
    trang_thai: body.trang_thai,
  };
};

export const ngaynghileMapper = {
  toResponse,
  toDetailResponse,
  toCreate,
  toUpdate,
};

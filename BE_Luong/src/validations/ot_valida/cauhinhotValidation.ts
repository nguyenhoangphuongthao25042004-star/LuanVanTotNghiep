import { isValidDateInput, parseDateInput } from "../../utils/ngaythang";

const isEmpty = (value: any) => value === undefined || value === null || value === "";

const validateTime = (value: any, fieldName: string) => {
  if (isEmpty(value)) return;

  const regexTime = /^([01]\d|2[0-3]):[0-5]\d$/;
  if (!regexTime.test(value)) {
    throw new Error(`${fieldName} khong hop le, vui long nhap HH:mm`);
  }
};

const validateCommon = (body: any) => {
  if (isEmpty(body.ten_cau_hinh)) {
    throw new Error("Ten cau hinh OT khong duoc de trong");
  }

  if (isEmpty(body.loai_ot)) {
    throw new Error("Loai OT khong duoc de trong");
  }

  const validLoaiOt = ["NGAY_THUONG", "NGAY_NGHI", "NGAY_LE", "BAN_DEM"];
  if (!validLoaiOt.includes(body.loai_ot)) {
    throw new Error("Loai OT khong hop le");
  }

  if (isEmpty(body.he_so)) {
    throw new Error("He so OT khong duoc de trong");
  }

  const heSo = Number(body.he_so);
  if (Number.isNaN(heSo) || heSo <= 0) {
    throw new Error("He so OT khong hop le");
  }

  validateTime(body.gio_bat_dau, "Gio bat dau");
  validateTime(body.gio_ket_thuc, "Gio ket thuc");

  if (
    body.co_tinh_thue !== undefined &&
    typeof body.co_tinh_thue !== "boolean"
  ) {
    throw new Error("Co tinh thue phai la true hoac false");
  }

  if (isEmpty(body.ngay_ap_dung)) {
    throw new Error("Ngay ap dung khong duoc de trong");
  }

  if (!isValidDateInput(body.ngay_ap_dung)) {
    throw new Error("Ngay ap dung khong hop le, vui long nhap dd/mm/yyyy");
  }

  if (body.ngay_ket_thuc && !isValidDateInput(body.ngay_ket_thuc)) {
    throw new Error("Ngay ket thuc khong hop le, vui long nhap dd/mm/yyyy");
  }

  if (
    body.ngay_ket_thuc &&
    parseDateInput(body.ngay_ket_thuc) < parseDateInput(body.ngay_ap_dung)
  ) {
    throw new Error("Ngay ket thuc phai lon hon hoac bang ngay ap dung");
  }
};

const validateCreateCauHinhOT = (body: any) => {
  if (isEmpty(body.id_cau_hinh_ot)) {
    throw new Error("Ma cau hinh OT khong duoc de trong");
  }

  const regexID = /^[A-Z0-9_]+$/;
  if (!regexID.test(body.id_cau_hinh_ot)) {
    throw new Error(
      "Ma cau hinh OT chi duoc chua chu in hoa, so va dau gach duoi",
    );
  }

  validateCommon(body);
};

const validateUpdateCauHinhOT = (body: any) => {
  validateCommon(body);

  const validTrangThai = ["AP_DUNG", "NGUNG_AP_DUNG"];
  if (body.trang_thai && !validTrangThai.includes(body.trang_thai)) {
    throw new Error("Trang thai khong hop le");
  }
};

export const cauhinhotValidation = {
  validateCreateCauHinhOT,
  validateUpdateCauHinhOT,
};

import { isValidDateInput, parseDateInput } from "../../utils/ngaythang";

const isEmpty = (value: any) => value === undefined || value === null || value === "";

const validateRange = (body: any) => {
  const thuNhapTu = Number(body.thu_nhap_tu);
  const thuNhapDen = Number(body.thu_nhap_den);
  const phanTramThue = Number(body.phan_tram_thue);

  if (Number.isNaN(thuNhapTu) || thuNhapTu < 0) {
    throw new Error("Thu nhap tu khong hop le");
  }

  if (Number.isNaN(thuNhapDen) || thuNhapDen < 0) {
    throw new Error("Thu nhap den khong hop le");
  }

  if (thuNhapDen <= thuNhapTu) {
    throw new Error("Thu nhap den phai lon hon thu nhap tu");
  }

  if (Number.isNaN(phanTramThue) || phanTramThue < 0 || phanTramThue > 100) {
    throw new Error("Phan tram thue khong hop le");
  }
};

const validateDates = (body: any) => {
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

const validateRequired = (body: any, includeId: boolean) => {
  if (includeId && isEmpty(body.id_bac_thue)) {
    throw new Error("Ma bac thue khong duoc de trong");
  }

  if (isEmpty(body.ten_bac_thue)) {
    throw new Error("Ten bac thue khong duoc de trong");
  }

  if (isEmpty(body.thu_nhap_tu)) {
    throw new Error("Thu nhap tu khong duoc de trong");
  }

  if (isEmpty(body.thu_nhap_den)) {
    throw new Error("Thu nhap den khong duoc de trong");
  }

  if (isEmpty(body.phan_tram_thue)) {
    throw new Error("Phan tram thue khong duoc de trong");
  }

  if (isEmpty(body.ngay_ap_dung)) {
    throw new Error("Ngay ap dung khong duoc de trong");
  }
};

const validateCreateBacThue = (body: any) => {
  validateRequired(body, true);

  const regexID = /^[A-Z0-9_]+$/;
  if (!regexID.test(body.id_bac_thue)) {
    throw new Error("Ma bac thue chi duoc chua chu in hoa, so va dau gach duoi");
  }

  validateRange(body);
  validateDates(body);
};

const validateUpdateBacThue = (body: any) => {
  validateRequired(body, false);
  validateRange(body);
  validateDates(body);
};

export const bacthueValidation = {
  validateCreateBacThue,
  validateUpdateBacThue,
};

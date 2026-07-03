import { isValidDateInput, parseDateInput } from "../../utils/ngaythang";

const isEmpty = (value: any) => value === undefined || value === null || value === "";

const validateRequired = (body: any, includeId: boolean) => {
  if (includeId && isEmpty(body.id_giam_tru)) {
    throw new Error("Ma giam tru khong duoc de trong");
  }

  if (isEmpty(body.giam_tru_ban_than)) {
    throw new Error("Giam tru ban than khong duoc de trong");
  }

  if (isEmpty(body.giam_tru_nguoi_phu_thuoc)) {
    throw new Error("Giam tru nguoi phu thuoc khong duoc de trong");
  }

  if (isEmpty(body.ngay_ap_dung)) {
    throw new Error("Ngay ap dung khong duoc de trong");
  }
};

const validateAmounts = (body: any) => {
  const giamTruBanThan = Number(body.giam_tru_ban_than);
  const giamTruNguoiPhuThuoc = Number(body.giam_tru_nguoi_phu_thuoc);

  if (Number.isNaN(giamTruBanThan) || giamTruBanThan < 0) {
    throw new Error("Giam tru ban than khong hop le");
  }

  if (Number.isNaN(giamTruNguoiPhuThuoc) || giamTruNguoiPhuThuoc < 0) {
    throw new Error("Giam tru nguoi phu thuoc khong hop le");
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

const validateCreateGiamTruGiaCanh = (body: any) => {
  validateRequired(body, true);

  const regexID = /^[A-Z0-9_]+$/;
  if (!regexID.test(body.id_giam_tru)) {
    throw new Error("Ma giam tru chi duoc chua chu in hoa, so va dau gach duoi");
  }

  validateAmounts(body);
  validateDates(body);
};

const validateUpdateGiamTruGiaCanh = (body: any) => {
  validateRequired(body, false);
  validateAmounts(body);
  validateDates(body);
};

export const giamtrugiacanhValidation = {
  validateCreateGiamTruGiaCanh,
  validateUpdateGiamTruGiaCanh,
};

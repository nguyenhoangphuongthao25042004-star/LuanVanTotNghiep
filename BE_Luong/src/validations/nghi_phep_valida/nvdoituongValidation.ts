import { isValidDateInput, parseDateInput } from "../../utils/ngaythang";

const isEmpty = (value: any) => value === undefined || value === null || value === "";

const validateCommon = (body: any) => {
  if (isEmpty(body.cccd_nv)) throw new Error("CCCD nhan vien khong duoc de trong");
  if (String(body.cccd_nv).length !== 12) throw new Error("CCCD nhan vien phai co 12 ky tu");

  if (isEmpty(body.id_doi_tuong_nghi)) {
    throw new Error("Doi tuong nghi phep khong duoc de trong");
  }

  if (isEmpty(body.ngay_bat_dau)) throw new Error("Ngay bat dau khong duoc de trong");
  if (!isValidDateInput(body.ngay_bat_dau)) {
    throw new Error("Ngay bat dau khong hop le, vui long nhap dd/mm/yyyy");
  }

  if (body.ngay_ket_thuc && !isValidDateInput(body.ngay_ket_thuc)) {
    throw new Error("Ngay ket thuc khong hop le, vui long nhap dd/mm/yyyy");
  }

  if (
    body.ngay_ket_thuc &&
    parseDateInput(body.ngay_ket_thuc) < parseDateInput(body.ngay_bat_dau)
  ) {
    throw new Error("Ngay ket thuc phai lon hon hoac bang ngay bat dau");
  }
};

const validateCreateNvDoiTuong = (body: any) => {
  const regexID = /^[A-Z0-9_]+$/;
  if (isEmpty(body.id_nv_doi_tuong)) throw new Error("Ma nv doi tuong khong duoc de trong");
  if (!regexID.test(body.id_nv_doi_tuong)) {
    throw new Error("Ma nv doi tuong chi duoc chua chu in hoa, so va dau gach duoi");
  }
  validateCommon(body);
};

const validateUpdateNvDoiTuong = (body: any) => {
  validateCommon(body);
  const validTrangThai = ["HIEU_LUC", "HET_HIEU_LUC"];
  if (body.trang_thai && !validTrangThai.includes(body.trang_thai)) {
    throw new Error("Trang thai khong hop le");
  }
};

export const nvdoituongValidation = {
  validateCreateNvDoiTuong,
  validateUpdateNvDoiTuong,
};

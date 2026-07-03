import { isValidDateInput, parseDateInput } from "../../utils/ngaythang";

const isEmpty = (value: any) => value === undefined || value === null || value === "";

const validateCommon = (body: any) => {
  if (isEmpty(body.ten_ngay_nghi)) {
    throw new Error("Ten ngay nghi khong duoc de trong");
  }

  if (isEmpty(body.ngay_bat_dau)) {
    throw new Error("Ngay bat dau khong duoc de trong");
  }

  if (!isValidDateInput(body.ngay_bat_dau)) {
    throw new Error("Ngay bat dau khong hop le, vui long nhap dd/mm/yyyy");
  }

  if (isEmpty(body.ngay_ket_thuc)) {
    throw new Error("Ngay ket thuc khong duoc de trong");
  }

  if (!isValidDateInput(body.ngay_ket_thuc)) {
    throw new Error("Ngay ket thuc khong hop le, vui long nhap dd/mm/yyyy");
  }

  if (parseDateInput(body.ngay_ket_thuc) < parseDateInput(body.ngay_bat_dau)) {
    throw new Error("Ngay ket thuc phai lon hon hoac bang ngay bat dau");
  }

  if (isEmpty(body.nam)) {
    throw new Error("Nam khong duoc de trong");
  }

  const nam = Number(body.nam);
  if (!Number.isInteger(nam) || nam < 2000 || nam > 2100) {
    throw new Error("Nam khong hop le");
  }

  if (parseDateInput(body.ngay_bat_dau).getFullYear() !== nam) {
    throw new Error("Nam phai trung voi nam cua ngay bat dau");
  }

  if (isEmpty(body.so_ngay)) {
    throw new Error("So ngay nghi khong duoc de trong");
  }

  const soNgay = Number(body.so_ngay);
  if (Number.isNaN(soNgay) || soNgay <= 0) {
    throw new Error("So ngay nghi khong hop le");
  }

  if (body.huong_luong !== undefined && typeof body.huong_luong !== "boolean") {
    throw new Error("Huong luong phai la true hoac false");
  }
};

const validateCreateNgayNghiLe = (body: any) => {
  if (isEmpty(body.id_ngay_nghi)) {
    throw new Error("Ma ngay nghi khong duoc de trong");
  }

  const regexID = /^[A-Z0-9_]+$/;
  if (!regexID.test(body.id_ngay_nghi)) {
    throw new Error("Ma ngay nghi chi duoc chua chu in hoa, so va dau gach duoi");
  }

  validateCommon(body);
};

const validateUpdateNgayNghiLe = (body: any) => {
  validateCommon(body);

  const validTrangThai = ["HOAT_DONG", "NGUNG_HOAT_DONG"];
  if (body.trang_thai && !validTrangThai.includes(body.trang_thai)) {
    throw new Error("Trang thai khong hop le");
  }
};

export const ngaynghileValidation = {
  validateCreateNgayNghiLe,
  validateUpdateNgayNghiLe,
};

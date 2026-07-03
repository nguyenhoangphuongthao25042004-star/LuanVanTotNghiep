import { isValidDateInput, parseDateInput } from "../../utils/ngaythang";

const isEmpty = (value: any) => value === undefined || value === null || value === "";

const validateCommon = (body: any) => {
  if (isEmpty(body.id_loai_tp)) {
    throw new Error("Loai thuong phat khong duoc de trong");
  }

  if (isEmpty(body.ten_muc)) {
    throw new Error("Ten muc thuong phat khong duoc de trong");
  }

  if (isEmpty(body.gia_tri)) {
    throw new Error("Gia tri khong duoc de trong");
  }

  if (isEmpty(body.hinh_thuc)) {
    throw new Error("Hinh thuc khong duoc de trong");
  }

  const validHinhThuc = ["CONG_TIEN", "TRU_TIEN", "PHAN_TRAM_LUONG"];
  if (!validHinhThuc.includes(body.hinh_thuc)) {
    throw new Error("Hinh thuc khong hop le");
  }

  const giaTri = Number(body.gia_tri);
  if (Number.isNaN(giaTri) || giaTri < 0) {
    throw new Error("Gia tri khong hop le");
  }

  if (body.hinh_thuc === "PHAN_TRAM_LUONG" && giaTri > 100) {
    throw new Error("Phan tram luong khong duoc lon hon 100");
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

  if (
    body.co_tinh_thue !== undefined &&
    typeof body.co_tinh_thue !== "boolean"
  ) {
    throw new Error("Co tinh thue phai la true hoac false");
  }
};

const validateCreateMucThuongPhat = (body: any) => {
  if (isEmpty(body.id_muc_tp)) {
    throw new Error("Ma muc thuong phat khong duoc de trong");
  }

  const regexID = /^[A-Z0-9_]+$/;
  if (!regexID.test(body.id_muc_tp)) {
    throw new Error(
      "Ma muc thuong phat chi duoc chua chu in hoa, so va dau gach duoi",
    );
  }

  validateCommon(body);
};

const validateUpdateMucThuongPhat = (body: any) => {
  validateCommon(body);

  const validTrangThai = ["AP_DUNG", "NGUNG_AP_DUNG"];
  if (body.trang_thai && !validTrangThai.includes(body.trang_thai)) {
    throw new Error("Trang thai khong hop le");
  }
};

export const mucthuongphatValidation = {
  validateCreateMucThuongPhat,
  validateUpdateMucThuongPhat,
};

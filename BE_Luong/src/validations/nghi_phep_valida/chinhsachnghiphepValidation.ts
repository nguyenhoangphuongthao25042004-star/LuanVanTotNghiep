import { isValidDateInput, parseDateInput } from "../../utils/ngaythang";

const isEmpty = (value: any) => value === undefined || value === null || value === "";

const validateCommon = (body: any) => {
  if (isEmpty(body.id_loai_nghi)) {
    throw new Error("Loai nghi phep khong duoc de trong");
  }

  if (isEmpty(body.nam)) {
    throw new Error("Nam khong duoc de trong");
  }

  const nam = Number(body.nam);
  if (!Number.isInteger(nam) || nam < 2000 || nam > 2100) {
    throw new Error("Nam khong hop le");
  }

  if (isEmpty(body.doi_tuong_ap_dung)) {
    throw new Error("Doi tuong ap dung khong duoc de trong");
  }

  const validDoiTuong = [
    "TOAN_CONG_TY",
    "GIOI_TINH",
    "CHUC_VU",
    "PHONG_BAN",
    "DOI_TUONG",
  ];
  if (!validDoiTuong.includes(body.doi_tuong_ap_dung)) {
    throw new Error("Doi tuong ap dung khong hop le");
  }

  if (body.doi_tuong_ap_dung === "DOI_TUONG" && isEmpty(body.id_doi_tuong_nghi)) {
    throw new Error("Doi tuong nghi phep khong duoc de trong");
  }

  if (
    body.doi_tuong_ap_dung !== "TOAN_CONG_TY" &&
    body.doi_tuong_ap_dung !== "DOI_TUONG" &&
    isEmpty(body.gia_tri_doi_tuong)
  ) {
    throw new Error("Gia tri doi tuong khong duoc de trong");
  }

  if (isEmpty(body.so_ngay)) {
    throw new Error("So ngay khong duoc de trong");
  }

  const soNgay = Number(body.so_ngay);
  if (Number.isNaN(soNgay) || soNgay < 0) {
    throw new Error("So ngay khong hop le");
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

const validateCreateChinhSachNghiPhep = (body: any) => {
  if (isEmpty(body.id_chinh_sach)) {
    throw new Error("Ma chinh sach khong duoc de trong");
  }

  const regexID = /^[A-Z0-9_]+$/;
  if (!regexID.test(body.id_chinh_sach)) {
    throw new Error(
      "Ma chinh sach chi duoc chua chu in hoa, so va dau gach duoi",
    );
  }

  validateCommon(body);
};

const validateUpdateChinhSachNghiPhep = (body: any) => {
  validateCommon(body);

  const validTrangThai = ["AP_DUNG", "NGUNG_AP_DUNG"];
  if (body.trang_thai && !validTrangThai.includes(body.trang_thai)) {
    throw new Error("Trang thai khong hop le");
  }
};

export const chinhsachnghiphepValidation = {
  validateCreateChinhSachNghiPhep,
  validateUpdateChinhSachNghiPhep,
};

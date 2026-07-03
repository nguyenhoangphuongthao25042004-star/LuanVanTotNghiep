const isEmpty = (value: any) => value === undefined || value === null || value === "";

const validateCommon = (body: any) => {
  if (isEmpty(body.id_loai_nghi)) throw new Error("Loai nghi phep khong duoc de trong");
  if (isEmpty(body.ma_doi_tuong)) throw new Error("Ma doi tuong khong duoc de trong");
  if (isEmpty(body.ten_doi_tuong)) throw new Error("Ten doi tuong khong duoc de trong");

  const regexCode = /^[A-Z0-9_]+$/;
  if (!regexCode.test(body.ma_doi_tuong)) {
    throw new Error("Ma doi tuong chi duoc chua chu in hoa, so va dau gach duoi");
  }
};

const validateCreateDoiTuongNghiPhep = (body: any) => {
  const regexID = /^[A-Z0-9_]+$/;
  if (isEmpty(body.id_doi_tuong_nghi)) {
    throw new Error("Ma doi tuong nghi khong duoc de trong");
  }
  if (!regexID.test(body.id_doi_tuong_nghi)) {
    throw new Error("Ma doi tuong nghi chi duoc chua chu in hoa, so va dau gach duoi");
  }
  validateCommon(body);
};

const validateUpdateDoiTuongNghiPhep = (body: any) => {
  validateCommon(body);
  const validTrangThai = ["HOAT_DONG", "NGUNG_HOAT_DONG"];
  if (body.trang_thai && !validTrangThai.includes(body.trang_thai)) {
    throw new Error("Trang thai khong hop le");
  }
};

export const doituongnghiphepValidation = {
  validateCreateDoiTuongNghiPhep,
  validateUpdateDoiTuongNghiPhep,
};

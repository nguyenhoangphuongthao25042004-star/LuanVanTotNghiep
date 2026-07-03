const isEmpty = (value: any) => value === undefined || value === null || value === "";

const validateCommon = (body: any) => {
  if (isEmpty(body.ten_loai)) {
    throw new Error("Ten loai nghi phep khong duoc de trong");
  }

  if (isEmpty(body.ma_loai)) {
    throw new Error("Ma loai nghi phep khong duoc de trong");
  }

  const regexMaLoai = /^[A-Z0-9_]+$/;
  if (!regexMaLoai.test(body.ma_loai)) {
    throw new Error("Ma loai chi duoc chua chu in hoa, so va dau gach duoi");
  }

  if (body.huong_luong !== undefined && typeof body.huong_luong !== "boolean") {
    throw new Error("Huong luong phai la true hoac false");
  }
};

const validateCreateLoaiNghiPhep = (body: any) => {
  if (isEmpty(body.id_loai_nghi)) {
    throw new Error("Ma loai nghi phep khong duoc de trong");
  }

  const regexID = /^[A-Z0-9_]+$/;
  if (!regexID.test(body.id_loai_nghi)) {
    throw new Error(
      "Ma loai nghi phep chi duoc chua chu in hoa, so va dau gach duoi",
    );
  }

  validateCommon(body);
};

const validateUpdateLoaiNghiPhep = (body: any) => {
  validateCommon(body);

  const validTrangThai = ["HOAT_DONG", "NGUNG_HOAT_DONG"];
  if (body.trang_thai && !validTrangThai.includes(body.trang_thai)) {
    throw new Error("Trang thai khong hop le");
  }
};

export const loainghiphepValidation = {
  validateCreateLoaiNghiPhep,
  validateUpdateLoaiNghiPhep,
};

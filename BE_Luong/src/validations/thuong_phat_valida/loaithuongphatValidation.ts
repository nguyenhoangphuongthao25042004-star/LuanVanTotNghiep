const isEmpty = (value: any) => value === undefined || value === null || value === "";

const validateCommon = (body: any) => {
  if (isEmpty(body.ten_loai)) {
    throw new Error("Ten loai thuong phat khong duoc de trong");
  }

  if (isEmpty(body.loai)) {
    throw new Error("Loai khong duoc de trong");
  }

  const validLoai = ["THUONG", "PHAT"];
  if (!validLoai.includes(body.loai)) {
    throw new Error("Loai chi duoc la THUONG hoac PHAT");
  }
};

const validateCreateLoaiThuongPhat = (body: any) => {
  if (isEmpty(body.id_loai_tp)) {
    throw new Error("Ma loai thuong phat khong duoc de trong");
  }

  const regexID = /^[A-Z0-9_]+$/;
  if (!regexID.test(body.id_loai_tp)) {
    throw new Error(
      "Ma loai thuong phat chi duoc chua chu in hoa, so va dau gach duoi",
    );
  }

  validateCommon(body);
};

const validateUpdateLoaiThuongPhat = (body: any) => {
  validateCommon(body);

  const validTrangThai = ["HOAT_DONG", "NGUNG_HOAT_DONG"];
  if (body.trang_thai && !validTrangThai.includes(body.trang_thai)) {
    throw new Error("Trang thai khong hop le");
  }
};

export const loaithuongphatValidation = {
  validateCreateLoaiThuongPhat,
  validateUpdateLoaiThuongPhat,
};

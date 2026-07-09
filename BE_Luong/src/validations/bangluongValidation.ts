const toNumber = (value: any, name: string, min = 0) => {
  const parsed = Number(value);
  if (Number.isNaN(parsed) || parsed < min) throw new Error(`${name} khong hop le`);
  return parsed;
};

const validateDateField = (value: any, name: string) => {
  if (value === undefined || value === null || value === "") return;
  if (Number.isNaN(new Date(value).getTime())) throw new Error(`${name} khong hop le`);
};

const validateCreateKyLuong = (body: any) => {
  const thang = toNumber(body.thang, "Thang", 1);
  const nam = toNumber(body.nam, "Nam", 2000);
  if (thang > 12) throw new Error("Thang khong hop le");
  validateDateField(body.ngay_khoa_luong, "Ngay khoa luong");
  validateDateField(body.han_dieu_chinh, "Han dieu chinh");
  return { thang, nam };
};

const validateUpdateKyLuong = (body: any) => {
  validateDateField(body.ngay_khoa_luong, "Ngay khoa luong");
  validateDateField(body.han_dieu_chinh, "Han dieu chinh");
  if (body.ten_ky_luong !== undefined && !String(body.ten_ky_luong).trim()) {
    throw new Error("Ten ky luong khong duoc de trong");
  }
};

export const bangluongValidation = {
  validateCreateKyLuong,
  validateUpdateKyLuong,
};

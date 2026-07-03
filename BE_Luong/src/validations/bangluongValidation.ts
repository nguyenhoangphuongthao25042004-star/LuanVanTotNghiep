const toNumber = (value: any, name: string, min = 0) => {
  const parsed = Number(value);
  if (Number.isNaN(parsed) || parsed < min) throw new Error(`${name} khong hop le`);
  return parsed;
};

const validateCreateKyLuong = (body: any) => {
  const thang = toNumber(body.thang, "Thang", 1);
  const nam = toNumber(body.nam, "Nam", 2000);
  if (thang > 12) throw new Error("Thang khong hop le");
  if (body.ngay_khoa_luong && Number.isNaN(new Date(body.ngay_khoa_luong).getTime())) {
    throw new Error("Ngay khoa luong khong hop le");
  }
  return { thang, nam };
};

export const bangluongValidation = {
  validateCreateKyLuong,
};

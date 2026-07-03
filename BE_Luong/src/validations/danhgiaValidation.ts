const isEmpty = (value: any) =>
  value === undefined || value === null || value === "";

const validateId = (field: string, value: any) => {
  if (isEmpty(value)) throw new Error(`${field} khong duoc de trong`);
  if (!/^[A-Z0-9_]+$/.test(String(value))) {
    throw new Error(`${field} chi duoc chua chu in hoa, so va dau gach duoi`);
  }
};

const validateNhom = (body: any, requireId = false) => {
  if (requireId) validateId("Ma nhom", body.id);

  if (isEmpty(body.ten_nhom)) {
    throw new Error("Ten nhom danh gia khong duoc de trong");
  }

  if (isEmpty(body.trong_so)) {
    throw new Error("Trong so khong duoc de trong");
  }

  const trongSo = Number(body.trong_so);
  if (Number.isNaN(trongSo) || trongSo < 0 || trongSo > 100) {
    throw new Error("Trong so phai nam trong khoang 0 den 100");
  }
};

const validateCreateNhom = (body: any) => validateNhom(body, true);

const validateUpdateNhom = (body: any) => validateNhom(body, false);

const validateTieuChi = (body: any, requireId = false) => {
  if (requireId) validateId("Ma tieu chi cap do", body.id);
  validateId("Ma tieu chi", body.ma_tieu_chi);
  validateId("Ma nhom", body.id_nhom);

  if (isEmpty(body.noi_dung)) {
    throw new Error("Noi dung tieu chi khong duoc de trong");
  }

  const capDo = Number(body.cap_do);
  if (!Number.isInteger(capDo) || capDo < 1 || capDo > 5) {
    throw new Error("Cap do phai la so nguyen tu 1 den 5");
  }

  const diem = Number(body.diem);
  if (!Number.isInteger(diem) || diem <= 0) {
    throw new Error("Diem phai la so nguyen lon hon 0");
  }
};

const validateCreateTieuChi = (body: any) => validateTieuChi(body, true);

const validateUpdateTieuChi = (body: any) => validateTieuChi(body, false);

const validateCauHinhHeSo = (body: any, requireId = false) => {
  if (requireId) validateId("Ma cau hinh he so", body.id);

  if (isEmpty(body.he_so_min)) {
    throw new Error("He so min khong duoc de trong");
  }

  if (isEmpty(body.he_so_max)) {
    throw new Error("He so max khong duoc de trong");
  }

  const heSoMin = Number(body.he_so_min);
  const heSoMax = Number(body.he_so_max);
  if (Number.isNaN(heSoMin) || heSoMin <= 0) {
    throw new Error("He so min phai lon hon 0");
  }
  if (Number.isNaN(heSoMax) || heSoMax <= 0) {
    throw new Error("He so max phai lon hon 0");
  }
  if (heSoMin >= heSoMax) {
    throw new Error("He so max phai lon hon he so min");
  }

  if (
    body.trang_thai &&
    !["AP_DUNG", "NGUNG_AP_DUNG"].includes(body.trang_thai)
  ) {
    throw new Error("Trang thai khong hop le");
  }
};

const validateCreateCauHinhHeSo = (body: any) =>
  validateCauHinhHeSo(body, true);

const validateUpdateCauHinhHeSo = (body: any) =>
  validateCauHinhHeSo(body, false);

const validateCauHinhLuong = (body: any, requireId = false) => {
  if (requireId) validateId("Ma cau hinh luong", body.id);

  if (isEmpty(body.bien_do)) {
    throw new Error("Bien do khong duoc de trong");
  }
  if (isEmpty(body.so_bac)) {
    throw new Error("So bac khong duoc de trong");
  }

  const bienDo = Number(body.bien_do);
  const soBac = Number(body.so_bac);

  if (Number.isNaN(bienDo) || bienDo < 0 || bienDo > 100) {
    throw new Error("Bien do phai nam trong khoang 0 den 100");
  }
  if (!Number.isInteger(soBac) || soBac < 3 || soBac % 2 === 0) {
    throw new Error("So bac phai la so nguyen le va lon hon hoac bang 3");
  }

  if (
    body.trang_thai &&
    !["AP_DUNG", "NGUNG_AP_DUNG"].includes(body.trang_thai)
  ) {
    throw new Error("Trang thai khong hop le");
  }
};

const validateCreateCauHinhLuong = (body: any) =>
  validateCauHinhLuong(body, true);

const validateUpdateCauHinhLuong = (body: any) =>
  validateCauHinhLuong(body, false);

const validateCreateCvuDanhGia = (body: any) => {
  validateId("Ma chuc vu", body.id_chuc_vu);

  if (!Array.isArray(body.lua_chon) || body.lua_chon.length === 0) {
    throw new Error("Danh sach lua chon tieu chi khong duoc de trong");
  }

  const selectedCodes = new Set<string>();
  for (const item of body.lua_chon) {
    validateId("Ma tieu chi", item.ma_tieu_chi);

    if (selectedCodes.has(item.ma_tieu_chi)) {
      throw new Error("Moi tieu chi chi duoc chon mot cap do");
    }
    selectedCodes.add(item.ma_tieu_chi);

    const capDo = Number(item.cap_do);
    if (!Number.isInteger(capDo) || capDo < 1 || capDo > 5) {
      throw new Error("Cap do phai la so nguyen tu 1 den 5");
    }
  }
};

export const danhgiaValidation = {
  validateCreateNhom,
  validateUpdateNhom,
  validateCreateTieuChi,
  validateUpdateTieuChi,
  validateCreateCauHinhHeSo,
  validateUpdateCauHinhHeSo,
  validateCreateCauHinhLuong,
  validateUpdateCauHinhLuong,
  validateCreateCvuDanhGia,
};

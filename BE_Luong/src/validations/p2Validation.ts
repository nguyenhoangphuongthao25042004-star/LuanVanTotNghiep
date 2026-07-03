const isEmpty = (value: any) =>
  value === undefined || value === null || value === "";

const validateId = (field: string, value: any, maxLength = 10) => {
  if (isEmpty(value)) throw new Error(`${field} không được để trống`);
  const text = String(value);
  if (text.length > maxLength) {
    throw new Error(`${field} không được vượt quá ${maxLength} ký tự`);
  }
  if (!/^[A-Z0-9_]+$/.test(text)) {
    throw new Error(`${field} chỉ được chứa chữ in hoa, số và dấu gạch dưới`);
  }
};

const validateMoney = (field: string, value: any, allowZero = true) => {
  const num = Number(value);
  if (Number.isNaN(num) || num < 0 || (!allowZero && num === 0)) {
    throw new Error(`${field} không hợp lệ`);
  }
};

const validateCccd = (field: string, value: any) => {
  if (!/^\d{12}$/.test(String(value || ""))) {
    throw new Error(`${field} phải gồm đúng 12 chữ số`);
  }
};

const parseDateOnly = (field: string, value: any) => {
  if (isEmpty(value)) throw new Error(`${field} khÃ´ng Ä‘Æ°á»£c Ä‘á»ƒ trá»‘ng`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value))) {
    throw new Error(`${field} pháº£i cÃ³ Ä‘á»‹nh dáº¡ng YYYY-MM-DD`);
  }
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) throw new Error(`${field} khÃ´ng há»£p lá»‡`);
  return date;
};

const validateKyDanhGia = (body: any, requireId = false) => {
  if (requireId) validateId("MÃ£ ká»³ Ä‘Ã¡nh giÃ¡", body.id, 20);
  if (isEmpty(body.ten_ky)) {
    throw new Error("TÃªn ká»³ Ä‘Ã¡nh giÃ¡ khÃ´ng Ä‘Æ°á»£c Ä‘á»ƒ trá»‘ng");
  }
  if (String(body.ten_ky).length > 150) {
    throw new Error("TÃªn ká»³ Ä‘Ã¡nh giÃ¡ khÃ´ng Ä‘Æ°á»£c vÆ°á»£t quÃ¡ 150 kÃ½ tá»±");
  }

  const ngayBatDau = parseDateOnly("NgÃ y báº¯t Ä‘áº§u", body.ngay_bat_dau);
  const ngayKetThuc = parseDateOnly("NgÃ y káº¿t thÃºc", body.ngay_ket_thuc);
  if (ngayKetThuc < ngayBatDau) {
    throw new Error("NgÃ y káº¿t thÃºc pháº£i lá»›n hÆ¡n hoáº·c báº±ng ngÃ y báº¯t Ä‘áº§u");
  }

  return { ngayBatDau, ngayKetThuc };
};

const validateNhomChucDanh = (body: any, requireId = false) => {
  if (requireId) validateId("Mã nhóm chức danh", body.id_nhom_chuc_danh);
  if (isEmpty(body.ten_nhom)) {
    throw new Error("Tên nhóm chức danh không được để trống");
  }
  if (String(body.ten_nhom).length > 100) {
    throw new Error("Tên nhóm chức danh không được vượt quá 100 ký tự");
  }
  if (body.chuc_vu !== undefined) {
    if (!Array.isArray(body.chuc_vu)) {
      throw new Error("Danh sách chức vụ phải là mảng");
    }
    for (const idChucVu of body.chuc_vu) {
      validateId("Mã chức vụ", idChucVu, 5);
    }
  }
};

const validateNhomDanhGiaP2 = (body: any, requireId = false) => {
  if (requireId) validateId("Mã nhóm đánh giá P2", body.id);
  if (isEmpty(body.ten_nhom)) {
    throw new Error("Tên nhóm đánh giá P2 không được để trống");
  }
  if (String(body.ten_nhom).length > 100) {
    throw new Error("Tên nhóm đánh giá P2 không được vượt quá 100 ký tự");
  }
  if (body.trong_so !== undefined && body.trong_so !== null) {
    const trongSo = Number(body.trong_so);
    if (Number.isNaN(trongSo) || trongSo < 0 || trongSo > 100) {
      throw new Error("Trọng số nhóm đánh giá P2 phải nằm trong khoảng 0 đến 100");
    }
  }
};

const validateDanhMucTieuChi = (body: any, requireId = false) => {
  if (requireId) validateId("Mã tiêu chí", body.id);
  if (body.id_nhom_danh_gia_p2 !== undefined && body.id_nhom_danh_gia_p2 !== null) {
    validateId("Mã nhóm đánh giá P2", body.id_nhom_danh_gia_p2);
  }
  if (isEmpty(body.ten_tieu_chi)) {
    throw new Error("Tên tiêu chí không được để trống");
  }
  if (String(body.ten_tieu_chi).length > 150) {
    throw new Error("Tên tiêu chí không được vượt quá 150 ký tự");
  }
};

const validateCauHinhTieuChi = (body: any) => {
  if (!Array.isArray(body.tieu_chi) || body.tieu_chi.length === 0) {
    throw new Error("Danh sách tiêu chí không được để trống");
  }

  let tongTrongSo = 0;
  const selected = new Set<string>();
  for (const item of body.tieu_chi) {
    validateId("Mã tiêu chí", item.id_tieu_chi);
    if (selected.has(item.id_tieu_chi)) {
      throw new Error("Một tiêu chí chỉ được cấu hình một lần cho chức vụ");
    }
    selected.add(item.id_tieu_chi);

    const trongSo = Number(item.trong_so);
    if (Number.isNaN(trongSo) || trongSo < 0 || trongSo > 100) {
      throw new Error("Trọng số phải nằm trong khoảng 0 đến 100");
    }
    tongTrongSo += trongSo;
  }

  if (Math.abs(tongTrongSo - 100) > 0.001) {
    throw new Error("Tổng trọng số tiêu chí của chức vụ phải bằng 100");
  }
};

const validateCreatePhieu = (body: any) => {
  validateCccd("CCCD nhân viên", body.cccd_nv);
  if (body.cccd_manager !== undefined) {
    validateCccd("CCCD quản lý", body.cccd_manager);
  }
  if (isEmpty(body.ky_danh_gia)) {
    throw new Error("Kỳ đánh giá không được để trống");
  }
  if (!Array.isArray(body.diem) || body.diem.length === 0) {
    throw new Error("Danh sách điểm đánh giá không được để trống");
  }

  const selected = new Set<string>();
  for (const item of body.diem) {
    validateId("Mã tiêu chí", item.id_tieu_chi);
    if (selected.has(item.id_tieu_chi)) {
      throw new Error("Một tiêu chí chỉ được chấm một lần");
    }
    selected.add(item.id_tieu_chi);

    const diemDat = Number(item.diem_dat);
    if (!Number.isInteger(diemDat) || diemDat < 0 || diemDat > 10) {
      throw new Error("Điểm đạt phải là số nguyên từ 0 đến 10");
    }
  }
};

const validateUpdateChucVuP2 = (body: any) => {
  if (body.id_nhom_chuc_danh !== undefined && body.id_nhom_chuc_danh !== null) {
    validateId("Mã nhóm chức danh", body.id_nhom_chuc_danh);
  }
  if (body.luong_p2_toi_da !== undefined) {
    validateMoney("Lương P2 tối đa", body.luong_p2_toi_da);
  }
};

const validateCreatePhieuFlexible = (body: any) => {
  validateCccd("CCCD nhan vien", body.cccd_nv);
  if (body.cccd_manager !== undefined) {
    validateCccd("CCCD quan ly", body.cccd_manager);
  }
  if (isEmpty(body.ky_danh_gia)) {
    throw new Error("Ky danh gia khong duoc de trong");
  }
  if (!Array.isArray(body.diem) || body.diem.length === 0) {
    throw new Error("Danh sach diem danh gia khong duoc de trong");
  }

  const diemToiDaMacDinh = Number(body.diem_toi_da ?? 10);
  if (
    !Number.isInteger(diemToiDaMacDinh) ||
    diemToiDaMacDinh <= 0 ||
    diemToiDaMacDinh > 1000
  ) {
    throw new Error("Diem toi da phai la so nguyen duong");
  }

  const selected = new Set<string>();
  for (const item of body.diem) {
    validateId("Ma tieu chi", item.id_tieu_chi);
    if (selected.has(item.id_tieu_chi)) {
      throw new Error("Mot tieu chi chi duoc cham mot lan");
    }
    selected.add(item.id_tieu_chi);

    const diemToiDa = Number(item.diem_toi_da ?? diemToiDaMacDinh);
    if (!Number.isInteger(diemToiDa) || diemToiDa <= 0 || diemToiDa > 1000) {
      throw new Error("Diem toi da cua tieu chi phai la so nguyen duong");
    }

    const diemDat = Number(item.diem_dat);
    if (!Number.isInteger(diemDat) || diemDat < 0 || diemDat > diemToiDa) {
      throw new Error("Diem dat phai nam trong khoang 0 den diem toi da");
    }
  }
};

export const p2Validation = {
  validateId,
  parseDateOnly,
  validateKyDanhGia,
  validateNhomChucDanh,
  validateNhomDanhGiaP2,
  validateDanhMucTieuChi,
  validateCauHinhTieuChi,
  validateCreatePhieu: validateCreatePhieuFlexible,
  validateUpdateChucVuP2,
};

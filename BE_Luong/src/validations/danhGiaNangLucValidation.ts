const isEmpty = (value: any) =>
  value === undefined || value === null || value === "";

const validateId = (field: string, value: any, maxLength = 20) => {
  if (isEmpty(value)) throw new Error(`${field} không được để trống`);
  const text = String(value);
  if (text.length > maxLength) {
    throw new Error(`${field} không được vượt quá ${maxLength} ký tự`);
  }
  if (!/^[A-Z0-9_]+$/.test(text)) {
    throw new Error(`${field} chỉ được chứa chữ in hoa, số và dấu gạch dưới`);
  }
};

const validateRefId = (field: string, value: any, maxLength = 20) => {
  if (isEmpty(value)) throw new Error(`${field} không được để trống`);
  if (String(value).length > maxLength) {
    throw new Error(`${field} không được vượt quá ${maxLength} ký tự`);
  }
};

const validateCccd = (field: string, value: any) => {
  if (!/^\d{12}$/.test(String(value || ""))) {
    throw new Error(`${field} phải gồm đúng 12 chữ số`);
  }
};

const parseDateOnly = (field: string, value: any) => {
  if (isEmpty(value)) throw new Error(`${field} không được để trống`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value))) {
    throw new Error(`${field} phải có định dạng YYYY-MM-DD`);
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) throw new Error(`${field} không hợp lệ`);
  return date;
};

const validateTieuChi = (body: any, requireId = false) => {
  if (requireId) validateId("Mã tiêu chí", body.id, 10);
  if (isEmpty(body.ten_tieu_chi)) {
    throw new Error("Tên tiêu chí không được để trống");
  }
  if (String(body.ten_tieu_chi).length > 150) {
    throw new Error("Tên tiêu chí không được vượt quá 150 ký tự");
  }
};

const validateKhungNangLuc = (body: any) => {
  validateRefId("Mã phòng ban", body.id_pb, 5);
  validateRefId("Mã chức vụ", body.id_chuc_vu, 5);
  if (!Array.isArray(body.tieu_chi) || body.tieu_chi.length === 0) {
    throw new Error("Danh sách tiêu chí của khung năng lực không được để trống");
  }

  let tongTrongSo = 0;
  const selected = new Set<string>();
  for (const item of body.tieu_chi) {
    validateId("Mã tiêu chí", item.id_tieu_chi, 10);
    if (selected.has(item.id_tieu_chi)) {
      throw new Error("Một tiêu chí chỉ được cấu hình một lần trong khung năng lực");
    }
    selected.add(item.id_tieu_chi);

    const trongSo = Number(item.trong_so);
    if (Number.isNaN(trongSo) || trongSo < 0 || trongSo > 100) {
      throw new Error("Trọng số phải nằm trong khoảng 0 đến 100");
    }
    tongTrongSo += trongSo;
  }

  if (Math.abs(tongTrongSo - 100) > 0.001) {
    throw new Error("Tổng trọng số tiêu chí của khung năng lực phải bằng 100");
  }
};

const validateKyDanhGia = (body: any) => {
  if (isEmpty(body.ma_ky)) throw new Error("Mã kỳ đánh giá không được để trống");
  if (String(body.ma_ky).length > 30) {
    throw new Error("Mã kỳ đánh giá không được vượt quá 30 ký tự");
  }
  if (isEmpty(body.ten_ky)) throw new Error("Tên kỳ đánh giá không được để trống");
  if (String(body.ten_ky).length > 150) {
    throw new Error("Tên kỳ đánh giá không được vượt quá 150 ký tự");
  }
  if (isEmpty(body.loai_ky)) throw new Error("Loại kỳ đánh giá không được để trống");

  const ngayBatDau = parseDateOnly("Ngày bắt đầu", body.ngay_bat_dau);
  const ngayKetThuc = parseDateOnly("Ngày kết thúc", body.ngay_ket_thuc);
  if (ngayKetThuc <= ngayBatDau) {
    throw new Error("Ngày kết thúc phải lớn hơn ngày bắt đầu");
  }

  if (body.id_phong_ban !== undefined) {
    if (!Array.isArray(body.id_phong_ban)) {
      throw new Error("Danh sách phòng ban phải là mảng");
    }
    for (const id of body.id_phong_ban) validateRefId("Mã phòng ban", id, 5);
  }

  if (body.id_chuc_vu !== undefined) {
    if (!Array.isArray(body.id_chuc_vu)) {
      throw new Error("Danh sách chức vụ phải là mảng");
    }
    for (const id of body.id_chuc_vu) validateRefId("Mã chức vụ", id, 5);
  }

  return { ngayBatDau, ngayKetThuc };
};

const validateSelfEvaluate = (body: any) => {
  if (!Array.isArray(body.scores) || body.scores.length === 0) {
    throw new Error("Danh sách điểm tự đánh giá không được để trống");
  }
  const selected = new Set<string>();
  for (const item of body.scores) {
    validateId("Mã tiêu chí", item.id_tieu_chi, 10);
    if (selected.has(item.id_tieu_chi)) {
      throw new Error("Một tiêu chí chỉ được chấm một lần");
    }
    selected.add(item.id_tieu_chi);
  }
};

const validateManagerEvaluate = (body: any) => {
  if (!Array.isArray(body.scores) || body.scores.length === 0) {
    throw new Error("Danh sách điểm quản lý đánh giá không được để trống");
  }
  const selected = new Set<string>();
  for (const item of body.scores) {
    validateId("Mã tiêu chí", item.id_tieu_chi, 10);
    if (selected.has(item.id_tieu_chi)) {
      throw new Error("Một tiêu chí chỉ được chấm một lần");
    }
    selected.add(item.id_tieu_chi);
  }
};

const validateFeedback = (body: any) => {
  validateId("Mã phiếu đánh giá", body.id_phieu, 20);
  if (isEmpty(body.ly_do)) throw new Error("Lý do phản hồi không được để trống");
  if (body.attachment !== undefined && body.attachment !== null) {
    if (String(body.attachment).length > 500) {
      throw new Error("Đường dẫn đính kèm không được vượt quá 500 ký tự");
    }
  }
};

const validateProcessFeedback = (body: any) => {
  if (!["ACCEPTED", "REJECTED"].includes(body.decision)) {
    throw new Error("Quyết định xử lý phản hồi phải là ACCEPTED hoặc REJECTED");
  }
  if (isEmpty(body.phan_hoi_xu_ly)) {
    throw new Error("Nội dung phản hồi xử lý không được để trống");
  }
};

export const danhGiaNangLucValidation = {
  validateId,
  validateCccd,
  parseDateOnly,
  validateTieuChi,
  validateKhungNangLuc,
  validateKyDanhGia,
  validateSelfEvaluate,
  validateManagerEvaluate,
  validateFeedback,
  validateProcessFeedback,
};

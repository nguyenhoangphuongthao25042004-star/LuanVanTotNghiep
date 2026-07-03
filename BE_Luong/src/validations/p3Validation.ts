const isEmpty = (value: any) =>
  value === undefined || value === null || value === "";

const validateId = (field: string, value: any, maxLength = 10) => {
  if (isEmpty(value)) throw new Error(`${field} khong duoc de trong`);
  const text = String(value);
  if (text.length > maxLength) {
    throw new Error(`${field} khong duoc vuot qua ${maxLength} ky tu`);
  }
  if (!/^[A-Z0-9_]+$/.test(text)) {
    throw new Error(`${field} chi duoc chua chu in hoa, so va dau gach duoi`);
  }
};

const validateCccd = (field: string, value: any) => {
  if (!/^\d{12}$/.test(String(value || ""))) {
    throw new Error(`${field} phai gom dung 12 chu so`);
  }
};

const validateNumber = (
  field: string,
  value: any,
  min = 0,
  max = Number.MAX_SAFE_INTEGER,
) => {
  const num = Number(value);
  if (Number.isNaN(num) || num < min || num > max) {
    throw new Error(`${field} khong hop le`);
  }
  return num;
};

const validateMonthYear = (body: any) => {
  const thang = validateNumber("Thang", body.thang, 1, 12);
  const nam = validateNumber("Nam", body.nam, 2000, 2200);
  if (!Number.isInteger(thang) || !Number.isInteger(nam)) {
    throw new Error("Thang va nam phai la so nguyen");
  }
  return { thang, nam };
};

const validateHeSo = (body: any, requireId = false) => {
  if (requireId) validateId("Ma he so", body.id);
  const diemTu = validateNumber("Diem tu", body.diem_tu, 0);
  const diemDen = validateNumber("Diem den", body.diem_den, 0);
  const heSo = validateNumber("He so", body.he_so, 0, 10);
  if (diemDen < diemTu) throw new Error("Diem den phai lon hon hoac bang diem tu");
  return { diemTu, diemDen, heSo };
};

const validateKpi = (body: any, requireId = false) => {
  if (requireId) validateId("Ma KPI", body.id);
  if (isEmpty(body.ten_kpi)) throw new Error("Ten KPI khong duoc de trong");
  if (String(body.ten_kpi).length > 150) {
    throw new Error("Ten KPI khong duoc vuot qua 150 ky tu");
  }
};

const validateKhung = (body: any, requireId = false) => {
  if (requireId) validateId("Ma khung KPI", body.id);
  validateId("Ma phong ban", body.id_pb, 5);
  const nam = validateNumber("Nam", body.nam, 2000, 2200);
  const quy = validateNumber("Quy", body.quy, 1, 4);
  if (!Number.isInteger(nam) || !Number.isInteger(quy)) {
    throw new Error("Nam va quy phai la so nguyen");
  }
  if (isEmpty(body.ten_khung)) throw new Error("Ten khung KPI khong duoc de trong");
  if (!Array.isArray(body.tieu_chi) || body.tieu_chi.length === 0) {
    throw new Error("Danh sach KPI khong duoc de trong");
  }

  let tongTrongSo = 0;
  const selected = new Set<string>();
  for (const item of body.tieu_chi) {
    validateId("Ma KPI", item.id_kpi);
    if (selected.has(item.id_kpi)) throw new Error("Mot KPI chi duoc cau hinh mot lan");
    selected.add(item.id_kpi);
    const trongSo = validateNumber("Trong so", item.trong_so, 0, 100);
    tongTrongSo += trongSo;
  }
  if (Math.abs(tongTrongSo - 100) > 0.001) {
    throw new Error("Tong trong so KPI phai bang 100");
  }
  return { nam, quy };
};

const validateGanKpi = (body: any) => {
  validateCccd("CCCD nhan vien", body.cccd_nv);
  if (body.cccd_truong_phong !== undefined) {
    validateCccd("CCCD truong phong", body.cccd_truong_phong);
  }
  const { thang, nam } = validateMonthYear(body);
  if (!Array.isArray(body.tieu_chi) || body.tieu_chi.length === 0) {
    throw new Error("Danh sach KPI gan cho nhan vien khong duoc de trong");
  }

  const selected = new Set<string>();
  for (const item of body.tieu_chi) {
    const uniqueKey = item.id_kpi ? String(item.id_kpi) : String(item.ten_kpi_snapshot || item.ten_kpi || "");
    if (!uniqueKey.trim()) throw new Error("Ten KPI khong duoc de trong");
    if (item.id_kpi !== undefined && item.id_kpi !== null && item.id_kpi !== "") {
      validateId("Ma KPI", item.id_kpi);
    }
    if (selected.has(uniqueKey)) {
      throw new Error("Mot KPI chi duoc gan mot lan");
    }
    selected.add(uniqueKey);
    validateNumber("Trong so", item.trong_so ?? item.trong_so_snapshot, 0.01, 100);
    validateNumber("Diem target", item.diem_target, 0.01);
  }
  return { thang, nam };
};

const validateGanKpiBatch = (body: any) => {
  if (body.cccd_truong_phong !== undefined) {
    validateCccd("CCCD truong phong", body.cccd_truong_phong);
  }
  const { thang, nam } = validateMonthYear(body);
  if (!Array.isArray(body.nhan_vien) || body.nhan_vien.length === 0) {
    throw new Error("Danh sach nhan vien gan KPI khong duoc de trong");
  }

  const selectedEmployees = new Set<string>();
  for (const employee of body.nhan_vien) {
    validateCccd("CCCD nhan vien", employee.cccd_nv);
    if (selectedEmployees.has(employee.cccd_nv)) {
      throw new Error("Mot nhan vien chi duoc gan KPI mot lan trong request");
    }
    selectedEmployees.add(employee.cccd_nv);
    validateGanKpi({
      cccd_nv: employee.cccd_nv,
      cccd_truong_phong: body.cccd_truong_phong,
      thang,
      nam,
      tieu_chi: employee.tieu_chi,
    });
  }
  return { thang, nam };
};

const validateGanKpiBatchAction = (body: any) => {
  if (Array.isArray(body.ids) && body.ids.length > 0) {
    body.ids.forEach((id: any) => validateId("Ma gan KPI", id));
    return;
  }
  if (
    body.cccd_truong_phong === undefined &&
    body.thang === undefined &&
    body.nam === undefined
  ) {
    throw new Error("Can truyen ids hoac bo loc bang KPI");
  }
  if (body.cccd_truong_phong !== undefined) {
    validateCccd("CCCD truong phong", body.cccd_truong_phong);
  }
  if (body.thang !== undefined || body.nam !== undefined) {
    validateMonthYear(body);
  }
};

const validateDanhGia = (body: any) => {
  if (!Array.isArray(body.tieu_chi) || body.tieu_chi.length === 0) {
    throw new Error("Danh sach diem KPI khong duoc de trong");
  }
  const selected = new Set<string>();
  for (const item of body.tieu_chi) {
    validateId("Ma chi tiet KPI nhan vien", item.id, 12);
    if (selected.has(item.id)) throw new Error("Mot KPI chi duoc cham mot lan");
    selected.add(item.id);
    validateNumber("Diem dat", item.diem_dat, 0);
  }
};

const validatePhanHoiGiamDoc = (body: any) => {
  if (isEmpty(body.phan_hoi_giam_doc)) {
    throw new Error("Phan hoi giam doc khong duoc de trong");
  }
  if (String(body.phan_hoi_giam_doc).length > 2000) {
    throw new Error("Phan hoi giam doc khong duoc vuot qua 2000 ky tu");
  }
};

const validateLuongP3 = (body: any) => {
  validateNumber("Luong P3 toi da", body.luong_p3_toi_da, 0);
};

export const p3Validation = {
  validateId,
  validateCccd,
  validateHeSo,
  validateKpi,
  validateKhung,
  validateGanKpi,
  validateGanKpiBatch,
  validateGanKpiBatchAction,
  validateDanhGia,
  validatePhanHoiGiamDoc,
  validateLuongP3,
};

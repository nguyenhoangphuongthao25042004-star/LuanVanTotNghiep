const toNumber = (value: any, name: string, min = 0) => {
  const parsed = Number(value);
  if (Number.isNaN(parsed) || parsed < min) throw new Error(`${name} khong hop le`);
  return parsed;
};

const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

const currentVietnamDay = () => {
  const day = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
  }).format(new Date());
  return Number(day);
};

const validateTime = (value: any, name: string) => {
  if (!timePattern.test(String(value || ""))) throw new Error(`${name} khong hop le`);
};

const validateMonthYear = (body: any) => {
  const thang = toNumber(body.thang, "Thang", 1);
  const nam = toNumber(body.nam, "Nam", 2000);
  if (thang > 12) throw new Error("Thang khong hop le");
  return { thang, nam };
};

const validateCreateBang = (body: any) => {
  const { thang, nam } = validateMonthYear(body);
  const soNgayCongChuan = toNumber(body.so_ngay_cong_chuan ?? body.standard_working_days ?? 22, "So ngay cong chuan", 1);
  const ngayChotCong = toNumber(
    body.ngay_chot_cong ?? body.closing_date ?? currentVietnamDay(),
    "Ngay chot cong",
    1,
  );
  if (ngayChotCong > 31) throw new Error("Ngay chot cong phai tu 1 den 31");
  if (body.chi_tiet !== undefined && !Array.isArray(body.chi_tiet)) {
    throw new Error("Danh sach chi tiet cham cong phai la mang");
  }
  return { thang, nam, soNgayCongChuan, ngayChotCong };
};

const validatePhanAnh = (body: any) => {
  if (!body.noi_dung || !String(body.noi_dung).trim()) {
    throw new Error("Noi dung phan anh khong duoc de trong");
  }
};

const validateXuLyPhanAnh = (body: any) => {
  if (!["RESOLVED", "REJECTED"].includes(body.trang_thai)) {
    throw new Error("Trang thai xu ly phan anh khong hop le");
  }
  if (!body.phan_hoi_truong_phong || !String(body.phan_hoi_truong_phong).trim()) {
    throw new Error("Phan hoi cua truong phong khong duoc de trong");
  }
};

const validateNgoaiLe = (body: any) => {
  if (!body.ngay) throw new Error("Ngay ngoai le khong duoc de trong");
  if (!body.loai_loi && !body.loai) throw new Error("Loai loi bo sung cong khong duoc de trong");
  if (!["THIEU_CHECK_IN", "THIEU_CHECK_OUT", "SAI_GIO", "SAI_SO_CONG", "SAI_OT", "CONG_TAC_NGOAI", "LOI_THIET_BI", "DIEU_CHINH_CONG"].includes(body.loai_loi || body.loai)) {
    throw new Error("Loai loi bo sung cong khong hop le");
  }
  if (!body.ly_do && (!body.noi_dung || !String(body.noi_dung).trim())) {
    throw new Error("Ly do bo sung cong khong duoc de trong");
  }
  const loai = body.loai_loi || body.loai;
  const requireTime = (field: string, label: string) => {
    if (!body[field]) throw new Error(`${label} khong duoc de trong`);
    validateTime(body[field], label);
  };
  if (["THIEU_CHECK_IN", "SAI_GIO", "CONG_TAC_NGOAI", "LOI_THIET_BI"].includes(loai)) {
    requireTime("gio_vao_de_xuat", "Gio vao de xuat");
  }
  if (["THIEU_CHECK_OUT", "SAI_GIO", "CONG_TAC_NGOAI", "LOI_THIET_BI"].includes(loai)) {
    requireTime("gio_ra_de_xuat", "Gio ra de xuat");
  }
  if (body.gio_vao_de_xuat && body.gio_ra_de_xuat && body.gio_vao_de_xuat >= body.gio_ra_de_xuat) {
    throw new Error("Gio ra de xuat phai lon hon gio vao de xuat");
  }
  if (["SAI_SO_CONG", "CONG_TAC_NGOAI"].includes(loai) && body.gia_tri_ngay_cong_de_xuat === undefined) {
    throw new Error("So cong de xuat khong duoc de trong");
  }
  if (loai === "SAI_OT" && body.so_gio_ot_de_xuat === undefined) {
    throw new Error("So gio OT de xuat khong duoc de trong");
  }
  if (loai === "DIEU_CHINH_CONG" && !body.gio_vao_de_xuat && !body.gio_ra_de_xuat && body.gia_tri_ngay_cong_de_xuat === undefined) {
    throw new Error("Can nhap gio vao, gio ra hoac so cong de xuat");
  }
};

const validateXuLyNgoaiLe = (body: any) => {
  if (!["RESOLVED", "REJECTED"].includes(body.trang_thai)) {
    throw new Error("Trang thai xu ly ngoai le khong hop le");
  }
  if (body.trang_thai === "RESOLVED" && !body.phan_hoi && !body.phan_hoi_hr) {
    throw new Error("Can nhap phan hoi khi duyet ngoai le");
  }
};

const validateLog = (body: any) => {
  if (!["CHECK_IN", "CHECK_OUT", "FACE_SCAN"].includes(body.loai_log)) throw new Error("LOAI_LOG_INVALID");
  const nguon = body.nguon_cham_cong || body.nguon || "MOBILE_APP";
  if (!["FACE_ID", "FACE_AI", "QR_CODE", "MOBILE_APP", "MANUAL_ADJUSTMENT", "WEB", "MAY_CHAM_CONG"].includes(nguon)) {
    throw new Error("Nguon cham cong khong hop le");
  }
};

const validateDonOt = (body: any) => {
  if (!body.ngay) throw new Error("Ngay OT khong duoc de trong");
  const ngayOt = new Date(`${String(body.ngay).slice(0, 10)}T00:00:00+07:00`);
  const homNay = new Date(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Ho_Chi_Minh",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date()) + "T00:00:00+07:00",
  );
  if (Number.isNaN(ngayOt.getTime()) || ngayOt <= homNay) {
    throw new Error("Don OT phai dang ky truoc ngay OT");
  }
  if (!body.gio_bat_dau || !body.gio_ket_thuc) throw new Error("Gio bat dau va gio ket thuc OT khong duoc de trong");
  validateTime(body.gio_bat_dau, "Gio bat dau OT");
  validateTime(body.gio_ket_thuc, "Gio ket thuc OT");
  if (body.gio_bat_dau >= body.gio_ket_thuc) throw new Error("Gio ket thuc OT phai lon hon gio bat dau");
};

const validateCaLamViec = (body: any, partial = false) => {
  const requiredFields = ["ma_ca", "ten_ca", "gio_bat_dau", "gio_ket_thuc"];
  if (!partial) {
    for (const field of requiredFields) {
      if (!body[field]) throw new Error(`${field} khong duoc de trong`);
    }
  }

  const timeFields = [
    "gio_bat_dau",
    "gio_ket_thuc",
    "gio_bat_dau_nghi_trua",
    "gio_ket_thuc_nghi_trua",
    "gio_bat_dau_nua_sang",
    "gio_ket_thuc_nua_sang",
    "gio_bat_dau_nua_chieu",
    "gio_ket_thuc_nua_chieu",
  ];
  for (const field of timeFields) {
    if (body[field] !== undefined) validateTime(body[field], field);
  }

  const numberFields = ["so_gio_nghi_trua", "so_gio_chuan", "nguong_tinh_mot_cong", "nguong_tinh_nua_cong"];
  for (const field of numberFields) {
    if (body[field] !== undefined) toNumber(body[field], field);
  }
  if (body.so_phut_cho_phep_di_muon !== undefined) toNumber(body.so_phut_cho_phep_di_muon, "So phut cho phep di muon");
  if (body.so_phut_cho_phep_ve_som !== undefined) toNumber(body.so_phut_cho_phep_ve_som, "So phut cho phep ve som");
  if (body.nguong_tinh_mot_cong !== undefined && body.nguong_tinh_nua_cong !== undefined && Number(body.nguong_tinh_nua_cong) > Number(body.nguong_tinh_mot_cong)) {
    throw new Error("Nguong tinh nua cong khong duoc lon hon nguong mot cong");
  }
};

const validateDieuChinhNgayCong = (body: any) => {
  if (!body.ly_do || !String(body.ly_do).trim()) {
    throw new Error("Ly do dieu chinh cong khong duoc de trong");
  }
  if (body.gia_tri_ngay_cong !== undefined) toNumber(body.gia_tri_ngay_cong, "Gia tri ngay cong");
  if (body.so_gio_thuc_te !== undefined) toNumber(body.so_gio_thuc_te, "So gio thuc te");
  if (body.so_gio_ot_thuc_te !== undefined) toNumber(body.so_gio_ot_thuc_te, "So gio OT thuc te");
  if (body.so_phut_di_muon !== undefined) toNumber(body.so_phut_di_muon, "So phut di muon");
  if (body.so_phut_ve_som !== undefined) toNumber(body.so_phut_ve_som, "So phut ve som");
};

const validateDieuChinhNgayCongBatch = (body: any) => {
  if (!Array.isArray(body.items) || body.items.length === 0) {
    throw new Error("Danh sach dieu chinh cong khong duoc de trong");
  }
  for (const item of body.items) {
    if (!item.id_ngay_cong) throw new Error("id_ngay_cong khong duoc de trong trong danh sach dieu chinh");
    validateDieuChinhNgayCong(item);
  }
};

const validateManualLog = (body: any) => {
  if (!body.cccd_nv || !String(body.cccd_nv).trim()) {
    throw new Error("Ma nhan vien khong duoc de trong");
  }
  validateLog(body);
  if (!body.ngay_log) throw new Error("Ngay log khong duoc de trong");
  if (!body.gio_log) throw new Error("Gio log khong duoc de trong");
  validateTime(body.gio_log, "Gio log");
};

const validateImportLogs = (body: any) => {
  if (!Array.isArray(body.items) || body.items.length === 0) {
    throw new Error("Danh sach log cham cong import khong duoc de trong");
  }
  for (const item of body.items) validateManualLog(item);
};

export const chamcongValidation = {
  validateMonthYear,
  validateCreateBang,
  validatePhanAnh,
  validateXuLyPhanAnh,
  validateNgoaiLe,
  validateXuLyNgoaiLe,
  validateLog,
  validateDonOt,
  validateCaLamViec,
  validateDieuChinhNgayCong,
  validateDieuChinhNgayCongBatch,
  validateManualLog,
  validateImportLogs,
};

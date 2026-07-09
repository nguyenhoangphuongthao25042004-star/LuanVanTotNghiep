import { bangluongMapper } from "../mapper/bangluongMapper";
import { bangluongRepository } from "../repositories/bangluongRepository";
import { bangluongValidation } from "../validations/bangluongValidation";
import { auditTrailService } from "./auditTrailService";
import { quyetdinhnhansuService } from "./quyetdinhnhansuService";
import { getLuongP1Snapshot } from "../utils/p1Snapshot";

const toNumber = (value: any) => (value === null || value === undefined ? 0 : Number(value));
const idKyLuong = (thang: number, nam: number) => `KL${nam}${String(thang).padStart(2, "0")}`;
const idKyCong = (thang: number, nam: number) => `${nam}-${String(thang).padStart(2, "0")}`;
const idPhieuLuong = (id_ky_luong: string, cccd: string) => `PL${id_ky_luong}${cccd.slice(-8)}`.slice(0, 18);
const idPhienBan = () => `PB${Date.now()}${Math.random().toString(36).slice(2, 6).toUpperCase()}`.slice(0, 24);

/** Trich cac truong dung de so sanh phien ban (P1/P2/P3/Cham cong/Phu cap/Khau tru/Bao hiem/Thue/Luong thuc linh). */
const buildPayrollSnapshot = (item: any) => ({
  p1: toNumber(item.p1),
  p2: toNumber(item.p2),
  p3: toNumber(item.p3),
  so_ngay_cong_chuan: toNumber(item.so_ngay_cong_chuan),
  so_ngay_cong_thuc_te: toNumber(item.so_ngay_cong_thuc_te),
  so_gio_ot_thuc_te: toNumber(item.so_gio_ot_thuc_te),
  tong_phu_cap: toNumber(item.tong_phu_cap),
  tong_khau_tru: toNumber(item.tong_khau_tru),
  tien_bao_hiem: toNumber(item.tien_bao_hiem),
  thue_tncn: toNumber(item.thue_tncn),
  luong_thuc_linh: toNumber(item.luong_thuc_linh),
});

const diffField = (oldVal: number, newVal: number) => ({
  gia_tri_cu: oldVal,
  gia_tri_moi: newVal,
  chenh_lech: Number((newVal - oldVal).toFixed(2)),
  thay_doi: oldVal !== newVal,
});

/** Payroll Difference Preview: so sanh P1/P2/P3/Cham cong/Phu cap/Khau tru/Bao hiem/Thue/Luong thuc linh, chi highlight truong thay doi. */
const diffPayrollSnapshots = (oldSnap: any, newSnap: any) => {
  const attendance = {
    so_ngay_cong_chuan: diffField(oldSnap.so_ngay_cong_chuan, newSnap.so_ngay_cong_chuan),
    so_ngay_cong_thuc_te: diffField(oldSnap.so_ngay_cong_thuc_te, newSnap.so_ngay_cong_thuc_te),
    so_gio_ot_thuc_te: diffField(oldSnap.so_gio_ot_thuc_te, newSnap.so_gio_ot_thuc_te),
  };
  const fields = {
    p1: diffField(oldSnap.p1, newSnap.p1),
    p2: diffField(oldSnap.p2, newSnap.p2),
    p3: diffField(oldSnap.p3, newSnap.p3),
    attendance: { ...attendance, thay_doi: Object.values(attendance).some((f) => f.thay_doi) },
    allowance: diffField(oldSnap.tong_phu_cap, newSnap.tong_phu_cap),
    deduction: diffField(oldSnap.tong_khau_tru, newSnap.tong_khau_tru),
    insurance: diffField(oldSnap.tien_bao_hiem, newSnap.tien_bao_hiem),
    tax: diffField(oldSnap.thue_tncn, newSnap.thue_tncn),
    net_salary: diffField(oldSnap.luong_thuc_linh, newSnap.luong_thuc_linh),
  };
  const cacTruongThayDoi = Object.entries(fields)
    .filter(([, value]: [string, any]) => value.thay_doi)
    .map(([key]) => key);
  return { ...fields, cac_truong_thay_doi: cacTruongThayDoi, co_thay_doi: cacTruongThayDoi.length > 0 };
};
const nextMonth = (thang: number, nam: number) =>
  thang === 12 ? { thang: 1, nam: nam + 1 } : { thang: thang + 1, nam };
const dauThang = (thang: number, nam: number) => new Date(nam, thang - 1, 1);
const cuoiThangExclusive = (thang: number, nam: number) => new Date(nam, thang, 1);
const getNhanSu = (employee: any) => employee?.quyet_dinh_nhan_su?.[0];

const getP1 = (employee: any, payrollDate: Date) => {
  const ns = getNhanSu(employee);
  const idChucVu = ns?.chuc_vu?.id_chuc_vu || ns?.id_chuc_vu_moi;
  return getLuongP1Snapshot(employee, payrollDate, idChucVu);
};

// Business: pipeline chi con 6 trang thai — Draft -> Generated -> Sent -> Employee
// Reviewing -> Adjusted -> Locked. HR tu sinh/gui/khoa, khong con vong duyet cap tren.
const assertEditable = (kyLuong: any) => {
  if (!kyLuong) throw new Error("KY_LUONG_NOT_FOUND");
  if (kyLuong.trang_thai === "LOCKED") {
    throw new Error("KY_LUONG_LOCKED");
  }
  return kyLuong;
};

const assertAttendanceClosed = async (thang: number, nam: number) => {
  const kyCong = await bangluongRepository.getKyCongByMonth(thang, nam);
  if (!kyCong) throw new Error("CHUA_CO_KY_CONG_THANG");
  if (kyCong.trang_thai !== "CLOSED") throw new Error("KY_CONG_CHUA_CHOT");
  const bangCong = await bangluongRepository.getBangCongThang(idKyCong(thang, nam));
  if (!bangCong.length) throw new Error("CHUA_CO_BANG_CONG_THANG");
  if (bangCong.some((item: any) => item.trang_thai !== "LOCKED")) {
    throw new Error("BANG_CONG_THANG_CHUA_KHOA");
  }
  return bangCong;
};

const assertOtherInputsLocked = async (thang: number, nam: number) => {
  const [tongHopThuNhap, p3Rows] = await Promise.all([
    bangluongRepository.getLockedTongHopThuNhap(thang, nam),
    bangluongRepository.getP3(thang, nam),
  ]);
  if (!tongHopThuNhap) throw new Error("CHUA_CO_TONG_HOP_THU_NHAP");
  if (tongHopThuNhap.trang_thai !== "LOCKED") throw new Error("TONG_HOP_THU_NHAP_CHUA_KHOA");
  if (!p3Rows.length) throw new Error("CHUA_CO_BANG_KPI_THANG");
  return { tongHopThuNhap, p3Rows };
};

const appliesAllowance = (pc: any, employee: any, employeeRegimes: any[]) => {
  const ns = getNhanSu(employee);
  if (pc.pham_vi_ap_dung === "TOAN_CONG_TY") return true;
  if (pc.pham_vi_ap_dung === "PHONG_BAN") return pc.id_pban === ns?.id_pban_moi;
  if (pc.pham_vi_ap_dung === "CHUC_VU") return pc.id_chuc_vu === ns?.id_chuc_vu_moi;
  if (pc.pham_vi_ap_dung === "DOI_TUONG") {
    const targetId = pc.doi_tuong_phu_cap?.id_doi_tuong_nghi;
    return Boolean(targetId && employeeRegimes.some((item: any) => item.id_doi_tuong_nghi === targetId));
  }
  return false;
};

const allowanceFactor = (pc: any, employeeRegimes: any[], monthStart: Date, monthEnd: Date) => {
  if (pc.pham_vi_ap_dung !== "DOI_TUONG") return 1;
  const targetId = pc.doi_tuong_phu_cap?.id_doi_tuong_nghi;
  const regimes = employeeRegimes.filter((item: any) => item.id_doi_tuong_nghi === targetId);
  if (!regimes.length) return 0;
  const daysInMonth = monthEnd.getDate();
  const coveredDays = new Set<number>();
  for (const regime of regimes) {
    const from = new Date(Math.max(new Date(regime.ngay_bat_dau).getTime(), monthStart.getTime()));
    const to = new Date(Math.min(regime.ngay_ket_thuc ? new Date(regime.ngay_ket_thuc).getTime() : monthEnd.getTime(), monthEnd.getTime()));
    for (let day = from.getDate(); day <= to.getDate(); day += 1) coveredDays.add(day);
  }
  return Math.min(1, coveredDays.size / daysInMonth);
};

const calcTax = (income: number, brackets: any[]) => {
  let tax = 0;
  for (const bracket of brackets) {
    const from = toNumber(bracket.thu_nhap_tu);
    const to = toNumber(bracket.thu_nhap_den);
    const rate = toNumber(bracket.phan_tram_thue) / 100;
    if (income <= from) continue;
    const taxable = Math.max(0, Math.min(income, to) - from);
    tax += taxable * rate;
  }
  return Math.round(tax);
};

const mergeDeductionDetails = (details: any[]) => {
  const map = new Map<string, any>();
  for (const item of details) {
    const key = String(item.id_khau_tru || item.ten_khau_tru || "khau_tru");
    const exists = map.get(key);
    if (exists) {
      exists.so_tien += toNumber(item.so_tien);
      exists.nguon_du_lieu = Array.from(
        new Set([...(String(exists.nguon_du_lieu || "").split(",").filter(Boolean)), item.nguon_du_lieu].filter(Boolean)),
      ).join(",");
      continue;
    }
    map.set(key, {
      id_khau_tru: item.id_khau_tru || null,
      ten_khau_tru: item.ten_khau_tru || "Khau tru khac",
      ten_khoan: item.ten_khau_tru || "Khau tru khac",
      so_tien: Math.round(toNumber(item.so_tien)),
      bat_buoc: Boolean(item.bat_buoc),
      nguon_du_lieu: item.nguon_du_lieu || null,
    });
  }
  return Array.from(map.values());
};

const toLatestByEmployee = (rows: any[]) => {
  const map = new Map<string, any>();
  for (const row of rows) {
    if (!map.has(row.cccd_nv)) map.set(row.cccd_nv, row);
  }
  return map;
};

const createKyLuong = async (body: any, user: any = {}) => {
  const { thang, nam } = bangluongValidation.validateCreateKyLuong(body);
  const exists = await bangluongRepository.getKyLuongByMonth(thang, nam);
  if (exists) throw new Error("DUPLICATE_KY_LUONG");
  const [unfinished, latest] = await Promise.all([
    bangluongRepository.getUnfinishedKyLuong(),
    bangluongRepository.getLatestKyLuong(),
  ]);
  if (unfinished) throw new Error("CON_KY_LUONG_CHUA_HOAN_TAT");
  if (latest) {
    const expected = nextMonth(Number(latest.thang), Number(latest.nam));
    if (thang !== expected.thang || nam !== expected.nam) {
      throw new Error("KY_LUONG_PHAI_LA_THANG_KE_TIEP");
    }
  }
  await assertAttendanceClosed(thang, nam);
  await assertOtherInputsLocked(thang, nam);
  const data = await bangluongRepository.createKyLuong({
    id_ky_luong: body.id_ky_luong || idKyLuong(thang, nam),
    thang,
    nam,
    ten_ky_luong: body.ten_ky_luong || `Bang luong thang ${thang}/${nam}`,
    ngay_khoa_luong: body.ngay_khoa_luong ? new Date(body.ngay_khoa_luong) : new Date(nam, thang - 1, 30),
    han_dieu_chinh: body.han_dieu_chinh ? new Date(body.han_dieu_chinh) : null,
    trang_thai: "DRAFT",
    cccd_hr_tao: user.cccd,
  });
  await auditTrailService.write({ user, hanh_dong: "CREATE", doi_tuong: "ky_luong", id_doi_tuong: data.id_ky_luong, du_lieu_moi: data });
  return bangluongMapper.toKyLuongResponse(data);
};

const getKyLuong = async (filters: any = {}) =>
  (await bangluongRepository.getKyLuong(filters)).map(bangluongMapper.toKyLuongResponse);

/** Payroll Period chi duoc sua khi con DRAFT/GENERATED (chua trinh duyet). */
const updateKyLuong = async (id: string, body: any, user: any = {}) => {
  bangluongValidation.validateUpdateKyLuong(body);
  const kyLuong = assertEditable(await bangluongRepository.getKyLuongById(id));
  const data: any = {};
  if (body.ten_ky_luong !== undefined) data.ten_ky_luong = String(body.ten_ky_luong).trim();
  if (body.ngay_khoa_luong !== undefined) data.ngay_khoa_luong = new Date(body.ngay_khoa_luong);
  if (body.han_dieu_chinh !== undefined) data.han_dieu_chinh = body.han_dieu_chinh ? new Date(body.han_dieu_chinh) : null;
  if (Object.keys(data).length === 0) throw new Error("NO_UPDATE_DATA");
  const result = await bangluongRepository.updateKyLuong(id, data);
  await auditTrailService.write({ user, hanh_dong: "UPDATE", doi_tuong: "ky_luong", id_doi_tuong: id, du_lieu_cu: kyLuong, du_lieu_moi: result });
  return bangluongMapper.toKyLuongResponse(result);
};

const getKyLuongDetail = async (id: string, filters: any = {}) => {
  const kyLuong = await bangluongRepository.getKyLuongById(id);
  if (!kyLuong) throw new Error("KY_LUONG_NOT_FOUND");
  const phieuLuong = await bangluongRepository.getPhieuLuong({ id_ky_luong: id, ...filters });
  return {
    ...bangluongMapper.toKyLuongResponse(kyLuong),
    phieu_luong: phieuLuong.map(bangluongMapper.toPhieuLuongResponse),
  };
};

const generatePayroll = async (id: string, body: any = {}, user: any = {}) => {
  const kyLuong = assertEditable(await bangluongRepository.getKyLuongById(id));
  if (!["DRAFT", "GENERATED"].includes(kyLuong.trang_thai)) {
    throw new Error("KY_LUONG_KHONG_DUOC_SINH_LAI");
  }
  const bangCong = await assertAttendanceClosed(kyLuong.thang, kyLuong.nam);
  const { tongHopThuNhap, p3Rows } = await assertOtherInputsLocked(kyLuong.thang, kyLuong.nam);
  await quyetdinhnhansuService.applyDueDecisions(dauThang(kyLuong.thang, kyLuong.nam));
  const id_pb = body.id_pb ? String(body.id_pb) : undefined;
  const [employees, p2Rows, phuCaps, specialRegimes, khauTruKhac, khauTruNhanVien, baoHiem, giamTru, bacThue, cauHinhOt] =
    await Promise.all([
      bangluongRepository.getNhanVienDangLam(id_pb),
      bangluongRepository.getP2(kyLuong.thang, kyLuong.nam),
      bangluongRepository.getPhuCaps(),
      bangluongRepository.getSpecialRegimes(dauThang(kyLuong.thang, kyLuong.nam), new Date(kyLuong.nam, kyLuong.thang, 0)),
      bangluongRepository.getKhauTruKhac(),
      bangluongRepository.getKhauTruNhanVien(kyLuong.thang, kyLuong.nam),
      bangluongRepository.getBaoHiem(),
      bangluongRepository.getGiamTruGiaCanh(dauThang(kyLuong.thang, kyLuong.nam)),
      bangluongRepository.getBacThue(dauThang(kyLuong.thang, kyLuong.nam)),
      bangluongRepository.getCauHinhOt(dauThang(kyLuong.thang, kyLuong.nam)),
    ]);

  if (!giamTru) throw new Error("CHUA_CAU_HINH_GIAM_TRU_GIA_CANH");
  if (!bacThue.length) throw new Error("CHUA_CAU_HINH_BAC_THUE");
  const p2ByEmployee = toLatestByEmployee(p2Rows);
  const p3ByEmployee = toLatestByEmployee(p3Rows);
  const bangCongByEmployee = new Map(bangCong.map((row: any) => [row.cccd_nv, row]));
  const khauTruByEmployee = new Map<string, any[]>();
  for (const row of khauTruNhanVien) {
    khauTruByEmployee.set(row.cccd_nv, [...(khauTruByEmployee.get(row.cccd_nv) || []), row]);
  }
  // Business: OT chi con 3 loai (ngay thuong/cuoi tuan/ngay le) + he so ban dem cong them.
  const otConfigByLoai = new Map(cauHinhOt.map((item: any) => [item.loai_ot, item]));
  const otRateFor = (loai: string) => toNumber((otConfigByLoai.get(loai) as any)?.he_so ?? 1);
  const otTaxableFor = (loai: string) => Boolean((otConfigByLoai.get(loai) as any)?.co_tinh_thue ?? true);
  const otNightExtraRate = toNumber((otConfigByLoai.get("BAN_DEM") as any)?.he_so ?? 1) - 1;
  const otNightTaxable = Boolean((otConfigByLoai.get("BAN_DEM") as any)?.co_tinh_thue ?? true);
  const payrollDate = cuoiThangExclusive(kyLuong.thang, kyLuong.nam);
  const tongHopRows = tongHopThuNhap.chi_tiet || [];
  const retroAdjustments = new Map(
    (body.dieu_chinh_ky_truoc || []).map((item: any) => [
      String(item.cccd_nv),
      {
        tang: toNumber(item.tang ?? item.dieu_chinh_ky_truoc_tang),
        giam: toNumber(item.giam ?? item.dieu_chinh_ky_truoc_giam),
        ly_do: item.ly_do || item.ly_do_dieu_chinh_ky_truoc || null,
      },
    ]),
  );

  const rows = [];
  for (const employee of employees) {
    const ns = getNhanSu(employee);
    const attendance: any = bangCongByEmployee.get(employee.cccd);
    if (!attendance) continue;
    const p1 = getP1(employee, payrollDate);
    const p2 = toNumber((p2ByEmployee.get(employee.cccd) as any)?.luong_p2_thuc_nhan);
    const p3 = toNumber((p3ByEmployee.get(employee.cccd) as any)?.luong_p3_thuc_nhan);
    const standardDays = toNumber(attendance.so_ngay_cong_chuan);
    const actualDays = toNumber(attendance.so_ngay_cong_thuc_te);
    const paidLeaveDays = toNumber(attendance.so_ngay_nghi_huong_luong);
    const payableDays = Math.min(standardDays, actualDays + paidLeaveDays);
    const otHours = toNumber(attendance.so_gio_ot_thuc_te);
    const otHoursNgayThuong = toNumber(attendance.so_gio_ot_ngay_thuong);
    const otHoursCuoiTuan = toNumber(attendance.so_gio_ot_cuoi_tuan);
    const otHoursNgayLe = toNumber(attendance.so_gio_ot_ngay_le);
    const otHoursBanDem = toNumber(attendance.so_gio_ot_ban_dem);
    const luongThoiGian = standardDays > 0 ? ((p1 + p2 + p3) / standardDays) * payableDays : 0;

    const employeeRegimes = specialRegimes.filter((item: any) => item.cccd_nv === employee.cccd);
    const monthStart = dauThang(kyLuong.thang, kyLuong.nam);
    const monthEnd = new Date(kyLuong.nam, kyLuong.thang, 0);
    const appliedAllowances = phuCaps.filter((pc: any) => appliesAllowance(pc, employee, employeeRegimes)).map((pc: any) => {
      const factor = allowanceFactor(pc, employeeRegimes, monthStart, monthEnd);
      const baseValue = pc.kieu_tinh === "PHAN_TRAM" ? (luongThoiGian * toNumber(pc.gia_tri)) / 100 : toNumber(pc.gia_tri);
      const value = baseValue * factor;
      return {
        id_pc: pc.id_pc,
        ten_pc: pc.ten_pc,
        so_tien: Math.round(value),
        co_tinh_thue: Boolean(pc.co_tinh_thue),
        co_tinh_bhxh: Boolean(pc.co_tinh_bhxh),
        pham_vi_ap_dung: pc.pham_vi_ap_dung,
        id_doi_tuong_nghi: pc.doi_tuong_phu_cap?.id_doi_tuong_nghi || null,
        ty_le_huong: Number(factor.toFixed(4)),
      };
    });
    const summaryAllowances = tongHopRows
      .filter((item: any) => item.cccd_nv === employee.cccd && item.nhom_du_lieu === "PHU_CAP")
      .map((item: any) => ({
        id_pc: item.id_nguon,
        ten_pc: item.ten_khoan,
        so_tien: Math.round(toNumber(item.so_tien)),
        co_tinh_thue: Boolean(item.co_tinh_thue),
        co_tinh_bhxh: Boolean(item.co_tinh_bhxh),
        pham_vi_ap_dung: "TONG_HOP_THU_NHAP",
        id_doi_tuong_nghi: null,
        ty_le_huong: 1,
      }));
    appliedAllowances.push(...summaryAllowances);
    const tongPhuCap = appliedAllowances.reduce((sum, item) => sum + item.so_tien, 0);
    const phuCapChiuThue = appliedAllowances.filter((item) => item.co_tinh_thue).reduce((sum, item) => sum + item.so_tien, 0);
    const phuCapKhongChiuThue = tongPhuCap - phuCapChiuThue;
    const phuCapTinhBhxh = appliedAllowances.filter((item) => item.co_tinh_bhxh).reduce((sum, item) => sum + item.so_tien, 0);
    const phuCapKhongTinhBhxh = tongPhuCap - phuCapTinhBhxh;

    const employeeThuongPhat = tongHopRows.filter((item: any) => item.cccd_nv === employee.cccd && ["THUONG", "PHAT"].includes(item.nhom_du_lieu));
    const tongThuong = employeeThuongPhat.filter((item: any) => item.nhom_du_lieu === "THUONG").reduce((sum: number, item: any) => sum + toNumber(item.so_tien), 0);
    const tongTienPhat = employeeThuongPhat.filter((item: any) => item.nhom_du_lieu === "PHAT").reduce((sum: number, item: any) => sum + toNumber(item.so_tien), 0);
    const hourlyRate = standardDays > 0 ? (p1 + p2 + p3) / standardDays / 8 : 0;
    // Tien OT theo tung loai (ngay thuong/cuoi tuan/ngay le) + phan cong them cho gio OT
    // giao voi khung ban dem (stacking, khong thay the he so loai ngay).
    const tienOtNgayThuong = hourlyRate * otHoursNgayThuong * otRateFor("NGAY_THUONG");
    const tienOtCuoiTuan = hourlyRate * otHoursCuoiTuan * otRateFor("NGAY_NGHI");
    const tienOtNgayLe = hourlyRate * otHoursNgayLe * otRateFor("NGAY_LE");
    const tienOtBanDemCongThem = hourlyRate * otHoursBanDem * otNightExtraRate;
    const tongTienOt = Math.round(tienOtNgayThuong + tienOtCuoiTuan + tienOtNgayLe + tienOtBanDemCongThem);
    const tienOtChiuThue = Math.round(
      (otTaxableFor("NGAY_THUONG") ? tienOtNgayThuong : 0) +
        (otTaxableFor("NGAY_NGHI") ? tienOtCuoiTuan : 0) +
        (otTaxableFor("NGAY_LE") ? tienOtNgayLe : 0) +
        (otNightTaxable ? tienOtBanDemCongThem : 0),
    );
    const tongThuNhap = Math.round(luongThoiGian + tongPhuCap + tongThuong + tongTienOt);

    const maternityDays = toNumber(attendance.so_ngay_nghi_thai_san);
    const luongDongBaoHiem = maternityDays >= 14 ? 0 : p1 + phuCapTinhBhxh;
    const chiTietBaoHiem = baoHiem.map((bh: any) => ({
      id_bao_hiem: bh.id_bao_hiem,
      ten_bao_hiem: bh.ten_bao_hiem,
      ty_le: toNumber(bh.phan_tram_nld),
      so_tien: Math.round((luongDongBaoHiem * toNumber(bh.phan_tram_nld)) / 100),
    }));
    const tongTyLeBaoHiem = chiTietBaoHiem.reduce((sum, item) => sum + item.ty_le, 0);
    const tienBaoHiem = chiTietBaoHiem.reduce((sum, item) => sum + item.so_tien, 0);

    const thuNhapChiuThue = Math.round(luongThoiGian + phuCapChiuThue + tongThuong + tienOtChiuThue);
    const soNguoiPhuThuoc = await bangluongRepository.countNguoiPhuThuoc(employee.cccd);
    const giamTruBanThan = toNumber(giamTru.giam_tru_ban_than);
    const giamTruNguoiPhuThuoc = soNguoiPhuThuoc * toNumber(giamTru.giam_tru_nguoi_phu_thuoc);
    const tongGiamTruGiaCanh = giamTruBanThan + giamTruNguoiPhuThuoc;
    const thuNhapTinhThue = Math.max(0, thuNhapChiuThue - tienBaoHiem - tongGiamTruGiaCanh);
    const thueTncn = calcTax(thuNhapTinhThue, bacThue);

    const historyDeductions = khauTruByEmployee.get(employee.cccd) || [];
    const rawChiTietKhauTru = historyDeductions.length
      ? historyDeductions.map((item: any) => ({
          id_khau_tru: item.id_khau_tru,
          ten_khau_tru: item.khau_tru_khac?.ten_khau_tru,
          so_tien: Math.round(toNumber(item.so_tien_ap_dung)),
          bat_buoc: item.khau_tru_khac?.bat_buoc,
          nguon_du_lieu: "lich_su_khau_tru_khac_nv",
        }))
      : khauTruKhac
          .filter((kt: any) => kt.bat_buoc)
          .map((kt: any) => {
            const value = kt.kieu_tinh === "PHAN_TRAM" ? (tongThuNhap * toNumber(kt.gia_tri)) / 100 : toNumber(kt.gia_tri);
            return { id_khau_tru: kt.id_khau_tru, ten_khau_tru: kt.ten_khau_tru, so_tien: Math.round(value), bat_buoc: kt.bat_buoc, nguon_du_lieu: "cau_hinh_bat_buoc" };
          });
    const chiTietKhauTru = mergeDeductionDetails(rawChiTietKhauTru);
    const tongKhauTru = chiTietKhauTru.reduce((sum, item) => sum + item.so_tien, 0);
    const retro = (retroAdjustments.get(employee.cccd) as any) || { tang: 0, giam: 0, ly_do: null };
    const luongThucLinh = Math.round(tongThuNhap - tienBaoHiem - thueTncn - tongKhauTru - tongTienPhat + retro.tang - retro.giam);

    rows.push({
      id_phieu_luong: idPhieuLuong(kyLuong.id_ky_luong, employee.cccd),
      id_ky_luong: kyLuong.id_ky_luong,
      cccd_nv: employee.cccd,
      id_pb: ns?.id_pban_moi || null,
      id_bang_cong_thang: attendance.id_bang_cong_thang,
      p1,
      p2,
      p3,
      so_ngay_cong_chuan: standardDays,
      so_ngay_cong_thuc_te: actualDays,
      so_ngay_nghi_thai_san: maternityDays,
      so_gio_ot_thuc_te: otHours,
      luong_thoi_gian: Math.round(luongThoiGian),
      tong_phu_cap: tongPhuCap,
      phu_cap_chiu_thue: phuCapChiuThue,
      phu_cap_khong_chiu_thue: phuCapKhongChiuThue,
      phu_cap_tinh_bhxh: phuCapTinhBhxh,
      phu_cap_khong_tinh_bhxh: phuCapKhongTinhBhxh,
      tong_thuong: tongThuong,
      tong_tien_phat: tongTienPhat,
      tong_tien_ot: tongTienOt,
      tien_ot_chiu_thue: tienOtChiuThue,
      tong_thu_nhap: tongThuNhap,
      luong_dong_bao_hiem: luongDongBaoHiem,
      tong_ty_le_bao_hiem: tongTyLeBaoHiem,
      tien_bao_hiem: tienBaoHiem,
      thu_nhap_chiu_thue: thuNhapChiuThue,
      giam_tru_ban_than: giamTruBanThan,
      so_nguoi_phu_thuoc: soNguoiPhuThuoc,
      giam_tru_nguoi_phu_thuoc: giamTruNguoiPhuThuoc,
      tong_giam_tru_gia_canh: tongGiamTruGiaCanh,
      thu_nhap_tinh_thue: thuNhapTinhThue,
      thue_tncn: thueTncn,
      tong_khau_tru: tongKhauTru,
      dieu_chinh_ky_truoc_tang: retro.tang,
      dieu_chinh_ky_truoc_giam: retro.giam,
      ly_do_dieu_chinh_ky_truoc: retro.ly_do,
      luong_thuc_linh: luongThucLinh,
      chi_tiet_phu_cap: appliedAllowances,
      chi_tiet_thuong: employeeThuongPhat.map((item: any) => ({ id_chi_tiet: item.id_chi_tiet, nhom_du_lieu: item.nhom_du_lieu, ten_khoan: item.ten_khoan, so_tien: toNumber(item.so_tien) })),
      chi_tiet_khau_tru: chiTietKhauTru,
      chi_tiet_bao_hiem: chiTietBaoHiem,
      chi_tiet_thue: bacThue.map((item: any) => ({ id_bac_thue: item.id_bac_thue, thu_nhap_tu: toNumber(item.thu_nhap_tu), thu_nhap_den: toNumber(item.thu_nhap_den), phan_tram_thue: toNumber(item.phan_tram_thue) })),
      trang_thai: "GENERATED",
    });
  }

  if (!rows.length) throw new Error("KHONG_CO_NHAN_VIEN_DE_TINH_LUONG");
  await bangluongRepository.upsertPhieuLuongMany(rows);

  // Payroll Version: moi lan sinh (hoac sinh lai khi con DRAFT/GENERATED) tao them 1 phien ban lich su.
  for (const row of rows) {
    const latest = await bangluongRepository.getLatestPhienBan(row.id_phieu_luong);
    await bangluongRepository.createPhienBanLuong(row.id_phieu_luong, {
      id_phien_ban: idPhienBan(),
      so_phien_ban: (latest?.so_phien_ban || 0) + 1,
      trang_thai: "DRAFT",
      ly_do: latest ? "Sinh lai bang luong" : "Sinh bang luong lan dau",
      cccd_nguoi_tao: user.cccd || null,
      ...buildPayrollSnapshot(row),
      du_lieu_day_du: row,
    });
  }

  const data = await bangluongRepository.updateKyLuong(id, { trang_thai: "GENERATED" });
  await auditTrailService.write({
    user,
    hanh_dong: "GENERATE_PAYROLL",
    doi_tuong: "ky_luong",
    id_doi_tuong: id,
    du_lieu_cu: kyLuong,
    du_lieu_moi: data,
    ghi_chu: `Sinh bang luong cho ${rows.length} nhan vien`,
  });
  return rows.map(bangluongMapper.toPhieuLuongResponse);
};

/** GENERATED -> SENT: HR gui phieu luong tam de nhan vien xem truoc/phan hoi. */
const sendTemporaryPayslips = async (id: string, user: any = {}) => {
  const kyLuong = await bangluongRepository.getKyLuongById(id);
  if (!kyLuong) throw new Error("KY_LUONG_NOT_FOUND");
  if (kyLuong.trang_thai !== "GENERATED") throw new Error("KY_LUONG_NOT_GENERATED");
  const data = await bangluongRepository.updateKyLuong(id, { trang_thai: "SENT", ngay_gui_tam: new Date() });
  await auditTrailService.write({ user, hanh_dong: "SEND_TEMP_PAYSLIPS", doi_tuong: "ky_luong", id_doi_tuong: id, du_lieu_cu: kyLuong, du_lieu_moi: data });
  return bangluongMapper.toKyLuongResponse(data);
};

/**
 * SENT/EMPLOYEE_REVIEWING/ADJUSTED -> LOCKED: trang thai cuoi cung, khong con phan hoi,
 * khong the sua/sinh lai/xoa. HR tu khoa, khong con vong duyet cap tren (Business).
 * Payroll Version: phien ban moi nhat cua tung phieu_luong trong ky duoc danh dau PUBLISHED
 * (chi 1 phien ban duoc cong bo tai 1 thoi diem — phien ban PUBLISHED truoc do tu dong SUPERSEDED).
 */
const lockKyLuong = async (id: string, user: any = {}) => {
  const kyLuong = await bangluongRepository.getKyLuongById(id);
  if (!kyLuong) throw new Error("KY_LUONG_NOT_FOUND");
  if (!temporaryPayslipStatuses.includes(kyLuong.trang_thai)) throw new Error("KY_LUONG_NOT_GENERATED");
  if (await bangluongRepository.countOpenPayrollFeedback(id)) throw new Error("CON_PHAN_HOI_LUONG_CHUA_XU_LY");

  const phieuLuongList = await bangluongRepository.getPhieuLuong({ id_ky_luong: id });
  for (const phieu of phieuLuongList) {
    const latest = await bangluongRepository.getLatestPhienBan(phieu.id_phieu_luong);
    if (latest && latest.trang_thai !== "PUBLISHED") {
      await bangluongRepository.publishPhienBanLuong(phieu.id_phieu_luong, latest.id_phien_ban);
    }
  }

  const data = await bangluongRepository.updateKyLuong(id, { trang_thai: "LOCKED", ngay_khoa: new Date() });
  await auditTrailService.write({ user, hanh_dong: "LOCK", doi_tuong: "ky_luong", id_doi_tuong: id, du_lieu_cu: kyLuong, du_lieu_moi: data });
  return bangluongMapper.toKyLuongResponse(data);
};

const getPhieuLuong = async (filters: any = {}) =>
  (await bangluongRepository.getPhieuLuong(filters)).map(bangluongMapper.toPhieuLuongResponse);

const getPayrollFeedback = async (filters: any = {}) =>
  (await bangluongRepository.getPhanHoiLuong(filters)).map(bangluongMapper.toPayrollFeedbackResponse);

const getPayrollFeedbackDetail = async (id: string) => {
  const data = await bangluongRepository.getPhanHoiLuongById(id);
  if (!data) throw new Error("PHAN_HOI_LUONG_NOT_FOUND");
  return bangluongMapper.toPayrollFeedbackResponse(data);
};

/** Nhan vien duoc gui/xem phan hoi tu luc gui (Sent) den khi khoa (Locked). */
const temporaryPayslipStatuses = ["SENT", "EMPLOYEE_REVIEWING", "ADJUSTED"];
/** Phieu luong chinh thuc, read-only, chi xem duoc tu luc Locked (khong con vong Publish rieng). */
const officialPayslipStatuses = ["LOCKED"];
const employeeVisiblePayrollStatuses = [...temporaryPayslipStatuses, ...officialPayslipStatuses];

const getMyPhieuLuong = async (user: any, filters: any = {}) =>
  (await bangluongRepository.getPhieuLuong({ ...filters, cccd_nv: user.cccd }))
    .filter((item: any) => employeeVisiblePayrollStatuses.includes(item.ky_luong?.trang_thai))
    .map(bangluongMapper.toPhieuLuongResponse);

/** Nhan vien gui yeu cau dieu chinh phieu luong tam — chi truoc han_dieu_chinh; tu dong chuyen ky sang Employee Reviewing. */
const createPayrollFeedback = async (idPhieuLuong: string, body: any, user: any = {}) => {
  if (!body.noi_dung) throw new Error("NOI_DUNG_REQUIRED");
  const rows = await bangluongRepository.getPhieuLuong({ cccd_nv: user.cccd });
  const phieu = rows.find((item: any) => item.id_phieu_luong === idPhieuLuong);
  if (!phieu) throw new Error("PHIEU_LUONG_NOT_FOUND");
  const kyLuong = phieu.ky_luong;
  if (!temporaryPayslipStatuses.includes(kyLuong?.trang_thai)) throw new Error("PHIEU_LUONG_NOT_TEMP");
  if (kyLuong?.han_dieu_chinh && new Date() > new Date(kyLuong.han_dieu_chinh)) {
    throw new Error("QUA_HAN_DIEU_CHINH");
  }
  const data = await bangluongRepository.createPhanHoiLuong({
    id_phan_hoi: `PHL${String((await bangluongRepository.countPhanHoiLuong()) + 1).padStart(8, "0")}`,
    id_ky_luong: phieu.id_ky_luong,
    id_phieu_luong: idPhieuLuong,
    cccd_nv: user.cccd,
    noi_dung: String(body.noi_dung),
    tep_dinh_kem: body.tep_dinh_kem || null,
  });
  if (kyLuong.trang_thai === "SENT") {
    await bangluongRepository.updateKyLuong(kyLuong.id_ky_luong, { trang_thai: "EMPLOYEE_REVIEWING" });
  }
  await auditTrailService.write({ user, hanh_dong: "EMPLOYEE_PAYROLL_FEEDBACK", doi_tuong: "phan_hoi_phieu_luong", id_doi_tuong: data.id_phan_hoi, du_lieu_moi: data });
  return data;
};

/** Cong thuc dieu chinh (khong doi) — dung chung cho ca preview (khong ghi DB) va apply (co ghi DB). */
const computeAdjustedPayroll = (current: any, body: any) => {
  const tang = toNumber(body.dieu_chinh_ky_truoc_tang ?? body.tang ?? current.dieu_chinh_ky_truoc_tang);
  const giam = toNumber(body.dieu_chinh_ky_truoc_giam ?? body.giam ?? current.dieu_chinh_ky_truoc_giam);
  if (tang < 0 || giam < 0) throw new Error("DIEU_CHINH_KHONG_HOP_LE");
  const lyDo = body.ly_do_dieu_chinh_ky_truoc || body.ly_do || body.phan_hoi_hr || body.huong_xu_ly || null;
  const baseNet =
    toNumber(current.luong_thuc_linh) -
    toNumber(current.dieu_chinh_ky_truoc_tang) +
    toNumber(current.dieu_chinh_ky_truoc_giam);
  const luongThucLinhMoi = Math.round(baseNet + tang - giam);
  // Business/Phase-1 audit: khong duoc de dieu chinh tao ra luong thuc linh am.
  if (luongThucLinhMoi < 0) throw new Error("DIEU_CHINH_TAO_LUONG_AM");
  return { tang, giam, lyDo, luongThucLinhMoi };
};

const assertPhanHoiActionable = (exists: any) => {
  if (!temporaryPayslipStatuses.includes(exists.ky_luong.trang_thai)) throw new Error("PHIEU_LUONG_NOT_TEMP");
  if (exists.trang_thai !== "OPEN") throw new Error("PHAN_HOI_LUONG_DA_XU_LY");
};

/** Payroll Difference Preview — xem truoc Old vs New vs Chenh lech TRUOC KHI ghi nhan, khong doi du lieu. */
const previewPayrollAdjustment = async (idPhanHoi: string, body: any = {}) => {
  const exists = await bangluongRepository.getPhanHoiLuongById(idPhanHoi);
  if (!exists) throw new Error("PHAN_HOI_LUONG_NOT_FOUND");
  assertPhanHoiActionable(exists);
  const current = exists.phieu_luong;
  const { luongThucLinhMoi } = computeAdjustedPayroll(current, body);
  const oldSnap = buildPayrollSnapshot(current);
  const newSnap = { ...oldSnap, luong_thuc_linh: luongThucLinhMoi };
  return {
    phan_hoi: bangluongMapper.toPayrollFeedbackResponse(exists),
    so_sanh: diffPayrollSnapshots(oldSnap, newSnap),
  };
};

const adjustPayrollFeedback = async (idPhanHoi: string, body: any, user: any = {}) => {
  const exists = await bangluongRepository.getPhanHoiLuongById(idPhanHoi);
  if (!exists) throw new Error("PHAN_HOI_LUONG_NOT_FOUND");
  assertPhanHoiActionable(exists);

  const current = exists.phieu_luong;
  const { tang, giam, lyDo, luongThucLinhMoi } = computeAdjustedPayroll(current, body);
  const oldSnap = buildPayrollSnapshot(current);

  const phieuLuong = await bangluongRepository.updatePhieuLuong(current.id_phieu_luong, {
    dieu_chinh_ky_truoc_tang: tang,
    dieu_chinh_ky_truoc_giam: giam,
    ly_do_dieu_chinh_ky_truoc: lyDo,
    luong_thuc_linh: luongThucLinhMoi,
  });
  const newSnap = buildPayrollSnapshot(phieuLuong);
  const soSanh = diffPayrollSnapshots(oldSnap, newSnap);

  // Payroll Version: moi dieu chinh duoc duyet tao them 1 phien ban lich su, gan voi yeu cau dieu chinh.
  const latest = await bangluongRepository.getLatestPhienBan(current.id_phieu_luong);
  const phienBanMoi = await bangluongRepository.createPhienBanLuong(current.id_phieu_luong, {
    id_phien_ban: idPhienBan(),
    so_phien_ban: (latest?.so_phien_ban || 0) + 1,
    trang_thai: "DRAFT",
    ly_do: lyDo || "Dieu chinh theo phan hoi cua nhan vien",
    id_phan_hoi: idPhanHoi,
    cccd_nguoi_tao: user.cccd || null,
    ...newSnap,
    du_lieu_day_du: phieuLuong,
  });

  const feedback = await bangluongRepository.updatePhanHoiLuong(idPhanHoi, {
    trang_thai: "RESOLVED",
    huong_xu_ly: body.huong_xu_ly || "DIEU_CHINH_PHIEU_LUONG",
    phan_hoi_hr: body.phan_hoi_hr || body.phan_hoi || lyDo,
    cccd_hr_xu_ly: user.cccd || null,
    resolved_at: new Date(),
  });
  // Business: sau khi HR dieu chinh theo phan hoi, ky luong chuyen sang Adjusted.
  if (exists.ky_luong.trang_thai !== "ADJUSTED") {
    await bangluongRepository.updateKyLuong(exists.ky_luong.id_ky_luong, { trang_thai: "ADJUSTED" });
  }
  await auditTrailService.write({
    user,
    hanh_dong: "ADJUST_PAYROLL_FEEDBACK",
    doi_tuong: "phan_hoi_phieu_luong",
    id_doi_tuong: idPhanHoi,
    du_lieu_cu: exists,
    du_lieu_moi: { feedback, phieu_luong: phieuLuong, phien_ban: phienBanMoi },
    ghi_chu: `Tao phien ban so ${phienBanMoi.so_phien_ban}`,
  });
  return {
    phan_hoi: bangluongMapper.toPayrollFeedbackResponse(feedback),
    phieu_luong: bangluongMapper.toPhieuLuongResponse(phieuLuong),
    phien_ban: bangluongMapper.toPhienBanResponse(phienBanMoi),
    so_sanh: soSanh,
  };
};

const resolvePayrollFeedback = async (idPhanHoi: string, body: any, user: any = {}) => {
  const exists = await bangluongRepository.getPhanHoiLuongById(idPhanHoi);
  if (!exists) throw new Error("PHAN_HOI_LUONG_NOT_FOUND");
  if (!temporaryPayslipStatuses.includes(exists.ky_luong.trang_thai)) throw new Error("PHIEU_LUONG_NOT_TEMP");
  const status = String(body.trang_thai || "RESOLVED").toUpperCase();
  if (!["RESOLVED", "REJECTED"].includes(status)) throw new Error("INVALID_STATUS");
  const data = await bangluongRepository.updatePhanHoiLuong(idPhanHoi, {
    trang_thai: status,
    huong_xu_ly: body.huong_xu_ly || null,
    phan_hoi_hr: body.phan_hoi_hr || body.phan_hoi || null,
    cccd_hr_xu_ly: user.cccd || null,
    resolved_at: new Date(),
  });
  await auditTrailService.write({ user, hanh_dong: status, doi_tuong: "phan_hoi_phieu_luong", id_doi_tuong: idPhanHoi, du_lieu_cu: exists, du_lieu_moi: data });
  return data;
};

/** Payroll History — xem toan bo lich su phien ban cua 1 phieu luong. */
const getPhienBanList = async (idPhieuLuong: string) => {
  const phieu = await bangluongRepository.getPhieuLuongById(idPhieuLuong);
  if (!phieu) throw new Error("PHIEU_LUONG_NOT_FOUND");
  const data = await bangluongRepository.getPhienBanList(idPhieuLuong);
  return data.map(bangluongMapper.toPhienBanResponse);
};

/** Payroll History — so sanh 2 phien ban bat ky cua CUNG 1 phieu luong. */
const comparePhienBan = async (idPhienBanA: string, idPhienBanB: string) => {
  const [a, b] = await Promise.all([
    bangluongRepository.getPhienBanById(idPhienBanA),
    bangluongRepository.getPhienBanById(idPhienBanB),
  ]);
  if (!a || !b) throw new Error("PHIEN_BAN_NOT_FOUND");
  if (a.id_phieu_luong !== b.id_phieu_luong) throw new Error("PHIEN_BAN_KHONG_CUNG_PHIEU_LUONG");
  return {
    phien_ban_cu: bangluongMapper.toPhienBanResponse(a),
    phien_ban_moi: bangluongMapper.toPhienBanResponse(b),
    so_sanh: diffPayrollSnapshots(buildPayrollSnapshot(a), buildPayrollSnapshot(b)),
  };
};

export const bangluongService = {
  createKyLuong,
  updateKyLuong,
  getKyLuong,
  getKyLuongDetail,
  generatePayroll,
  sendTemporaryPayslips,
  lockKyLuong,
  getPhieuLuong,
  getMyPhieuLuong,
  getPayrollFeedback,
  getPayrollFeedbackDetail,
  createPayrollFeedback,
  previewPayrollAdjustment,
  adjustPayrollFeedback,
  resolvePayrollFeedback,
  getPhienBanList,
  comparePhienBan,
};

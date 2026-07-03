import { bangluongMapper } from "../mapper/bangluongMapper";
import { bangluongRepository } from "../repositories/bangluongRepository";
import { bangluongValidation } from "../validations/bangluongValidation";
import { auditTrailService } from "./auditTrailService";
import { quyetdinhnhansuService } from "./quyetdinhnhansuService";

const toNumber = (value: any) => (value === null || value === undefined ? 0 : Number(value));
const idKyLuong = (thang: number, nam: number) => `KL${nam}${String(thang).padStart(2, "0")}`;
const idKyCong = (thang: number, nam: number) => `${nam}-${String(thang).padStart(2, "0")}`;
const idPhieuLuong = (id_ky_luong: string, cccd: string) => `PL${id_ky_luong}${cccd.slice(-8)}`.slice(0, 18);
const nextMonth = (thang: number, nam: number) =>
  thang === 12 ? { thang: 1, nam: nam + 1 } : { thang: thang + 1, nam };
const dauThang = (thang: number, nam: number) => new Date(nam, thang - 1, 1);
const cuoiThangExclusive = (thang: number, nam: number) => new Date(nam, thang, 1);
const getNhanSu = (employee: any) => employee?.quyet_dinh_nhan_su?.[0];
const isQuyetDinhLuongDangHieuLuc = (qdLuong: any, date: Date) => {
  if (!qdLuong || qdLuong.trang_thai !== "HIEU_LUC") return false;
  const ngayApDung = qdLuong.ngay_ap_dung ? new Date(qdLuong.ngay_ap_dung) : null;
  const ngayKetThuc = qdLuong.ngay_ket_thuc ? new Date(qdLuong.ngay_ket_thuc) : null;
  return (!ngayApDung || ngayApDung <= date) && (!ngayKetThuc || ngayKetThuc >= date);
};

const getP1 = (employee: any, payrollDate: Date) => {
  const ns = getNhanSu(employee);
  const idChucVu = ns?.chuc_vu?.id_chuc_vu || ns?.id_chuc_vu_moi;
  const quyetDinhLuong = employee?.quyet_dinh_luong || [];
  const qdLuong =
    quyetDinhLuong.find(
      (item: any) =>
        item.id_chuc_vu === idChucVu &&
        isQuyetDinhLuongDangHieuLuc(item, payrollDate),
    ) ||
    quyetDinhLuong.find((item: any) =>
      isQuyetDinhLuongDangHieuLuc(item, payrollDate),
    ) ||
    quyetDinhLuong.find((item: any) => item.id_chuc_vu === idChucVu) ||
    quyetDinhLuong[0];

  return toNumber(qdLuong?.bang_luong_chuc_vu?.luong);
};

const assertEditable = (kyLuong: any) => {
  if (!kyLuong) throw new Error("KY_LUONG_NOT_FOUND");
  if (["SUBMITTED", "APPROVED", "PUBLISHED", "LOCKED"].includes(kyLuong.trang_thai)) throw new Error("KY_LUONG_LOCKED");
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
    trang_thai: "DRAFT",
    cccd_hr_tao: user.cccd,
  });
  await auditTrailService.write({ user, hanh_dong: "CREATE", doi_tuong: "ky_luong", id_doi_tuong: data.id_ky_luong, du_lieu_moi: data });
  return bangluongMapper.toKyLuongResponse(data);
};

const getKyLuong = async (filters: any = {}) =>
  (await bangluongRepository.getKyLuong(filters)).map(bangluongMapper.toKyLuongResponse);

const getKyLuongDetail = async (id: string, filters: any = {}) => {
  const kyLuong = await bangluongRepository.getKyLuongById(id);
  if (!kyLuong) throw new Error("KY_LUONG_NOT_FOUND");
  const phieuLuong = await bangluongRepository.getPhieuLuong({ id_ky_luong: id, ...filters });
  return {
    ...bangluongMapper.toKyLuongResponse(kyLuong),
    phieu_luong: phieuLuong.map(bangluongMapper.toPhieuLuongResponse),
  };
};

const generatePayroll = async (id: string, body: any = {}) => {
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
  const otRate = toNumber(cauHinhOt?.he_so || 1);
  const otTaxable = Boolean(cauHinhOt?.co_tinh_thue ?? true);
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
    const tongTienOt = Math.round(hourlyRate * otHours * otRate);
    const tienOtChiuThue = otTaxable ? tongTienOt : 0;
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
  await bangluongRepository.updateKyLuong(id, { trang_thai: "GENERATED" });
  return rows.map(bangluongMapper.toPhieuLuongResponse);
};

const sendTemporaryPayslips = async (id: string, user: any = {}) => {
  const kyLuong = await bangluongRepository.getKyLuongById(id);
  if (!kyLuong) throw new Error("KY_LUONG_NOT_FOUND");
  if (kyLuong.trang_thai !== "GENERATED") throw new Error("KY_LUONG_NOT_GENERATED");
  const data = await bangluongRepository.updateKyLuong(id, { trang_thai: "SENT_TEMP", ngay_cong_bo: new Date() });
  await auditTrailService.write({ user, hanh_dong: "SEND_TEMP_PAYSLIPS", doi_tuong: "ky_luong", id_doi_tuong: id, du_lieu_cu: kyLuong, du_lieu_moi: data });
  return bangluongMapper.toKyLuongResponse(data);
};

const submitKyLuong = async (id: string, user: any = {}) => {
  const kyLuong = await bangluongRepository.getKyLuongById(id);
  if (!kyLuong) throw new Error("KY_LUONG_NOT_FOUND");
  if (kyLuong.trang_thai !== "SENT_TEMP") throw new Error("KY_LUONG_CHUA_GUI_PHIEU_TAM");
  if (await bangluongRepository.countOpenPayrollFeedback(id)) throw new Error("CON_PHAN_HOI_LUONG_CHUA_XU_LY");
  const data = await bangluongRepository.updateKyLuong(id, { trang_thai: "SUBMITTED", ngay_gui_duyet: new Date() });
  await auditTrailService.write({ user, hanh_dong: "SUBMIT", doi_tuong: "ky_luong", id_doi_tuong: id, du_lieu_cu: kyLuong, du_lieu_moi: data });
  return bangluongMapper.toKyLuongResponse(data);
};

const approveKyLuong = async (id: string, user: any = {}) => {
  const kyLuong = await bangluongRepository.getKyLuongById(id);
  if (!kyLuong) throw new Error("KY_LUONG_NOT_FOUND");
  if (kyLuong.trang_thai !== "SUBMITTED") throw new Error("KY_LUONG_NOT_SUBMITTED");
  const data = await bangluongRepository.updateKyLuong(id, { trang_thai: "LOCKED", cccd_nguoi_duyet: user.cccd, ngay_duyet: new Date(), ngay_khoa: new Date(), ly_do_tu_choi: null });
  await auditTrailService.write({ user, hanh_dong: "APPROVE_AND_LOCK", doi_tuong: "ky_luong", id_doi_tuong: id, du_lieu_cu: kyLuong, du_lieu_moi: data });
  return bangluongMapper.toKyLuongResponse(data);
};

const rejectKyLuong = async (id: string, body: any, user: any = {}) => {
  const kyLuong = await bangluongRepository.getKyLuongById(id);
  if (!kyLuong) throw new Error("KY_LUONG_NOT_FOUND");
  if (kyLuong.trang_thai !== "SUBMITTED") throw new Error("KY_LUONG_NOT_SUBMITTED");
  if (!body.ly_do_tu_choi) throw new Error("LY_DO_TU_CHOI_REQUIRED");
  const data = await bangluongRepository.updateKyLuong(id, { trang_thai: "SENT_TEMP", cccd_nguoi_duyet: user.cccd, ngay_duyet: new Date(), ly_do_tu_choi: body.ly_do_tu_choi });
  await auditTrailService.write({ user, hanh_dong: "REJECT", doi_tuong: "ky_luong", id_doi_tuong: id, du_lieu_cu: kyLuong, du_lieu_moi: data });
  return bangluongMapper.toKyLuongResponse(data);
};

const publishKyLuong = async (id: string) => {
  const kyLuong = await bangluongRepository.getKyLuongById(id);
  if (!kyLuong) throw new Error("KY_LUONG_NOT_FOUND");
  if (kyLuong.trang_thai !== "GENERATED") throw new Error("KY_LUONG_NOT_GENERATED");
  return sendTemporaryPayslips(id);
};

const lockKyLuong = async (id: string) => {
  const kyLuong = await bangluongRepository.getKyLuongById(id);
  if (!kyLuong) throw new Error("KY_LUONG_NOT_FOUND");
  if (kyLuong.trang_thai !== "LOCKED") throw new Error("KY_LUONG_NOT_APPROVED");
  return bangluongMapper.toKyLuongResponse(kyLuong);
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

const temporaryPayslipStatuses = ["SENT_TEMP", "TEMP_SENT", "GUI_PHIEU_TAM", "WAITING_FEEDBACK"];
const employeeVisiblePayrollStatuses = [...temporaryPayslipStatuses, "LOCKED", "PUBLISHED", "OFFICIAL"];

const getMyPhieuLuong = async (user: any, filters: any = {}) =>
  (await bangluongRepository.getPhieuLuong({ ...filters, cccd_nv: user.cccd }))
    .filter((item: any) => employeeVisiblePayrollStatuses.includes(item.ky_luong?.trang_thai))
    .map(bangluongMapper.toPhieuLuongResponse);

const createPayrollFeedback = async (idPhieuLuong: string, body: any, user: any = {}) => {
  if (!body.noi_dung) throw new Error("NOI_DUNG_REQUIRED");
  const rows = await bangluongRepository.getPhieuLuong({ cccd_nv: user.cccd });
  const phieu = rows.find((item: any) => item.id_phieu_luong === idPhieuLuong);
  if (!phieu) throw new Error("PHIEU_LUONG_NOT_FOUND");
  if (!temporaryPayslipStatuses.includes(phieu.ky_luong?.trang_thai)) throw new Error("PHIEU_LUONG_NOT_TEMP");
  const data = await bangluongRepository.createPhanHoiLuong({
    id_phan_hoi: `PHL${String((await bangluongRepository.countPhanHoiLuong()) + 1).padStart(8, "0")}`,
    id_ky_luong: phieu.id_ky_luong,
    id_phieu_luong: idPhieuLuong,
    cccd_nv: user.cccd,
    noi_dung: String(body.noi_dung),
  });
  await auditTrailService.write({ user, hanh_dong: "EMPLOYEE_PAYROLL_FEEDBACK", doi_tuong: "phan_hoi_phieu_luong", id_doi_tuong: data.id_phan_hoi, du_lieu_moi: data });
  return data;
};

const adjustPayrollFeedback = async (idPhanHoi: string, body: any, user: any = {}) => {
  const exists = await bangluongRepository.getPhanHoiLuongById(idPhanHoi);
  if (!exists) throw new Error("PHAN_HOI_LUONG_NOT_FOUND");
  if (!temporaryPayslipStatuses.includes(exists.ky_luong.trang_thai)) throw new Error("PHIEU_LUONG_NOT_TEMP");
  if (exists.trang_thai !== "OPEN") throw new Error("PHAN_HOI_LUONG_DA_XU_LY");

  const current = exists.phieu_luong;
  const tang = toNumber(body.dieu_chinh_ky_truoc_tang ?? body.tang ?? current.dieu_chinh_ky_truoc_tang);
  const giam = toNumber(body.dieu_chinh_ky_truoc_giam ?? body.giam ?? current.dieu_chinh_ky_truoc_giam);
  const lyDo = body.ly_do_dieu_chinh_ky_truoc || body.ly_do || body.phan_hoi_hr || body.huong_xu_ly || null;
  const baseNet =
    toNumber(current.luong_thuc_linh) -
    toNumber(current.dieu_chinh_ky_truoc_tang) +
    toNumber(current.dieu_chinh_ky_truoc_giam);

  const phieuLuong = await bangluongRepository.updatePhieuLuong(current.id_phieu_luong, {
    dieu_chinh_ky_truoc_tang: tang,
    dieu_chinh_ky_truoc_giam: giam,
    ly_do_dieu_chinh_ky_truoc: lyDo,
    luong_thuc_linh: Math.round(baseNet + tang - giam),
  });

  const feedback = await bangluongRepository.updatePhanHoiLuong(idPhanHoi, {
    trang_thai: "RESOLVED",
    huong_xu_ly: body.huong_xu_ly || "DIEU_CHINH_PHIEU_LUONG",
    phan_hoi_hr: body.phan_hoi_hr || body.phan_hoi || lyDo,
    cccd_hr_xu_ly: user.cccd || null,
    resolved_at: new Date(),
  });
  await auditTrailService.write({
    user,
    hanh_dong: "ADJUST_PAYROLL_FEEDBACK",
    doi_tuong: "phan_hoi_phieu_luong",
    id_doi_tuong: idPhanHoi,
    du_lieu_cu: exists,
    du_lieu_moi: { feedback, phieu_luong: phieuLuong },
  });
  return {
    phan_hoi: bangluongMapper.toPayrollFeedbackResponse(feedback),
    phieu_luong: bangluongMapper.toPhieuLuongResponse(phieuLuong),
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

export const bangluongService = {
  createKyLuong,
  getKyLuong,
  getKyLuongDetail,
  generatePayroll,
  sendTemporaryPayslips,
  submitKyLuong,
  approveKyLuong,
  rejectKyLuong,
  publishKyLuong,
  lockKyLuong,
  getPhieuLuong,
  getMyPhieuLuong,
  getPayrollFeedback,
  getPayrollFeedbackDetail,
  createPayrollFeedback,
  adjustPayrollFeedback,
  resolvePayrollFeedback,
};

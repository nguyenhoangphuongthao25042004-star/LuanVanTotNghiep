import { chamcongRepository } from "../../repositories/chamcongRepository";
import {
  businessDate,
  classifyOtLoai,
  cuoiThang,
  dauThang,
  getNhanSu,
  idBangCong,
  idNgayCong,
  isHoliday,
  laCuoiTuan,
  ngayKey,
  overlapMinutes,
  phut,
  soGio,
  startOfDay,
  thangNgay,
  thu,
} from "./chamcongShared";

const logGio = (log: any) => log.gio_log;

const gioVaoRaTuLogs = (logs: any[]) => {
  const sorted = logs
    .filter((log) => ["CHECK_IN", "CHECK_OUT", "FACE_SCAN"].includes(log.loai_log))
    .sort((a, b) => String(a.gio_log).localeCompare(String(b.gio_log)));
  const checkIns = sorted.filter((log) => log.loai_log === "CHECK_IN").map(logGio);
  const checkOuts = sorted.filter((log) => log.loai_log === "CHECK_OUT").map(logGio);
  const faceScans = sorted.filter((log) => log.loai_log === "FACE_SCAN").map(logGio);

  const firstIn = checkIns[0] || faceScans[0] || null;
  const lastOut = checkOuts[checkOuts.length - 1] || (faceScans.length >= 2 ? faceScans[faceScans.length - 1] : null);
  return { firstIn, lastOut, totalLogs: sorted.length, faceScanCount: faceScans.length };
};

export const ngayCongSnapshot = (item: any) => ({
  trang_thai: item.trang_thai,
  gio_vao_dau_tien: item.gio_vao_dau_tien,
  gio_ra_cuoi_cung: item.gio_ra_cuoi_cung,
  so_gio_thuc_te: Number(item.so_gio_thuc_te || 0),
  gia_tri_ngay_cong: Number(item.gia_tri_ngay_cong || 0),
  so_phut_di_muon: Number(item.so_phut_di_muon || 0),
  so_phut_ve_som: Number(item.so_phut_ve_som || 0),
  so_gio_ot_thuc_te: Number(item.so_gio_ot_thuc_te || 0),
  ghi_chu: item.ghi_chu,
});

const emptyNgayCong = (id_ky_cong: string, employee: any, date: Date, maCa: string | null, trang_thai: string, ghi_chu?: string | null) => ({
  id_ngay_cong: idNgayCong(id_ky_cong, employee.cccd, date.getUTCDate()),
  id_ky_cong,
  cccd_nv: employee.cccd,
  ma_ca: maCa,
  ngay: date,
  thu: thu(date),
  trang_thai,
  gio_vao_dau_tien: null,
  gio_ra_cuoi_cung: null,
  so_gio_thuc_te: 0,
  gia_tri_ngay_cong: 0,
  so_phut_di_muon: 0,
  so_phut_ve_som: 0,
  so_gio_ot_thuc_te: 0,
  loai_ot: null,
  so_gio_ot_ban_dem: 0,
  ghi_chu: ghi_chu || null,
});

const getSpecialRegime = (date: Date, regimes: any[]) => {
  const day = startOfDay(date).getTime();
  return regimes.find((item) => {
    const from = startOfDay(new Date(item.ngay_bat_dau)).getTime();
    const to = item.ngay_ket_thuc ? startOfDay(new Date(item.ngay_ket_thuc)).getTime() : Number.POSITIVE_INFINITY;
    return day >= from && day <= to;
  });
};

const normalizeBuoi = (value: any) => String(value || "").trim().toUpperCase();

const getHalfDayBoundaries = (ca: any) => ({
  morningEnd: ca?.gio_ket_thuc_nua_sang || ca?.gio_bat_dau_nghi_trua || "12:00",
  afternoonStart: ca?.gio_bat_dau_nua_chieu || ca?.gio_ket_thuc_nghi_trua || "13:00",
});

const filterLogsByHalfDayLeave = (logs: any[], leave: any, ca?: any) => {
  if (!leave || Number(leave.gia_tri_nghi) !== 0.5) return logs;
  const buoi = normalizeBuoi(leave.buoi_nghi);
  const { morningEnd, afternoonStart } = getHalfDayBoundaries(ca);
  if (["SANG", "BUOI_SANG", "NUA_SANG", "AM"].includes(buoi)) {
    return logs.filter((log) => phut(log.gio_log) >= phut(afternoonStart));
  }
  if (["CHIEU", "BUOI_CHIEU", "NUA_CHIEU", "PM"].includes(buoi)) {
    return logs.filter((log) => phut(log.gio_log) <= phut(morningEnd));
  }
  return logs;
};

const tinhOtTuDong = (
  date: Date,
  approvedAdjustments: any[],
  approvedOtRequests: any[],
  firstIn: string | null,
  lastOut: string | null,
  shiftEnd: string,
  restDay: boolean,
  nightWindow: { gio_bat_dau?: string | null; gio_ket_thuc?: string | null } | null,
): { hours: number; nightHours: number } => {
  const nightOverlapHours = (payableStart: number, payableEnd: number) => {
    if (!nightWindow?.gio_bat_dau || !nightWindow?.gio_ket_thuc || payableEnd <= payableStart) return 0;
    const minutes = overlapMinutes(payableStart, payableEnd, phut(nightWindow.gio_bat_dau), phut(nightWindow.gio_ket_thuc));
    return minutes / 60;
  };

  const adjustments = approvedAdjustments.filter((item) => ngayKey(item.ngay) === ngayKey(date));
  if (adjustments.length) {
    const hours = adjustments.reduce((sum, item) => sum + Number(item.so_gio_ot_de_xuat || 0), 0);
    // Dieu chinh thu cong khong co khung gio ro rang de doi chieu ban dem — khong cong them.
    return { hours, nightHours: 0 };
  }
  if (!firstIn || !lastOut) return { hours: 0, nightHours: 0 };

  return approvedOtRequests
    .filter((item) => ngayKey(item.ngay) === ngayKey(date))
    .reduce(
      (acc, item) => {
        const registeredStart = phut(item.gio_bat_dau);
        const registeredEnd = phut(item.gio_ket_thuc);
        const actualStart = phut(firstIn);
        const actualEnd = phut(lastOut);
        const payableStart = Math.max(registeredStart, actualStart, restDay ? registeredStart : phut(shiftEnd));
        const payableEnd = Math.min(registeredEnd, actualEnd);
        const hours = Math.max(0, payableEnd - payableStart) / 60;
        return {
          hours: acc.hours + hours,
          nightHours: acc.nightHours + Math.min(hours, nightOverlapHours(payableStart, payableEnd)),
        };
      },
      { hours: 0, nightHours: 0 },
    );
};

const tinhNgayCong = async (
  id_ky_cong: string,
  employee: any,
  date: Date,
  logs: any[],
  leaveByDate: Map<string, any>,
  approvedOtAdjustments: any[],
  approvedOtRequests: any[],
  holidays: any[],
  specialRegimes: any[],
  kyCong: any,
  nightWindow: { gio_bat_dau?: string | null; gio_ket_thuc?: string | null } | null = null,
) => {
  const key = ngayKey(date);
  const phanCa = await chamcongRepository.getPhanCaHieuLuc(employee.cccd, date);
  const ca = phanCa?.ca_lam_viec || (await chamcongRepository.getCaMacDinh());
  const maCa = ca?.ma_ca || null;
  const standardHours = Number(ca?.so_gio_chuan || 8);
  const oneDayThreshold = Number(ca?.nguong_tinh_mot_cong || standardHours || 8);
  const halfDayThreshold = Number(ca?.nguong_tinh_nua_cong || oneDayThreshold / 2);
  const start = ca?.gio_bat_dau || "08:00";
  const end = ca?.gio_ket_thuc || "17:00";
  const grace = Number(ca?.so_phut_cho_phep_di_muon || 0);
  const graceEarly = Number(ca?.so_phut_cho_phep_ve_som || 0);
  const currentDay = startOfDay(date);

  if (employee.ngay_vao_lam && currentDay < startOfDay(new Date(employee.ngay_vao_lam))) {
    return emptyNgayCong(id_ky_cong, employee, date, maCa, "KHONG_TINH_CONG", "Nhan vien chua den ngay bat dau lam viec");
  }
  if (employee.ngay_nghi_viec && currentDay > startOfDay(new Date(employee.ngay_nghi_viec))) {
    return emptyNgayCong(id_ky_cong, employee, date, maCa, "KHONG_TINH_CONG", "Nhan vien da nghi viec truoc ngay nay");
  }

  const regime = getSpecialRegime(date, specialRegimes);
  if (regime) {
    const code = regime.doi_tuong_nghi_phep?.ma_doi_tuong || regime.doi_tuong_nghi_phep?.ten_doi_tuong || "CHE_DO_DAC_BIET";
    return emptyNgayCong(id_ky_cong, employee, date, maCa, `CHE_DO_${String(code).toUpperCase()}`, "Che do dac biet khong yeu cau cham cong");
  }

  const leave = leaveByDate.get(key);
  if (leave && Number(leave.gia_tri_nghi) >= 1) {
    const loai = String(leave.ma_loai || "");
    if (loai.includes("WFH")) {
      return {
        id_ngay_cong: idNgayCong(id_ky_cong, employee.cccd, date.getUTCDate()),
        id_ky_cong,
        cccd_nv: employee.cccd,
        ma_ca: maCa,
        ngay: date,
        thu: thu(date),
        trang_thai: "WFH",
        gio_vao_dau_tien: null,
        gio_ra_cuoi_cung: null,
        so_gio_thuc_te: standardHours,
        gia_tri_ngay_cong: 1,
        so_phut_di_muon: 0,
        so_phut_ve_som: 0,
        so_gio_ot_thuc_te: 0,
        loai_ot: null,
        so_gio_ot_ban_dem: 0,
        ghi_chu: "Lam viec tu xa (WFH) da duyet",
      };
    }
    // Business trip is dedicated worked-elsewhere time, never Late/Early Leave/Absent,
    // so it always credits a full working day regardless of shift logs.
    if (loai.includes("CONG_TAC")) {
      return {
        id_ngay_cong: idNgayCong(id_ky_cong, employee.cccd, date.getUTCDate()),
        id_ky_cong,
        cccd_nv: employee.cccd,
        ma_ca: maCa,
        ngay: date,
        thu: thu(date),
        trang_thai: "CONG_TAC",
        gio_vao_dau_tien: null,
        gio_ra_cuoi_cung: null,
        so_gio_thuc_te: standardHours,
        gia_tri_ngay_cong: 1,
        so_phut_di_muon: 0,
        so_phut_ve_som: 0,
        so_gio_ot_thuc_te: 0,
        loai_ot: null,
        so_gio_ot_ban_dem: 0,
        ghi_chu: "Cong tac ca ngay da duyet",
      };
    }
    return emptyNgayCong(
      id_ky_cong,
      employee,
      date,
      maCa,
      loai.includes("THAI_SAN") ? "NGHI_THAI_SAN" : loai.includes("OM") ? "NGHI_OM" : loai.includes("KHONG_LUONG") ? "NGHI_KHONG_LUONG" : "NGHI_HUONG_LUONG",
      "Nghi phep ca ngay da duyet",
    );
  }

  const restDay = laCuoiTuan(date) || isHoliday(date, holidays);
  const onHoliday = isHoliday(date, holidays);
  const effectiveLogs = filterLogsByHalfDayLeave(logs, leave, ca);
  const { firstIn, lastOut, totalLogs, faceScanCount } = gioVaoRaTuLogs(effectiveLogs);
  const otResult = tinhOtTuDong(date, approvedOtAdjustments, approvedOtRequests, firstIn, lastOut, end, restDay, nightWindow);
  const otHours = Number(otResult.hours.toFixed(2));
  const otNightHours = Number(Math.min(otResult.nightHours, otResult.hours).toFixed(2));
  const otLoai = otHours > 0 ? classifyOtLoai(date, holidays) : null;

  if (restDay && !firstIn && !lastOut) {
    return emptyNgayCong(id_ky_cong, employee, date, maCa, onHoliday ? "NGHI_LE" : "NGHI_CUOI_TUAN", null);
  }

  // Half-day business trip/leave logs are filtered to the half actually worked;
  // late/early must be measured against that half's boundary, not the full shift.
  const halfBuoi = leave && Number(leave.gia_tri_nghi) === 0.5 ? normalizeBuoi(leave.buoi_nghi) : null;
  const { morningEnd, afternoonStart } = getHalfDayBoundaries(ca);
  const isMorningOff = halfBuoi && ["SANG", "BUOI_SANG", "NUA_SANG", "AM"].includes(halfBuoi);
  const isAfternoonOff = halfBuoi && ["CHIEU", "BUOI_CHIEU", "NUA_CHIEU", "PM"].includes(halfBuoi);
  const effectiveStart = isMorningOff ? afternoonStart : start;
  const effectiveEnd = isAfternoonOff ? morningEnd : end;
  const loaiNua = String(leave?.ma_loai || "");
  const isCongTacNua = loaiNua.includes("CONG_TAC");

  let trangThai = new Date() > new Date(Date.UTC(kyCong.nam, kyCong.thang - 1, Number(kyCong.ngay_chot_cong || 25), 23, 59, 59)) ? "KHONG_XAC_NHAN_DUNG_HAN" : "CAN_XAC_NHAN";
  let actualHours = 0;
  let workingValue = 0;
  let lateMinutes = 0;
  let earlyMinutes = 0;

  if (firstIn && !lastOut) {
    trangThai = "THIEU_CHECK_OUT";
  } else if (!firstIn && lastOut) {
    trangThai = "THIEU_CHECK_IN";
  } else if (firstIn && lastOut) {
    actualHours = soGio(firstIn, lastOut);
    workingValue = restDay ? 0 : actualHours >= oneDayThreshold ? 1 : actualHours >= halfDayThreshold ? 0.5 : 0;
    lateMinutes =
      !restDay && !isCongTacNua && phut(firstIn) > phut(effectiveStart) + grace
        ? Math.max(0, phut(firstIn) - phut(effectiveStart))
        : 0;
    earlyMinutes =
      !restDay && !isCongTacNua && phut(lastOut) < phut(effectiveEnd) - graceEarly
        ? Math.max(0, phut(effectiveEnd) - phut(lastOut))
        : 0;
    trangThai = restDay
      ? onHoliday
        ? otHours > 0
          ? "NGHI_LE_CO_OT"
          : "NGHI_LE_CO_MAT_KHONG_OT"
        : otHours > 0
          ? "NGHI_CO_OT"
          : "NGHI_CO_MAT_KHONG_OT"
      : lateMinutes > 0
        ? "DI_MUON"
        : earlyMinutes > 0
          ? "VE_SOM"
          : "DI_LAM";
  }

  const leaveValue = leave ? Number(leave.gia_tri_nghi) : 0;
  if (leaveValue === 0.5) {
    workingValue = workingValue >= 0.5 ? 0.5 : workingValue;
    if (isCongTacNua) {
      // Half-day business trip always credits the half and is never Late/Early/Absent.
      workingValue = Math.max(0.5, workingValue);
      trangThai = "CONG_TAC_NUA_NGAY";
    } else if (loaiNua.includes("THAI_SAN")) {
      trangThai = workingValue > 0 ? "NGHI_THAI_SAN_NUA_NGAY_CO_LAM" : "NGHI_THAI_SAN_NUA_NGAY";
    } else if (loaiNua.includes("OM")) {
      trangThai = workingValue > 0 ? "NGHI_OM_NUA_NGAY_CO_LAM" : "NGHI_OM_NUA_NGAY";
    } else if (loaiNua.includes("KHONG_LUONG")) {
      trangThai = workingValue > 0 ? "NGHI_KHONG_LUONG_NUA_NGAY_CO_LAM" : "NGHI_KHONG_LUONG_NUA_NGAY";
    } else {
      trangThai = workingValue > 0 ? "NGHI_NUA_NGAY_CO_LAM" : "NGHI_NUA_NGAY_CAN_XAC_NHAN";
    }
  }

  return {
    id_ngay_cong: idNgayCong(id_ky_cong, employee.cccd, date.getUTCDate()),
    id_ky_cong,
    cccd_nv: employee.cccd,
    ma_ca: maCa,
    ngay: date,
    thu: thu(date),
    trang_thai: trangThai,
    gio_vao_dau_tien: firstIn,
    gio_ra_cuoi_cung: lastOut,
    so_gio_thuc_te: Number(actualHours.toFixed(2)),
    gia_tri_ngay_cong: Number(Math.min(1, workingValue).toFixed(1)),
    so_phut_di_muon: lateMinutes,
    so_phut_ve_som: earlyMinutes,
    so_gio_ot_thuc_te: otHours,
    loai_ot: otLoai,
    so_gio_ot_ban_dem: otNightHours,
    ghi_chu: totalLogs ? `Lay lan quet dau/cuoi trong ${totalLogs} log${faceScanCount ? `, ${faceScanCount} FACE_SCAN` : ""}${leaveValue === 0.5 ? ", co nghi nua ngay" : ""}` : null,
  };
};

const buildLeaveMap = (leaves: any[], thang: number, nam: number) => {
  const map = new Map<string, any>();
  const from = dauThang(thang, nam);
  const to = cuoiThang(thang, nam);
  for (const leave of leaves) {
    const start = new Date(Math.max(startOfDay(new Date(leave.tu_ngay)).getTime(), from.getTime()));
    const end = new Date(Math.min(startOfDay(new Date(leave.den_ngay)).getTime(), to.getTime()));
    for (let d = new Date(start); d <= end; d = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1, 12))) {
      map.set(ngayKey(d), {
        ma_loai: leave.loai_nghi_phep?.ma_loai,
        huong_luong: leave.loai_nghi_phep?.huong_luong,
        gia_tri_nghi: Number(leave.so_ngay_duyet || leave.so_ngay_yeu_cau) < 1 ? 0.5 : 1,
        buoi_nghi: leave.buoi_nghi,
      });
    }
  }
  return map;
};

// Lich su dieu chinh cong ghi lai "sau_dieu_chinh" (snapshot dung y ngayCongSnapshot) moi
// lan HR ap dung mot don bo sung cong hoac sua tay truc tiep (hrAdjustNgayCong). Ban than
// tinh toan tu dong (tinhNgayCong) khong biet gi ve nhung dieu chinh nay, nen neu khong ghi
// de lai o day, moi lan xuLyNgayCong chay lai (co check-in moi, duyet OT, "Tinh lai cong"...)
// se xoa mat trang thai CONG_TAC/WFH (hoac bat ky dieu chinh tay nao khac) HR vua ap dung.
const applyManualOverrides = (rows: any[], historyRows: any[]) => {
  const latestByNgayCongId = new Map<string, any>();
  for (const item of historyRows) {
    if (!latestByNgayCongId.has(item.id_ngay_cong)) {
      latestByNgayCongId.set(item.id_ngay_cong, item.sau_dieu_chinh);
    }
  }
  if (latestByNgayCongId.size === 0) return rows;
  return rows.map((row) => {
    const override = latestByNgayCongId.get(row.id_ngay_cong);
    return override ? { ...row, ...override } : row;
  });
};

export const xuLyNgayCong = async (id_ky_cong: string) => {
  const kyCong = await chamcongRepository.getKyCongById(id_ky_cong);
  if (!kyCong) throw new Error("KY_CONG_NOT_FOUND");
  const employees = await chamcongRepository.getNhanVienDangLam();
  const logs = await chamcongRepository.getLogs({
    tu_ngay: dauThang(kyCong.thang, kyCong.nam),
    den_ngay: cuoiThang(kyCong.thang, kyCong.nam),
  });
  const logsByEmployeeDate = new Map<string, any[]>();
  for (const log of logs) {
    const key = `${log.cccd_nv}:${ngayKey(log.ngay_log)}`;
    logsByEmployeeDate.set(key, [...(logsByEmployeeDate.get(key) || []), log]);
  }

  const leaves = await chamcongRepository.getLeaveApproved(id_ky_cong);
  const [approvedOtAdjustments, approvedOtRequests, holidays, specialRegimes, cauHinhOtRows] = await Promise.all([
    chamcongRepository.getDonBoSungCong({ id_ky_cong, trang_thai: "HR_ADJUSTED", loai_loi: "SAI_OT" }),
    chamcongRepository.getDonOt({ id_ky_cong, trang_thai: "APPROVED" }),
    chamcongRepository.getHolidays({ nam: kyCong.nam, tu_ngay: dauThang(kyCong.thang, kyCong.nam), den_ngay: cuoiThang(kyCong.thang, kyCong.nam) }),
    chamcongRepository.getSpecialRegimes({ tu_ngay: dauThang(kyCong.thang, kyCong.nam), den_ngay: cuoiThang(kyCong.thang, kyCong.nam) }),
    chamcongRepository.getActiveCauHinhOt(dauThang(kyCong.thang, kyCong.nam)),
  ]);
  const nightWindow = cauHinhOtRows.find((item: any) => item.loai_ot === "BAN_DEM") || null;
  const rows = [];
  for (const employee of employees) {
    const leaveMap = buildLeaveMap(leaves.filter((item: any) => item.cccd_nv === employee.cccd), kyCong.thang, kyCong.nam);
    const employeeOtAdjustments = approvedOtAdjustments.filter((item: any) => item.cccd_nv === employee.cccd);
    const employeeRegimes = specialRegimes.filter((item: any) => item.cccd_nv === employee.cccd);
    for (let day = 1; day <= thangNgay(kyCong.thang, kyCong.nam); day += 1) {
      const date = businessDate(kyCong.nam, kyCong.thang, day);
      rows.push(
        await tinhNgayCong(
          id_ky_cong,
          employee,
          date,
          logsByEmployeeDate.get(`${employee.cccd}:${ngayKey(date)}`) || [],
          leaveMap,
          employeeOtAdjustments,
          approvedOtRequests.filter((item: any) => item.cccd_nv === employee.cccd),
          holidays,
          employeeRegimes,
          kyCong,
          nightWindow,
        ),
      );
    }
  }
  const historyRows = await chamcongRepository.getLichSuDieuChinhCong({ id_ky_cong });
  const finalRows = applyManualOverrides(rows, historyRows);
  await chamcongRepository.upsertNgayCongMany(finalRows);
  return finalRows.length;
};

export const sinhBangCongThang = async (id_ky_cong: string, trangThai = "GENERATED") => {
  const kyCong = await chamcongRepository.getKyCongById(id_ky_cong);
  if (!kyCong) throw new Error("KY_CONG_NOT_FOUND");
  const employees = await chamcongRepository.getNhanVienDangLam();
  const ngayCong = await chamcongRepository.getNgayCong({ id_ky_cong });
  const leaves = await chamcongRepository.getLeaveApproved(id_ky_cong);
  const unresolvedAdjustments = trangThai !== "LOCKED"
    ? await chamcongRepository.getDonBoSungCong({ id_ky_cong })
    : [];
  const employeesWithAdjustment = new Set(
    unresolvedAdjustments
      .filter((item: any) => ["PENDING", "APPROVED"].includes(item.trang_thai))
      .map((item: any) => item.cccd_nv),
  );
  const rows = employees.map((employee: any) => {
    const days = ngayCong.filter((item: any) => item.cccd_nv === employee.cccd);
    const empLeaves = leaves.filter((item: any) => item.cccd_nv === employee.cccd);
    const isMaternity = (item: any) => String(item.loai_nghi_phep?.ma_loai || "").includes("THAI_SAN");
    const isSocialInsuranceLeave = (item: any) =>
      isMaternity(item) ||
      String(item.loai_nghi_phep?.ma_loai || "").includes("OM") ||
      String(item.muc_huong_luong || "").startsWith("HUONG_") && item.muc_huong_luong !== "HUONG_LUONG";
    const paid = empLeaves
      .filter(
        (item: any) =>
          !isSocialInsuranceLeave(item) &&
          (item.muc_huong_luong === "HUONG_LUONG" || (!item.muc_huong_luong && item.loai_nghi_phep?.huong_luong)),
      )
      .reduce((sum: number, item: any) => sum + Number(item.so_ngay_duyet || item.so_ngay_yeu_cau || 0), 0);
    const sick = empLeaves
      .filter((item: any) => String(item.loai_nghi_phep?.ma_loai).includes("OM"))
      .reduce((sum: number, item: any) => sum + Number(item.so_ngay_duyet || item.so_ngay_yeu_cau || 0), 0);
    const unpaid = empLeaves
      .filter((item: any) => !isSocialInsuranceLeave(item) && item.muc_huong_luong !== "HUONG_LUONG" && !item.loai_nghi_phep?.huong_luong)
      .reduce((sum: number, item: any) => sum + Number(item.so_ngay_duyet || item.so_ngay_yeu_cau || 0), 0);
    const maternityDays = days.reduce((sum: number, item: any) => {
      const status = String(item.trang_thai || "");
      if (!status.includes("THAI_SAN") || ["T7", "CN"].includes(item.thu)) return sum;
      return sum + (status.includes("NUA_NGAY") ? 0.5 : 1);
    }, 0);
    const congTacDays = days.reduce((sum: number, item: any) => {
      if (item.trang_thai === "CONG_TAC") return sum + 1;
      if (item.trang_thai === "CONG_TAC_NUA_NGAY") return sum + 0.5;
      return sum;
    }, 0);
    const wfhDays = days.filter((item: any) => item.trang_thai === "WFH").length;
    return {
      id_bang_cong_thang: idBangCong(id_ky_cong, employee.cccd),
      id_ky_cong,
      cccd_nv: employee.cccd,
      id_pb: getNhanSu(employee)?.id_pban_moi || null,
      so_ngay_cong_chuan: Number(kyCong.so_ngay_cong_chuan),
      so_ngay_cong_thuc_te: Number(days.reduce((sum: number, item: any) => sum + Number(item.gia_tri_ngay_cong || 0), 0).toFixed(2)),
      so_ngay_nghi_huong_luong: Number(paid.toFixed(2)),
      so_ngay_nghi_khong_luong: Number(unpaid.toFixed(2)),
      so_ngay_nghi_om: Number(sick.toFixed(2)),
      so_ngay_nghi_thai_san: maternityDays,
      so_ngay_cong_tac: congTacDays,
      so_ngay_wfh: wfhDays,
      so_lan_di_muon: days.filter((item: any) => Number(item.so_phut_di_muon) > 0).length,
      tong_phut_di_muon: days.reduce((sum: number, item: any) => sum + Number(item.so_phut_di_muon || 0), 0),
      so_lan_ve_som: days.filter((item: any) => Number(item.so_phut_ve_som) > 0).length,
      tong_phut_ve_som: days.reduce((sum: number, item: any) => sum + Number(item.so_phut_ve_som || 0), 0),
      so_gio_ot_thuc_te: Number(days.reduce((sum: number, item: any) => sum + Number(item.so_gio_ot_thuc_te || 0), 0).toFixed(2)),
      so_gio_ot_ngay_thuong: Number(
        days.filter((item: any) => item.loai_ot === "NGAY_THUONG").reduce((sum: number, item: any) => sum + Number(item.so_gio_ot_thuc_te || 0), 0).toFixed(2),
      ),
      so_gio_ot_cuoi_tuan: Number(
        days.filter((item: any) => item.loai_ot === "NGAY_NGHI").reduce((sum: number, item: any) => sum + Number(item.so_gio_ot_thuc_te || 0), 0).toFixed(2),
      ),
      so_gio_ot_ngay_le: Number(
        days.filter((item: any) => item.loai_ot === "NGAY_LE").reduce((sum: number, item: any) => sum + Number(item.so_gio_ot_thuc_te || 0), 0).toFixed(2),
      ),
      so_gio_ot_ban_dem: Number(days.reduce((sum: number, item: any) => sum + Number(item.so_gio_ot_ban_dem || 0), 0).toFixed(2)),
      trang_thai: trangThai,
      ...(trangThai !== "LOCKED"
        ? {
            xac_nhan_nhan_vien: employeesWithAdjustment.has(employee.cccd)
              ? "CO_YEU_CAU_BO_SUNG"
              : "CHO_XAC_NHAN",
            ngay_xac_nhan_nhan_vien: null,
            xac_nhan_truong_phong: "CHO_TRUONG_PHONG_XAC_NHAN",
            cccd_truong_phong_xac_nhan: null,
            ngay_xac_nhan_truong_phong: null,
          }
        : {}),
    };
  });
  await chamcongRepository.upsertBangCongThangMany(rows);
  return rows;
};

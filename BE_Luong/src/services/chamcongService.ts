import { chamcongMapper } from "../mapper/chamcongMapper";
import { chamcongRepository } from "../repositories/chamcongRepository";
import { chamcongValidation } from "../validations/chamcongValidation";

const thangNgay = (thang: number, nam: number) => new Date(Date.UTC(nam, thang, 0, 12)).getUTCDate();
const businessDate = (nam: number, thang: number, ngay: number) => new Date(Date.UTC(nam, thang - 1, ngay, 12));
const dauThang = (thang: number, nam: number) => businessDate(nam, thang, 1);
const cuoiThang = (thang: number, nam: number) => businessDate(nam, thang, thangNgay(thang, nam));
const ngayKey = (date: Date) =>
  `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
const idKyCong = (thang: number, nam: number) => `${nam}-${String(thang).padStart(2, "0")}`;
const nextMonth = (thang: number, nam: number) =>
  thang === 12 ? { thang: 1, nam: nam + 1 } : { thang: thang + 1, nam };
const maTuTang = (prefix: string, count: number, maxLength = 18) =>
  `${prefix}${String(count + 1).padStart(maxLength - prefix.length, "0")}`.slice(0, maxLength);
const idNgayCong = (id_ky_cong: string, cccd_nv: string, day: number) =>
  `NC${id_ky_cong.replace("-", "")}${cccd_nv.slice(-4)}${String(day).padStart(2, "0")}`.slice(0, 18);
const idBangCong = (id_ky_cong: string, cccd_nv: string) =>
  `BCT${id_ky_cong.replace("-", "")}${cccd_nv.slice(-7)}`.slice(0, 18);
const vietnamDateParts = (date = new Date()) => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const value = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);
  return { nam: value("year"), thang: value("month"), ngay: value("day") };
};
const daDenNgayChot = (kyCong: any, now = new Date()) => {
  const current = vietnamDateParts(now);
  const closingDay = Math.min(Number(kyCong.ngay_chot_cong), thangNgay(kyCong.thang, kyCong.nam));
  return (
    current.nam > Number(kyCong.nam) ||
    (current.nam === Number(kyCong.nam) &&
      (current.thang > Number(kyCong.thang) ||
        (current.thang === Number(kyCong.thang) && current.ngay >= closingDay)))
  );
};

const getNhanSu = (employee: any) => employee?.quyet_dinh_nhan_su?.[0];
const thu = (date: Date) => ["CN", "T2", "T3", "T4", "T5", "T6", "T7"][date.getUTCDay()];
const startOfDay = (date: Date) => new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 12));
const phut = (time: string) => {
  const [h, m] = String(time).split(":").map(Number);
  return h * 60 + m;
};
const gioTuPhut = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
const soGio = (from: string, to: string) => Math.max(0, (phut(to) - phut(from)) / 60);
const laCuoiTuan = (date: Date) => [0, 6].includes(date.getUTCDay());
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

const ngayCongSnapshot = (item: any) => ({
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
  ghi_chu: ghi_chu || null,
});

const isHoliday = (date: Date, holidays: any[]) => {
  const day = startOfDay(date).getTime();
  return holidays.some((holiday) => {
    const from = startOfDay(new Date(holiday.ngay_bat_dau || holiday.ngay)).getTime();
    const to = startOfDay(new Date(holiday.ngay_ket_thuc || holiday.ngay_bat_dau || holiday.ngay)).getTime();
    return day >= from && day <= to;
  });
};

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
) => {
  const adjustments = approvedAdjustments.filter((item) => ngayKey(item.ngay) === ngayKey(date));
  if (adjustments.length) {
    return adjustments.reduce((sum, item) => sum + Number(item.so_gio_ot_de_xuat || 0), 0);
  }
  if (!firstIn || !lastOut) return 0;

  return approvedOtRequests
    .filter((item) => ngayKey(item.ngay) === ngayKey(date))
    .reduce((sum, item) => {
      const registeredStart = phut(item.gio_bat_dau);
      const registeredEnd = phut(item.gio_ket_thuc);
      const actualStart = phut(firstIn);
      const actualEnd = phut(lastOut);
      const payableStart = Math.max(registeredStart, actualStart, restDay ? registeredStart : phut(shiftEnd));
      const payableEnd = Math.min(registeredEnd, actualEnd);
      return sum + Math.max(0, payableEnd - payableStart) / 60;
    }, 0);
};

const assertKyCongOpen = async (id_ky_cong: string) => {
  const kyCong = await chamcongRepository.getKyCongById(id_ky_cong);
  if (!kyCong) throw new Error("KY_CONG_NOT_FOUND");
  if (kyCong.trang_thai !== "OPEN") throw new Error("KY_CONG_CLOSED");
  return kyCong;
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
    return emptyNgayCong(
      id_ky_cong,
      employee,
      date,
      maCa,
      loai.includes("CONG_TAC") ? "CONG_TAC" : loai.includes("KHONG_LUONG") ? "NGHI_KHONG_LUONG" : loai.includes("OM") ? "NGHI_OM" : "NGHI_HUONG_LUONG",
      "Nghi phep/cong tac ca ngay da duyet",
    );
  }

  const restDay = laCuoiTuan(date) || isHoliday(date, holidays);
  const effectiveLogs = filterLogsByHalfDayLeave(logs, leave, ca);
  const { firstIn, lastOut, totalLogs, faceScanCount } = gioVaoRaTuLogs(effectiveLogs);
  const otHours = Number(
    tinhOtTuDong(date, approvedOtAdjustments, approvedOtRequests, firstIn, lastOut, end, restDay).toFixed(2),
  );

  if (restDay && !firstIn && !lastOut) {
    return emptyNgayCong(id_ky_cong, employee, date, maCa, laCuoiTuan(date) ? "NGHI_CUOI_TUAN" : "NGHI_LE", null);
  }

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
    lateMinutes = !restDay && phut(firstIn) > phut(start) + grace ? Math.max(0, phut(firstIn) - phut(start)) : 0;
    earlyMinutes = !restDay && phut(lastOut) < phut(end) ? Math.max(0, phut(end) - phut(lastOut)) : 0;
    trangThai = restDay ? (otHours > 0 ? "NGHI_CO_OT" : "NGHI_CO_MAT_KHONG_OT") : lateMinutes > 0 ? "DI_MUON" : earlyMinutes > 0 ? "VE_SOM" : "DI_LAM";
  }

  const leaveValue = leave ? Number(leave.gia_tri_nghi) : 0;
  if (leaveValue === 0.5) {
    workingValue = workingValue >= 0.5 ? 0.5 : workingValue;
    trangThai = workingValue > 0 ? "NGHI_NUA_NGAY_CO_LAM" : "NGHI_NUA_NGAY_CAN_XAC_NHAN";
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

const xuLyNgayCong = async (id_ky_cong: string) => {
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
  const [approvedOtAdjustments, approvedOtRequests, holidays, specialRegimes] = await Promise.all([
    chamcongRepository.getDonBoSungCong({ id_ky_cong, trang_thai: "HR_ADJUSTED", loai_loi: "SAI_OT" }),
    chamcongRepository.getDonOt({ id_ky_cong, trang_thai: "APPROVED" }),
    chamcongRepository.getHolidays({ nam: kyCong.nam, tu_ngay: dauThang(kyCong.thang, kyCong.nam), den_ngay: cuoiThang(kyCong.thang, kyCong.nam) }),
    chamcongRepository.getSpecialRegimes({ tu_ngay: dauThang(kyCong.thang, kyCong.nam), den_ngay: cuoiThang(kyCong.thang, kyCong.nam) }),
  ]);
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
        ),
      );
    }
  }
  await chamcongRepository.upsertNgayCongMany(rows);
  return rows.length;
};

const sinhBangCongThang = async (id_ky_cong: string, trangThai = "GENERATED") => {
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
    const maternityDays = days.filter(
      (item: any) => String(item.trang_thai || "").includes("THAI_SAN") && !["T7", "CN"].includes(item.thu),
    ).length;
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
      so_lan_di_muon: days.filter((item: any) => Number(item.so_phut_di_muon) > 0).length,
      tong_phut_di_muon: days.reduce((sum: number, item: any) => sum + Number(item.so_phut_di_muon || 0), 0),
      so_lan_ve_som: days.filter((item: any) => Number(item.so_phut_ve_som) > 0).length,
      tong_phut_ve_som: days.reduce((sum: number, item: any) => sum + Number(item.so_phut_ve_som || 0), 0),
      so_gio_ot_thuc_te: Number(days.reduce((sum: number, item: any) => sum + Number(item.so_gio_ot_thuc_te || 0), 0).toFixed(2)),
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

const getAllBang = async (filters: any = {}) => {
  const id = filters.id_ky_cong || (filters.thang && filters.nam ? idKyCong(Number(filters.thang), Number(filters.nam)) : undefined);
  if (id) return (await chamcongRepository.getBangCongThang({ id_ky_cong: id })).map(chamcongMapper.toBangCongResponse);
  return (await chamcongRepository.getKyCong(filters)).map(chamcongMapper.toKyCongResponse);
};

const getBangDetail = async (id: string, filters: any = {}) => {
  const kyCong = await chamcongRepository.getKyCongById(id);
  if (!kyCong) throw new Error("KY_CONG_NOT_FOUND");
  const [ngay_cong, bang_cong_thang] = await Promise.all([
    chamcongRepository.getNgayCong({ id_ky_cong: id, cccd_nv: filters.cccd_nv }),
    chamcongRepository.getBangCongThang({ id_ky_cong: id, cccd_nv: filters.cccd_nv }),
  ]);
  return {
    ...chamcongMapper.toKyCongResponse(kyCong),
    ngay_cong: ngay_cong.map(chamcongMapper.toNgayCongResponse),
    bang_cong_thang: bang_cong_thang.map(chamcongMapper.toBangCongResponse),
  };
};

const createBang = async (body: any, user: any = {}) => {
  const { thang, nam, soNgayCongChuan, ngayChotCong } = chamcongValidation.validateCreateBang(body);
  const exists = await chamcongRepository.getKyCongByMonth(thang, nam);
  const [openPeriod, latestPeriod] = await Promise.all([
    chamcongRepository.getOpenKyCong(),
    chamcongRepository.getLatestKyCong(),
  ]);
  if (openPeriod) throw new Error("CON_KY_CONG_DANG_MO");
  if (latestPeriod) {
    const expected = nextMonth(Number(latestPeriod.thang), Number(latestPeriod.nam));
    if (thang !== expected.thang || nam !== expected.nam) {
      throw new Error("KY_CONG_PHAI_LA_THANG_KE_TIEP");
    }
  }
  if (exists && exists.trang_thai !== "CHUA_MO") throw new Error("DUPLICATE_KY_CONG");
  if (exists?.trang_thai === "CHUA_MO") {
    const activated = await chamcongRepository.updateKyCong(exists.id_ky_cong, {
      so_ngay_cong_chuan: soNgayCongChuan,
      ngay_chot_cong: ngayChotCong,
      trang_thai: "OPEN",
      mo_luc: new Date(),
      dong_luc: null,
      cccd_hr_tao: user?.cccd,
      cccd_nguoi_chot: null,
      ghi_chu: body.ghi_chu ?? exists.ghi_chu,
    });
    await chamcongRepository.attachDonOtToPeriod(
      activated.id_ky_cong,
      dauThang(thang, nam),
      new Date(Date.UTC(nam, thang, 1)),
    );
    await xuLyNgayCong(activated.id_ky_cong);
    await sinhBangCongThang(activated.id_ky_cong, "DRAFT");
    return chamcongMapper.toKyCongResponse(activated);
  }
  const data = await chamcongRepository.createKyCong({
    id_ky_cong: body.id_ky_cong || idKyCong(thang, nam),
    thang,
    nam,
    so_ngay_cong_chuan: soNgayCongChuan,
    ngay_chot_cong: ngayChotCong,
    trang_thai: "OPEN",
    cccd_hr_tao: user?.cccd,
    ghi_chu: body.ghi_chu,
  });
  await chamcongRepository.attachDonOtToPeriod(
    data.id_ky_cong,
    dauThang(thang, nam),
    new Date(Date.UTC(nam, thang, 1)),
  );
  await xuLyNgayCong(data.id_ky_cong);
  await sinhBangCongThang(data.id_ky_cong, "DRAFT");
  return chamcongMapper.toKyCongResponse(data);
};

const sendBang = async (id: string) => {
  await assertKyCongOpen(id);
  await xuLyNgayCong(id);
  await sinhBangCongThang(id, "DRAFT");
  const data = await chamcongRepository.getKyCongById(id);
  return chamcongMapper.toKyCongResponse(data);
};

const lockBang = async (id: string, cccdNguoiChot?: string | null) => {
  const kyCong = await assertKyCongOpen(id);
  if (!daDenNgayChot(kyCong)) throw new Error("CHUA_DEN_NGAY_CHOT_CONG");
  const monthlyRows = await chamcongRepository.getBangCongThang({ id_ky_cong: id });
  if (!monthlyRows.length) throw new Error("CHUA_CO_BANG_CONG_THANG");
  await xuLyNgayCong(id);
  await sinhBangCongThang(id, "LOCKED");
  await chamcongRepository.updateBangCongThangMany(
    { id_ky_cong: id, xac_nhan_nhan_vien: "CHO_XAC_NHAN" },
    { xac_nhan_nhan_vien: "KHONG_XAC_NHAN_DUNG_HAN", ngay_xac_nhan_nhan_vien: null },
  );
  await chamcongRepository.updateBangCongThangMany(
    { id_ky_cong: id, xac_nhan_truong_phong: "CHO_TRUONG_PHONG_XAC_NHAN" },
    {
      xac_nhan_truong_phong: "KHONG_XAC_NHAN_DUNG_HAN",
      cccd_truong_phong_xac_nhan: null,
      ngay_xac_nhan_truong_phong: null,
    },
  );
  const data = await chamcongRepository.updateKyCong(kyCong.id_ky_cong, {
    trang_thai: "CLOSED",
    dong_luc: new Date(),
    cccd_nguoi_chot: cccdNguoiChot || null,
  });
  return chamcongMapper.toKyCongResponse(data);
};

const hrLockBang = (id: string, user: any = {}) => lockBang(id, user?.cccd);

const autoLockDueBang = async () => {
  const openPeriods = await chamcongRepository.getOpenKyCongList();
  const duePeriods = openPeriods.filter((kyCong: any) => daDenNgayChot(kyCong));
  const locked = [];
  for (const kyCong of duePeriods) {
    try {
      locked.push(await lockBang(kyCong.id_ky_cong, null));
    } catch (error: any) {
      if (error?.message !== "KY_CONG_CLOSED") throw error;
    }
  }
  return locked;
};

let attendanceSchedulerStarted = false;
const startAttendanceScheduler = () => {
  if (attendanceSchedulerStarted) return;
  attendanceSchedulerStarted = true;
  autoLockDueBang().catch((error) => console.error("auto lock attendance failed", error));
  setInterval(() => {
    autoLockDueBang().catch((error) => console.error("auto lock attendance failed", error));
  }, 60 * 60 * 1000);
};

const getMyAttendance = async (user: any, filters: any = {}) => {
  const id = filters.id_ky_cong || (filters.thang && filters.nam ? idKyCong(Number(filters.thang), Number(filters.nam)) : undefined);
  return (await chamcongRepository.getNgayCong({ id_ky_cong: id, cccd_nv: user.cccd })).map(chamcongMapper.toNgayCongResponse);
};

const toLogResponse = (log: any) => ({
  ...log,
  ngay_log: log?.ngay_log ? ngayKey(new Date(log.ngay_log)) : log?.ngay_log,
});

const getMyLogs = async (user: any, filters: any = {}) => {
  return (
    await chamcongRepository.getLogs({
      ...normalizeDateFilters(filters),
      cccd_nv: user.cccd,
    })
  ).map(toLogResponse);
};

const createLog = async (body: any, user: any) => {
  chamcongValidation.validateLog(body);
  const time = body.gio_log || (body.thoi_gian ? gioTuPhut(new Date(body.thoi_gian).getHours() * 60 + new Date(body.thoi_gian).getMinutes()) : gioTuPhut(new Date().getHours() * 60 + new Date().getMinutes()));
  const date = body.ngay_log ? new Date(body.ngay_log) : body.thoi_gian ? new Date(body.thoi_gian) : new Date();
  const created = await chamcongRepository.createLog({
    id_log_cham_cong: maTuTang("LCC", await chamcongRepository.countLogs()),
    cccd_nv: user.cccd,
    ngay_log: date,
    gio_log: time,
    loai_log: body.loai_log,
    nguon_cham_cong: body.nguon_cham_cong || body.nguon || "MOBILE_APP",
    ma_thiet_bi: body.ma_thiet_bi || body.device_id,
    dia_diem: body.dia_diem,
    ghi_chu: body.ghi_chu,
  });
  const periodId = idKyCong(date.getMonth() + 1, date.getFullYear());
  const kyCong = await chamcongRepository.getKyCongById(periodId);
  if (kyCong?.trang_thai === "OPEN") {
    await xuLyNgayCong(periodId);
    await sinhBangCongThang(periodId, "DRAFT");
  }
  return created;
};

const normalizeDateFilters = (filters: any = {}) => {
  const thang = filters.thang ? Number(filters.thang) : undefined;
  const nam = filters.nam ? Number(filters.nam) : undefined;
  return {
    ...filters,
    ...(thang && nam ? { tu_ngay: dauThang(thang, nam), den_ngay: cuoiThang(thang, nam) } : {}),
    ...(filters.tu_ngay ? { tu_ngay: new Date(String(filters.tu_ngay)) } : {}),
    ...(filters.den_ngay ? { den_ngay: new Date(String(filters.den_ngay)) } : {}),
  };
};

const getHrLogs = async (filters: any = {}) =>
  (await chamcongRepository.getLogs(normalizeDateFilters(filters))).map(toLogResponse);

const getHrNgayCong = async (filters: any = {}) =>
  (await chamcongRepository.getNgayCong(normalizeDateFilters(filters))).map(chamcongMapper.toNgayCongResponse);

const getHrDonBoSungCong = async (filters: any = {}) => chamcongRepository.getDonBoSungCong(normalizeDateFilters(filters));

const getHrDonOt = async (filters: any = {}) => chamcongRepository.getDonOt(normalizeDateFilters(filters));
const getMyDonOt = async (user: any, filters: any = {}) =>
  chamcongRepository.getDonOt({
    ...normalizeDateFilters(filters),
    cccd_nv: user.cccd,
  });

const caLamViecFields = [
  "ten_ca",
  "gio_bat_dau",
  "gio_ket_thuc",
  "gio_bat_dau_nghi_trua",
  "gio_ket_thuc_nghi_trua",
  "gio_bat_dau_nua_sang",
  "gio_ket_thuc_nua_sang",
  "gio_bat_dau_nua_chieu",
  "gio_ket_thuc_nua_chieu",
  "so_gio_nghi_trua",
  "so_gio_chuan",
  "nguong_tinh_mot_cong",
  "nguong_tinh_nua_cong",
  "so_phut_cho_phep_di_muon",
  "trang_thai",
  "ghi_chu",
];

const buildCaLamViecData = (body: any, includeId = false) => {
  const data: any = {};
  if (includeId) data.ma_ca = String(body.ma_ca).trim().toUpperCase();
  for (const field of caLamViecFields) {
    if (body[field] !== undefined) data[field] = body[field];
  }
  return data;
};

const getCaLamViec = async (filters: any = {}) => chamcongRepository.getCaLamViec(filters);

const createCaLamViec = async (body: any) => {
  chamcongValidation.validateCaLamViec(body);
  return chamcongRepository.createCaLamViec(buildCaLamViecData(body, true));
};

const updateCaLamViec = async (maCa: string, body: any) => {
  chamcongValidation.validateCaLamViec(body, true);
  const current = await chamcongRepository.getCaLamViecById(maCa);
  if (!current) throw new Error("CA_LAM_VIEC_NOT_FOUND");
  return chamcongRepository.updateCaLamViec(maCa, buildCaLamViecData(body));
};

const hrAdjustNgayCong = async (id: string, body: any, user: any = {}) => {
  chamcongValidation.validateDieuChinhNgayCong(body);
  const current = await chamcongRepository.getNgayCongById(id);
  if (!current) throw new Error("NGAY_CONG_NOT_FOUND");
  await assertKyCongOpen(current.id_ky_cong);

  const data: any = {};
  const allowedFields = [
    "trang_thai",
    "gio_vao_dau_tien",
    "gio_ra_cuoi_cung",
    "so_gio_thuc_te",
    "gia_tri_ngay_cong",
    "so_phut_di_muon",
    "so_phut_ve_som",
    "so_gio_ot_thuc_te",
    "ghi_chu",
  ];
  for (const field of allowedFields) {
    if (body[field] !== undefined) data[field] = body[field];
  }
  if (Object.keys(data).length === 0) throw new Error("NO_ADJUSTMENT_DATA");

  const before = ngayCongSnapshot(current);
  const updated = await chamcongRepository.updateNgayCong(id, data);
  if (body.id_don_bo_sung_cong) {
    await chamcongRepository.updateDonBoSungCong(String(body.id_don_bo_sung_cong), {
      trang_thai: "HR_ADJUSTED",
      phan_hoi_hr: body.phan_hoi_hr || body.phan_hoi || body.ly_do,
      cccd_hr_xu_ly: user?.cccd,
      ngay_hr_xu_ly: new Date(),
    });
  }
  await chamcongRepository.createLichSuDieuChinhCong({
    id_lich_su: maTuTang("LSCC", (await chamcongRepository.getLichSuDieuChinhCong()).length, 18),
    id_ngay_cong: id,
    cccd_nv: current.cccd_nv,
    cccd_nguoi_dieu_chinh: user?.cccd,
    id_don_bo_sung_cong: body.id_don_bo_sung_cong,
    loai_dieu_chinh: body.loai_dieu_chinh || "HR_DIEU_CHINH",
    truoc_dieu_chinh: before,
    sau_dieu_chinh: ngayCongSnapshot(updated),
    ly_do: String(body.ly_do).trim(),
  });
  await chamcongRepository.updateBangCongThangMany(
    { id_ky_cong: current.id_ky_cong, cccd_nv: current.cccd_nv },
    {
      xac_nhan_nhan_vien: "CHO_XAC_NHAN",
      ngay_xac_nhan_nhan_vien: null,
      xac_nhan_truong_phong: "CHO_TRUONG_PHONG_XAC_NHAN",
      cccd_truong_phong_xac_nhan: null,
      ngay_xac_nhan_truong_phong: null,
    },
  );
  await sinhBangCongThang(current.id_ky_cong, "DRAFT");
  return chamcongMapper.toNgayCongResponse(updated);
};

const getLichSuDieuChinhCong = async (filters: any = {}) =>
  chamcongRepository.getLichSuDieuChinhCong(filters);

const createNgoaiLe = async (body: any, user: any) => {
  chamcongValidation.validateNgoaiLe(body);
  const ngay = new Date(body.ngay);
  const id_ky_cong = idKyCong(ngay.getMonth() + 1, ngay.getFullYear());
  await assertKyCongOpen(id_ky_cong);
  const current = await chamcongRepository.getDonBoSungCong({ id_ky_cong, cccd_nv: user.cccd });
  if (current.length >= 3) throw new Error("VUOT_GIOI_HAN_BO_SUNG_CONG");
  const employee = await chamcongRepository.getNhanVienWithAccount(user.cccd);
  if (!employee) throw new Error("NHAN_VIEN_NOT_FOUND");
  const idPb = getNhanSu(employee)?.id_pban_moi;
  const departmentCandidates = idPb
    ? await chamcongRepository.findApproverCandidates({ id_pb: idPb, excludeCccd: user.cccd })
    : [];
  const manager = departmentCandidates.find((item: any) => isManagerLike(item));
  const created = await chamcongRepository.createDonBoSungCong({
    id_don_bo_sung_cong: maTuTang("BSC", await chamcongRepository.countDonBoSungCong()),
    id_ky_cong,
    cccd_nv: user.cccd,
    ngay,
    loai_loi: body.loai_loi || body.loai,
    gio_de_xuat: body.gio_de_xuat || body.gio_bo_sung,
    gio_vao_de_xuat: body.gio_vao_de_xuat,
    gio_ra_de_xuat: body.gio_ra_de_xuat,
    gia_tri_ngay_cong_de_xuat: body.gia_tri_ngay_cong_de_xuat,
    so_gio_ot_de_xuat: body.so_gio_ot_de_xuat,
    trang_thai_de_xuat: body.trang_thai_de_xuat,
    tep_dinh_kem: body.tep_dinh_kem,
    ly_do: String(body.ly_do || body.noi_dung).trim(),
    trang_thai: "PENDING",
    cap_duyet: "TRUONG_PHONG",
    cccd_nguoi_duyet: manager?.cccd || null,
  });
  await chamcongRepository.updateBangCongThangMany(
    { id_ky_cong, cccd_nv: user.cccd },
    {
      xac_nhan_nhan_vien: "CO_YEU_CAU_BO_SUNG",
      ngay_xac_nhan_nhan_vien: null,
      xac_nhan_truong_phong: "CHO_TRUONG_PHONG_XAC_NHAN",
      cccd_truong_phong_xac_nhan: null,
      ngay_xac_nhan_truong_phong: null,
    },
  );
  return created;
};

const resolveNgoaiLe = async (id: string, body: any, user: any) => {
  chamcongValidation.validateXuLyNgoaiLe(body);
  const current = (await chamcongRepository.getDonBoSungCong({})).find(
    (item: any) => item.id_don_bo_sung_cong === id,
  );
  if (!current) throw new Error("DON_BO_SUNG_CONG_NOT_FOUND");
  await assertKyCongOpen(current.id_ky_cong);
  const don = await chamcongRepository.updateDonBoSungCong(id, {
    trang_thai: body.trang_thai === "RESOLVED" ? "APPROVED" : "REJECTED",
    phan_hoi: body.phan_hoi,
    cccd_nguoi_duyet: user.cccd,
    ngay_duyet: new Date(),
  });
  if (don.trang_thai === "REJECTED") {
    await chamcongRepository.updateBangCongThangMany(
      { id_ky_cong: don.id_ky_cong, cccd_nv: don.cccd_nv },
      { xac_nhan_nhan_vien: "CHO_XAC_NHAN", ngay_xac_nhan_nhan_vien: null },
    );
  }
  return don;
};

const normalizeRoleText = (value: any) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const getEmployeeRoleText = (employee: any, user?: any) =>
  normalizeRoleText(user?.role || employee?.tai_khoan?.vai_tro?.ten_vai_tro || employee?.quyet_dinh_nhan_su?.[0]?.chuc_vu?.ten_chuc_vu);

const isManagerLike = (employee: any, user?: any) => {
  const roleText = getEmployeeRoleText(employee, user);
  const positionText = normalizeRoleText(employee?.quyet_dinh_nhan_su?.[0]?.chuc_vu?.ten_chuc_vu);
  return roleText.includes("truong phong") || roleText.includes("manager") || positionText.includes("truong phong");
};

const isDirectorOrHrLike = (employee: any) => {
  const roleText = getEmployeeRoleText(employee);
  const positionText = normalizeRoleText(employee?.quyet_dinh_nhan_su?.[0]?.chuc_vu?.ten_chuc_vu);
  return (
    roleText.includes("giam doc") ||
    roleText.includes("director") ||
    roleText.includes("admin") ||
    roleText.includes("hr") ||
    positionText.includes("giam doc")
  );
};

const resolveOtApprover = async (user: any) => {
  const employee = await chamcongRepository.getNhanVienWithAccount(user.cccd);
  if (!employee) throw new Error("NHAN_VIEN_NOT_FOUND");
  const nhanSu = getNhanSu(employee);
  const idPb = nhanSu?.id_pban_moi;

  if (isManagerLike(employee, user)) {
    const directors = await chamcongRepository.findApproverCandidates({ excludeCccd: user.cccd });
    const approver = directors.find(isDirectorOrHrLike);
    return { employee, cap_duyet: "GIAM_DOC", cccd_nguoi_duyet: approver?.cccd || null };
  }

  const departmentCandidates = idPb ? await chamcongRepository.findApproverCandidates({ id_pb: idPb, excludeCccd: user.cccd }) : [];
  const manager = departmentCandidates.find((item: any) => isManagerLike(item));
  return { employee, cap_duyet: "TRUONG_PHONG", cccd_nguoi_duyet: manager?.cccd || null };
};

const createOt = async (body: any, user: any) => {
  chamcongValidation.validateDonOt(body);
  const ngay = new Date(body.ngay);
  const id_ky_cong = idKyCong(ngay.getUTCMonth() + 1, ngay.getUTCFullYear());
  const period = await chamcongRepository.getKyCongById(id_ky_cong);
  const approver = await resolveOtApprover(user);
  return chamcongRepository.createDonOt({
    id_don_ot: maTuTang("DOT", await chamcongRepository.countDonOt()),
    id_ky_cong: period ? id_ky_cong : null,
    cccd_nv: user.cccd,
    ngay,
    gio_bat_dau: body.gio_bat_dau,
    gio_ket_thuc: body.gio_ket_thuc,
    so_gio_dang_ky: soGio(body.gio_bat_dau, body.gio_ket_thuc),
    ly_do: body.ly_do,
    trang_thai: "PENDING",
    cap_duyet: approver.cap_duyet,
    cccd_nguoi_duyet: body.cccd_nguoi_duyet || approver.cccd_nguoi_duyet,
  });
};

const resolveOt = async (id: string, body: any, user: any) => {
  const don = (await chamcongRepository.getDonOt({})).find((item: any) => item.id_don_ot === id);
  if (!don) throw new Error("DON_OT_NOT_FOUND");
  const roleText = normalizeRoleText(user?.role);
  const isPrivileged = roleText.includes("hr") || roleText.includes("admin") || roleText.includes("giam doc") || roleText.includes("director");
  if (!isPrivileged && don.cccd_nguoi_duyet && don.cccd_nguoi_duyet !== user.cccd) {
    throw new Error("FORBIDDEN");
  }
  const data = await chamcongRepository.updateDonOt(id, {
    trang_thai: ["APPROVED", "RESOLVED"].includes(body.trang_thai) ? "APPROVED" : "REJECTED",
    phan_hoi: body.phan_hoi,
    cccd_nguoi_duyet: user.cccd,
    ngay_duyet: new Date(),
  });
  if (don.id_ky_cong) {
    const period = await chamcongRepository.getKyCongById(don.id_ky_cong);
    if (period?.trang_thai === "OPEN") {
      await xuLyNgayCong(don.id_ky_cong);
      await sinhBangCongThang(don.id_ky_cong, "DRAFT");
    }
  }
  return data;
};

const getMyMonthlyAttendance = async (user: any, filters: any = {}) => {
  const id = filters.id_ky_cong || (filters.thang && filters.nam ? idKyCong(Number(filters.thang), Number(filters.nam)) : undefined);
  return (await chamcongRepository.getBangCongThang({ id_ky_cong: id, cccd_nv: user.cccd })).map(chamcongMapper.toBangCongResponse);
};

const confirmEmployee = async (id: string, user: any) => {
  const bangCong = await chamcongRepository.getBangCongThangById(id);
  if (!bangCong || bangCong.cccd_nv !== user.cccd) throw new Error("BANG_CONG_THANG_NOT_FOUND");
  await assertKyCongOpen(bangCong.id_ky_cong);
  if (bangCong.xac_nhan_nhan_vien === "DA_XAC_NHAN") return chamcongMapper.toBangCongResponse(bangCong);
  if (bangCong.xac_nhan_nhan_vien === "CO_YEU_CAU_BO_SUNG") {
    throw new Error("CON_YEU_CAU_BO_SUNG_CONG");
  }
  const pending = await chamcongRepository.countEmployeePendingAttendanceRequests(bangCong.id_ky_cong, user.cccd);
  if (pending.reduce((sum: number, count: number) => sum + count, 0) > 0) {
    throw new Error("CON_DON_CA_NHAN_CHUA_XU_LY");
  }
  return chamcongMapper.toBangCongResponse(
    await chamcongRepository.updateBangCongThang(id, {
      xac_nhan_nhan_vien: "DA_XAC_NHAN",
      ngay_xac_nhan_nhan_vien: new Date(),
      xac_nhan_truong_phong: "CHO_TRUONG_PHONG_XAC_NHAN",
      cccd_truong_phong_xac_nhan: null,
      ngay_xac_nhan_truong_phong: null,
    }),
  );
};
const createDispute = async (_id: string, body: any, user: any) => createNgoaiLe(body, user);
const getManagerDepartment = async (user: any) => {
  const manager = await chamcongRepository.getNhanVienWithAccount(user.cccd);
  const idPb = getNhanSu(manager)?.id_pban_moi;
  if (!idPb) throw new Error("MANAGER_DEPARTMENT_NOT_FOUND");
  return idPb;
};

const getManagerDetails = async (user: any, filters: any = {}) => {
  const idPb = await getManagerDepartment(user);
  const id = filters.id_ky_cong || (filters.thang && filters.nam ? idKyCong(Number(filters.thang), Number(filters.nam)) : undefined);
  const bangCong = await chamcongRepository.getBangCongThang({ id_ky_cong: id, id_pb: idPb });
  const employeeIds = bangCong.map((item: any) => item.cccd_nv);
  const ngayCong = id
    ? (await chamcongRepository.getNgayCong({ id_ky_cong: id })).filter((item: any) => employeeIds.includes(item.cccd_nv))
    : [];
  return {
    id_pb: idPb,
    bang_cong_thang: bangCong.map(chamcongMapper.toBangCongResponse),
    ngay_cong: ngayCong.map(chamcongMapper.toNgayCongResponse),
  };
};
const getManagerDisputes = async (user: any, filters: any = {}) => {
  const idPb = await getManagerDepartment(user);
  const departmentRows = await chamcongRepository.getBangCongThang({
    id_ky_cong: filters.id_ky_cong,
    id_pb: idPb,
  });
  const employeeIds = departmentRows.map((item: any) => item.cccd_nv);
  if (!employeeIds.length) return [];
  return chamcongRepository.getDonBoSungCong({
    ...normalizeDateFilters(filters),
    cccd_nv_in: employeeIds,
  });
};
const getManagerNgoaiLe = getManagerDisputes;
const getManagerDonOt = async (user: any, filters: any = {}) =>
  chamcongRepository.getDonOt({ ...normalizeDateFilters(filters), cccd_nguoi_duyet: user.cccd });
const getBoardDonOt = async (_user: any, filters: any = {}) =>
  chamcongRepository.getDonOt({
    ...normalizeDateFilters(filters),
    cap_duyet: "GIAM_DOC",
  });
const resolveDispute = resolveNgoaiLe;
const managerLockDepartment = async (id: string, user: any) => {
  const kyCong = await assertKyCongOpen(id);
  const idPb = await getManagerDepartment(user);
  let rows = await chamcongRepository.getBangCongThang({ id_ky_cong: id, id_pb: idPb });
  if (!rows.length) throw new Error("BANG_CONG_PHONG_BAN_NOT_FOUND");

  const employeeIds = rows.map((item: any) => item.cccd_nv);
  const pending = await chamcongRepository.countDepartmentPendingAttendanceRequests(id, employeeIds);
  if (pending.reduce((sum: number, count: number) => sum + count, 0) > 0) {
    throw new Error("CON_DON_PHONG_BAN_CHUA_XU_LY");
  }
  if (rows.some((item: any) => item.xac_nhan_nhan_vien === "CO_YEU_CAU_BO_SUNG")) {
    throw new Error("CON_YEU_CAU_BO_SUNG_CONG");
  }

  const closingDay = Math.min(Number(kyCong.ngay_chot_cong), thangNgay(kyCong.thang, kyCong.nam));
  const closingDate = new Date(kyCong.nam, kyCong.thang - 1, closingDay, 0, 0, 0, 0);
  const waitingRows = rows.filter((item: any) => item.xac_nhan_nhan_vien === "CHO_XAC_NHAN");
  if (waitingRows.length && new Date() < closingDate) {
    throw new Error("CON_NHAN_VIEN_CHUA_XAC_NHAN");
  }
  if (waitingRows.length) {
    await chamcongRepository.updateBangCongThangMany(
      { id_bang_cong_thang: { in: waitingRows.map((item: any) => item.id_bang_cong_thang) } },
      { xac_nhan_nhan_vien: "KHONG_XAC_NHAN_DUNG_HAN", ngay_xac_nhan_nhan_vien: null },
    );
  }

  await chamcongRepository.updateBangCongThangMany(
    { id_ky_cong: id, id_pb: idPb },
    {
      xac_nhan_truong_phong: "TRUONG_PHONG_DA_XAC_NHAN",
      cccd_truong_phong_xac_nhan: user.cccd,
      ngay_xac_nhan_truong_phong: new Date(),
    },
  );
  rows = await chamcongRepository.getBangCongThang({ id_ky_cong: id, id_pb: idPb });
  return rows.map(chamcongMapper.toBangCongResponse);
};

export const chamcongService = {
  getAllBang,
  getHrLogs,
  getHrNgayCong,
  getHrDonBoSungCong,
  getHrDonOt,
  getMyDonOt,
  getCaLamViec,
  createCaLamViec,
  updateCaLamViec,
  getBangDetail,
  createBang,
  sendBang,
  hrLockBang,
  autoLockDueBang,
  startAttendanceScheduler,
  getMyAttendance,
  getMyMonthlyAttendance,
  getMyLogs,
  createLog,
  createNgoaiLe,
  confirmEmployee,
  createDispute,
  getManagerDetails,
  getManagerDisputes,
  getManagerNgoaiLe,
  getManagerDonOt,
  getBoardDonOt,
  resolveNgoaiLe,
  resolveDispute,
  managerLockDepartment,
  createOt,
  resolveOt,
  xuLyNgayCong,
  sinhBangCongThang,
  hrAdjustNgayCong,
  getLichSuDieuChinhCong,
};

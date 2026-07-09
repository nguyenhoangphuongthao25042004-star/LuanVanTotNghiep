import { chamcongMapper } from "../../mapper/chamcongMapper";
import { chamcongRepository } from "../../repositories/chamcongRepository";
import { chamcongValidation } from "../../validations/chamcongValidation";
import { ngayCongSnapshot, sinhBangCongThang, xuLyNgayCong } from "./attendanceEngineService";
import {
  assertKyCongOpen,
  cuoiThang,
  daDenNgayChot,
  dauThang,
  getManagerDepartment,
  gioTuPhut,
  idKyCong,
  maTuTang,
  nextMonth,
  ngayKey,
  normalizeDateFilters,
  thangNgay,
} from "./chamcongShared";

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
    const activated = await chamcongRepository.createOrActivateKyCongWithOt({
      id_ky_cong: exists.id_ky_cong,
      isActivation: true,
      kyCongData: {
        so_ngay_cong_chuan: soNgayCongChuan,
        ngay_chot_cong: ngayChotCong,
        trang_thai: "OPEN",
        mo_luc: new Date(),
        dong_luc: null,
        cccd_hr_tao: user?.cccd,
        cccd_nguoi_chot: null,
        ghi_chu: body.ghi_chu ?? exists.ghi_chu,
      },
      otRangeFrom: dauThang(thang, nam),
      otRangeTo: new Date(Date.UTC(nam, thang, 1)),
    });
    await xuLyNgayCong(activated.id_ky_cong);
    await sinhBangCongThang(activated.id_ky_cong, "DRAFT");
    return chamcongMapper.toKyCongResponse(activated);
  }
  const data = await chamcongRepository.createOrActivateKyCongWithOt({
    id_ky_cong: body.id_ky_cong || idKyCong(thang, nam),
    isActivation: false,
    kyCongData: {
      id_ky_cong: body.id_ky_cong || idKyCong(thang, nam),
      thang,
      nam,
      so_ngay_cong_chuan: soNgayCongChuan,
      ngay_chot_cong: ngayChotCong,
      trang_thai: "OPEN",
      cccd_hr_tao: user?.cccd,
      ghi_chu: body.ghi_chu,
    },
    otRangeFrom: dauThang(thang, nam),
    otRangeTo: new Date(Date.UTC(nam, thang, 1)),
  });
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
  const data = await chamcongRepository.lockKyCongTransactional({
    id_ky_cong: kyCong.id_ky_cong,
    kyCongUpdateData: {
      trang_thai: "CLOSED",
      dong_luc: new Date(),
      cccd_nguoi_chot: cccdNguoiChot || null,
    },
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
    id_log_cham_cong: maTuTang("LCC", await chamcongRepository.getMaxLogSeq()),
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

const hrCreateManualLog = async (body: any, user: any) => {
  chamcongValidation.validateManualLog(body);
  const employee = await chamcongRepository.getNhanVien(String(body.cccd_nv));
  if (!employee) throw new Error("NHAN_VIEN_NOT_FOUND");
  const date = new Date(body.ngay_log);
  const created = await chamcongRepository.createLog({
    id_log_cham_cong: maTuTang("LCC", await chamcongRepository.getMaxLogSeq()),
    cccd_nv: String(body.cccd_nv),
    ngay_log: date,
    gio_log: body.gio_log,
    loai_log: body.loai_log,
    nguon_cham_cong: "MANUAL_ADJUSTMENT",
    ma_thiet_bi: body.ma_thiet_bi || null,
    dia_diem: body.dia_diem || null,
    ghi_chu: body.ghi_chu || `Nhap thu cong boi HR (${user?.cccd || "HR"})`,
  });
  const periodId = idKyCong(date.getMonth() + 1, date.getFullYear());
  const kyCong = await chamcongRepository.getKyCongById(periodId);
  if (kyCong?.trang_thai === "OPEN") {
    await xuLyNgayCong(periodId);
    await sinhBangCongThang(periodId, "DRAFT");
  }
  return created;
};

const importLogs = async (body: any, user: any) => {
  chamcongValidation.validateImportLogs(body);
  const employeeCache = new Map<string, any>();
  let logCounter = await chamcongRepository.getMaxLogSeq();
  const rows = [];
  const affectedPeriods = new Set<string>();
  for (const item of body.items) {
    const cccd_nv = String(item.cccd_nv);
    if (!employeeCache.has(cccd_nv)) {
      employeeCache.set(cccd_nv, await chamcongRepository.getNhanVien(cccd_nv));
    }
    if (!employeeCache.get(cccd_nv)) throw new Error("NHAN_VIEN_NOT_FOUND");
    const date = new Date(item.ngay_log);
    logCounter += 1;
    rows.push({
      id_log_cham_cong: maTuTang("LCC", logCounter - 1),
      cccd_nv,
      ngay_log: date,
      gio_log: item.gio_log,
      loai_log: item.loai_log,
      nguon_cham_cong: "MANUAL_ADJUSTMENT",
      ma_thiet_bi: item.ma_thiet_bi || null,
      dia_diem: item.dia_diem || null,
      ghi_chu: item.ghi_chu || `Import cham cong boi HR (${user?.cccd || "HR"})`,
    });
    affectedPeriods.add(idKyCong(date.getMonth() + 1, date.getFullYear()));
  }
  await chamcongRepository.createLogsMany(rows);
  for (const periodId of affectedPeriods) {
    const kyCong = await chamcongRepository.getKyCongById(periodId);
    if (kyCong?.trang_thai === "OPEN") {
      await xuLyNgayCong(periodId);
      await sinhBangCongThang(periodId, "DRAFT");
    }
  }
  return { tong_so_log: rows.length, cac_ky_cong_anh_huong: Array.from(affectedPeriods) };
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
  const after = ngayCongSnapshot({ ...current, ...data });
  const updated = await chamcongRepository.adjustNgayCongWithHistory({
    id_ngay_cong: id,
    ngayCongData: data,
    donBoSungCongUpdate: body.id_don_bo_sung_cong
      ? {
          id: String(body.id_don_bo_sung_cong),
          data: {
            trang_thai: "HR_ADJUSTED",
            phan_hoi_hr: body.phan_hoi_hr || body.phan_hoi || body.ly_do,
            cccd_hr_xu_ly: user?.cccd,
            ngay_hr_xu_ly: new Date(),
          },
        }
      : null,
    lichSuData: {
      id_lich_su: maTuTang("LSCC", await chamcongRepository.getMaxLichSuDieuChinhCongSeq(), 18),
      id_ngay_cong: id,
      cccd_nv: current.cccd_nv,
      cccd_nguoi_dieu_chinh: user?.cccd,
      id_don_bo_sung_cong: body.id_don_bo_sung_cong,
      loai_dieu_chinh: body.loai_dieu_chinh || "HR_DIEU_CHINH",
      truoc_dieu_chinh: before,
      sau_dieu_chinh: after,
      ly_do: String(body.ly_do).trim(),
    },
    bangCongFilter: { id_ky_cong: current.id_ky_cong, cccd_nv: current.cccd_nv },
    bangCongResetData: {
      xac_nhan_nhan_vien: "CHO_XAC_NHAN",
      ngay_xac_nhan_nhan_vien: null,
      xac_nhan_truong_phong: "CHO_TRUONG_PHONG_XAC_NHAN",
      cccd_truong_phong_xac_nhan: null,
      ngay_xac_nhan_truong_phong: null,
    },
  });
  await sinhBangCongThang(current.id_ky_cong, "DRAFT");
  return chamcongMapper.toNgayCongResponse(updated);
};

const hrAdjustNgayCongBatch = async (body: any, user: any) => {
  chamcongValidation.validateDieuChinhNgayCongBatch(body);
  const succeeded: any[] = [];
  const failed: any[] = [];
  for (const item of body.items) {
    try {
      const data = await hrAdjustNgayCong(String(item.id_ngay_cong), item, user);
      succeeded.push(data);
    } catch (error: any) {
      failed.push({ id_ngay_cong: item.id_ngay_cong, error: error.message || "Co loi xay ra" });
    }
  }
  return { succeeded, failed };
};

const getLichSuDieuChinhCong = async (filters: any = {}) =>
  chamcongRepository.getLichSuDieuChinhCong(filters);

const getHrLogs = async (filters: any = {}) =>
  (await chamcongRepository.getLogs(normalizeDateFilters(filters))).map(toLogResponse);

const getHrNgayCong = async (filters: any = {}) =>
  (await chamcongRepository.getNgayCong(normalizeDateFilters(filters))).map(chamcongMapper.toNgayCongResponse);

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

export {
  getAllBang,
  getBangDetail,
  createBang,
  sendBang,
  lockBang,
  hrLockBang,
  autoLockDueBang,
  startAttendanceScheduler,
  getMyAttendance,
  getMyLogs,
  createLog,
  hrCreateManualLog,
  importLogs,
  hrAdjustNgayCong,
  hrAdjustNgayCongBatch,
  getLichSuDieuChinhCong,
  getHrLogs,
  getHrNgayCong,
  getMyMonthlyAttendance,
  confirmEmployee,
  getManagerDetails,
  managerLockDepartment,
};

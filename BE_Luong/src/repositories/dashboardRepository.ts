import { prisma } from "../config/prisma";

const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

const getEmployeeOverviewData = async (probationDays: number) => {
  const today = startOfDay(new Date());
  const probationSince = new Date(today);
  probationSince.setDate(probationSince.getDate() - probationDays);

  const [
    totalEmployees,
    resignedEmployees,
    probationEmployees,
    maternityEmployees,
    wfhToday,
    businessTripToday,
  ] = await Promise.all([
    prisma.nhan_vien.count(),
    prisma.nhan_vien.count({
      where: { ngay_nghi_viec: { lte: today } },
    }),
    prisma.nhan_vien.count({
      where: {
        ngay_vao_lam: { gte: probationSince },
        OR: [{ ngay_nghi_viec: null }, { ngay_nghi_viec: { gt: today } }],
      },
    }),
    prisma.don_nghi_phep.findMany({
      where: {
        trang_thai: "DA_DUYET",
        tu_ngay: { lte: today },
        den_ngay: { gte: today },
        loai_nghi_phep: { ma_loai: "THAI_SAN" },
      },
      distinct: ["cccd_nv"],
      select: { cccd_nv: true },
    }),
    prisma.ngay_cong.findMany({
      where: { ngay: today, trang_thai: "WFH" },
      distinct: ["cccd_nv"],
      select: { cccd_nv: true },
    }),
    prisma.ngay_cong.findMany({
      where: {
        ngay: today,
        trang_thai: { in: ["CONG_TAC", "CONG_TAC_NUA_NGAY"] },
      },
      distinct: ["cccd_nv"],
      select: { cccd_nv: true },
    }),
  ]);

  return {
    totalEmployees,
    activeEmployees: totalEmployees - resignedEmployees,
    resignedEmployees,
    probationEmployees,
    maternityEmployees: maternityEmployees.length,
    wfhToday: wfhToday.length,
    businessTripToday: businessTripToday.length,
  };
};

const getCurrentKyCong = async () => {
  return prisma.ky_cong.findFirst({
    where: { trang_thai: "OPEN" },
    orderBy: [{ nam: "desc" }, { thang: "desc" }],
  });
};

const getRecentKyCong = async (take: number) => {
  return prisma.ky_cong.findMany({
    orderBy: [{ nam: "desc" }, { thang: "desc" }],
    take,
  });
};

const getAttendanceOverviewData = async () => {
  const today = startOfDay(new Date());
  const currentKyCong = await getCurrentKyCong();

  const [
    onTime,
    late,
    earlyLeave,
    missingCheckInOut,
    otToday,
    pendingAdjustments,
    pendingConfirmations,
  ] = await Promise.all([
    prisma.ngay_cong.count({
      where: {
        ngay: today,
        trang_thai: "DI_LAM",
        so_phut_di_muon: 0,
        so_phut_ve_som: 0,
      },
    }),
    prisma.ngay_cong.count({
      where: { ngay: today, so_phut_di_muon: { gt: 0 } },
    }),
    prisma.ngay_cong.count({
      where: { ngay: today, so_phut_ve_som: { gt: 0 } },
    }),
    prisma.ngay_cong.count({
      where: {
        ngay: today,
        trang_thai: { in: ["DI_LAM", "CHUA_XU_LY"] },
        OR: [{ gio_vao_dau_tien: null }, { gio_ra_cuoi_cung: null }],
      },
    }),
    prisma.ngay_cong.count({
      where: { ngay: today, so_gio_ot_thuc_te: { gt: 0 } },
    }),
    prisma.don_bo_sung_cong.count({ where: { trang_thai: "PENDING" } }),
    currentKyCong
      ? prisma.bang_cong_thang.count({
          where: {
            id_ky_cong: currentKyCong.id_ky_cong,
            OR: [
              { xac_nhan_nhan_vien: "CHO_XAC_NHAN" },
              { xac_nhan_truong_phong: "CHO_TRUONG_PHONG_XAC_NHAN" },
            ],
          },
        })
      : 0,
  ]);

  return {
    onTime,
    late,
    earlyLeave,
    missingCheckInOut,
    otToday,
    pendingAdjustments,
    pendingConfirmations,
  };
};

const getLeaveOverviewData = async (year: number) => {
  const from = new Date(year, 0, 1);
  const to = new Date(year + 1, 0, 1);

  const [pendingManager, pendingHR, approved, rejected, byType] =
    await Promise.all([
      prisma.don_nghi_phep.count({ where: { trang_thai: "CHO_DUYET" } }),
      prisma.don_nghi_phep.count({ where: { trang_thai: "CHO_HR_DUYET" } }),
      prisma.don_nghi_phep.count({
        where: { trang_thai: "DA_DUYET", tu_ngay: { gte: from, lt: to } },
      }),
      prisma.don_nghi_phep.count({
        where: { trang_thai: "TU_CHOI", tu_ngay: { gte: from, lt: to } },
      }),
      prisma.don_nghi_phep.groupBy({
        by: ["id_loai_nghi"],
        where: { trang_thai: "DA_DUYET", tu_ngay: { gte: from, lt: to } },
        _count: { _all: true },
      }),
    ]);

  const leaveTypes = await prisma.loai_nghi_phep.findMany({
    select: { id_loai_nghi: true, ma_loai: true },
  });
  const maLoaiById = new Map(leaveTypes.map((t) => [t.id_loai_nghi, t.ma_loai]));

  const countByMaLoai = (maLoai: string) =>
    byType
      .filter((row) => maLoaiById.get(row.id_loai_nghi) === maLoai)
      .reduce((sum, row) => sum + row._count._all, 0);

  return {
    pendingManagerApproval: pendingManager,
    pendingHrApproval: pendingHR,
    approved,
    rejected,
    sickLeave: countByMaLoai("OM_DAU"),
    maternityLeave: countByMaLoai("THAI_SAN"),
    personalLeave: countByMaLoai("KHONG_LUONG"),
    annualLeave: countByMaLoai("NAM"),
  };
};

const getEvaluationOverviewData = async () => {
  const activePeriod = await prisma.ky_danh_gia_nang_luc.findFirst({
    where: { trang_thai: "OPEN" },
    orderBy: { ngay_bat_dau: "desc" },
  });

  if (!activePeriod) {
    return {
      activePeriod: null,
      waitingEmployee: 0,
      waitingManager: 0,
      published: 0,
    };
  }

  const grouped = await prisma.phieu_danh_gia_nang_luc.groupBy({
    by: ["trang_thai"],
    where: { id_ky: activePeriod.id },
    _count: { _all: true },
  });

  const countOf = (status: string) =>
    grouped.find((row) => row.trang_thai === status)?._count._all || 0;

  return {
    activePeriod: {
      id: activePeriod.id,
      ten_ky: activePeriod.ten_ky,
      ngay_bat_dau: activePeriod.ngay_bat_dau,
      ngay_ket_thuc: activePeriod.ngay_ket_thuc,
    },
    waitingEmployee: countOf("WAITING_EMPLOYEE"),
    waitingManager: countOf("WAITING_MANAGER"),
    published: countOf("PUBLISHED"),
  };
};

const getPayrollOverviewData = async () => {
  const currentPeriod = await prisma.ky_luong.findFirst({
    orderBy: [{ nam: "desc" }, { thang: "desc" }],
  });

  const grouped = await prisma.ky_luong.groupBy({
    by: ["trang_thai"],
    _count: { _all: true },
  });

  const countOf = (...statuses: string[]) =>
    grouped
      .filter((row) => statuses.includes(row.trang_thai))
      .reduce((sum, row) => sum + row._count._all, 0);

  return {
    currentPeriod: currentPeriod
      ? {
          id_ky_luong: currentPeriod.id_ky_luong,
          thang: currentPeriod.thang,
          nam: currentPeriod.nam,
          ten_ky_luong: currentPeriod.ten_ky_luong,
          trang_thai: currentPeriod.trang_thai,
        }
      : null,
    draft: countOf("DRAFT", "GENERATED"),
    sent: countOf("SENT"),
    waitingEmployeeFeedback: countOf("EMPLOYEE_REVIEWING", "ADJUSTED"),
    locked: countOf("LOCKED"),
  };
};

const getEmployeesByDepartmentChart = async () => {
  const departments = await prisma.phong_ban.findMany({
    where: { trang_thai: "hoat_dong" },
    select: { id_pb: true, ten_pb: true },
  });

  const decisions = await prisma.quyet_dinh_nhan_su.findMany({
    where: { trang_thai: "HIEU_LUC", id_pban_moi: { not: null } },
    distinct: ["cccd"],
    select: { cccd: true, id_pban_moi: true },
  });

  const countByDept = new Map<string, number>();
  for (const row of decisions) {
    if (!row.id_pban_moi) continue;
    countByDept.set(row.id_pban_moi, (countByDept.get(row.id_pban_moi) || 0) + 1);
  }

  return departments.map((dept) => ({
    department: dept.ten_pb,
    employees: countByDept.get(dept.id_pb) || 0,
  }));
};

const getAttendanceByMonthChart = async (months: number) => {
  const periods = await getRecentKyCong(months);
  const ordered = [...periods].reverse();

  const rows = await Promise.all(
    ordered.map(async (period) => {
      const aggregate = await prisma.bang_cong_thang.aggregate({
        where: { id_ky_cong: period.id_ky_cong },
        _sum: {
          so_ngay_cong_thuc_te: true,
          so_lan_di_muon: true,
          so_gio_ot_thuc_te: true,
        },
      });

      return {
        thang: period.thang,
        nam: period.nam,
        soNgayCongThucTe: Number(aggregate._sum.so_ngay_cong_thuc_te || 0),
        soLanDiMuon: Number(aggregate._sum.so_lan_di_muon || 0),
        soGioOt: Number(aggregate._sum.so_gio_ot_thuc_te || 0),
      };
    }),
  );

  return rows;
};

const getLeaveByMonthChart = async (months: number) => {
  const today = startOfDay(new Date());
  const from = new Date(today.getFullYear(), today.getMonth() - (months - 1), 1);

  const requests = await prisma.don_nghi_phep.findMany({
    where: { trang_thai: "DA_DUYET", tu_ngay: { gte: from } },
    select: { tu_ngay: true },
  });

  const buckets = new Map<string, number>();
  for (let i = 0; i < months; i += 1) {
    const d = new Date(from.getFullYear(), from.getMonth() + i, 1);
    buckets.set(`${d.getFullYear()}-${d.getMonth() + 1}`, 0);
  }
  for (const req of requests) {
    const key = `${req.tu_ngay.getFullYear()}-${req.tu_ngay.getMonth() + 1}`;
    if (buckets.has(key)) {
      buckets.set(key, (buckets.get(key) || 0) + 1);
    }
  }

  return Array.from(buckets.entries()).map(([key, count]) => {
    const [nam, thang] = key.split("-").map(Number);
    return { thang, nam, soDonNghiPhep: count };
  });
};

const getPayrollCostByMonthChart = async (months: number) => {
  const periods = await prisma.ky_luong.findMany({
    orderBy: [{ nam: "desc" }, { thang: "desc" }],
    take: months,
  });
  const ordered = [...periods].reverse();

  const rows = await Promise.all(
    ordered.map(async (period) => {
      const aggregate = await prisma.phieu_luong.aggregate({
        where: { id_ky_luong: period.id_ky_luong },
        _sum: { tong_thu_nhap: true },
      });

      return {
        thang: period.thang,
        nam: period.nam,
        tongChiPhiLuong: Number(aggregate._sum.tong_thu_nhap || 0),
      };
    }),
  );

  return rows;
};

const getKpiAverageByDepartmentChart = async (periodsBack: number) => {
  const recentPeriods = await prisma.ky_danh_gia_nang_luc.findMany({
    orderBy: [{ ngay_bat_dau: "desc" }],
    take: periodsBack,
    select: { id: true },
  });
  const periodIds = recentPeriods.map((p) => p.id);
  if (periodIds.length === 0) return [];

  const [phieuRows, danhSachRows, departments] = await Promise.all([
    prisma.phieu_danh_gia_nang_luc.findMany({
      where: { id_ky: { in: periodIds }, diem_cuoi_cung: { not: null } },
      select: { id_ky: true, cccd_nv: true, diem_cuoi_cung: true },
    }),
    prisma.danh_sach_nv_danh_gia_nang_luc.findMany({
      where: { id_ky: { in: periodIds } },
      select: { id_ky: true, cccd_nv: true, id_pb_snapshot: true },
    }),
    prisma.phong_ban.findMany({ select: { id_pb: true, ten_pb: true } }),
  ]);

  const deptNameById = new Map(departments.map((d) => [d.id_pb, d.ten_pb]));
  const deptByKyAndCccd = new Map(
    danhSachRows.map((row) => [`${row.id_ky}|${row.cccd_nv}`, row.id_pb_snapshot]),
  );

  const scoresByDept = new Map<string, number[]>();
  for (const phieu of phieuRows) {
    const idPb = deptByKyAndCccd.get(`${phieu.id_ky}|${phieu.cccd_nv}`);
    if (!idPb) continue;
    const deptName = deptNameById.get(idPb) || idPb;
    const score = Number(phieu.diem_cuoi_cung);
    if (!scoresByDept.has(deptName)) scoresByDept.set(deptName, []);
    scoresByDept.get(deptName)!.push(score);
  }

  return Array.from(scoresByDept.entries()).map(([department, scores]) => ({
    department,
    kpiAverage:
      scores.length > 0
        ? Number((scores.reduce((sum, s) => sum + s, 0) / scores.length).toFixed(2))
        : 0,
  }));
};

export const dashboardRepository = {
  getEmployeeOverviewData,
  getAttendanceOverviewData,
  getLeaveOverviewData,
  getEvaluationOverviewData,
  getPayrollOverviewData,
  getEmployeesByDepartmentChart,
  getAttendanceByMonthChart,
  getLeaveByMonthChart,
  getPayrollCostByMonthChart,
  getKpiAverageByDepartmentChart,
};

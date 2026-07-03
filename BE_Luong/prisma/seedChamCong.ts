import { chamcongService } from "../src/services/chamcongService";

const ngayKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const idKyCong = (thang: number, nam: number) => `${nam}-${String(thang).padStart(2, "0")}`;
const ymd = (nam: number, thang: number, ngay: number) => new Date(Date.UTC(nam, thang - 1, ngay, 12));
const hmDate = (nam: number, thang: number, ngay: number, gio: string) => {
  const [h, m] = gio.split(":").map(Number);
  return new Date(Date.UTC(nam, thang - 1, ngay, h, m, 0));
};

const logId = (prefix: string, employeeIndex: number, thang: number, day: number, seq: number) =>
  `${prefix}${String(thang).padStart(2, "0")}${String(employeeIndex + 1).padStart(2, "0")}${String(day).padStart(2, "0")}${seq}`.padEnd(18, "0").slice(0, 18);

const faceLogId = (employeeIndex: number, thang: number, day: number, seq: number) =>
  logId("LCCF", employeeIndex, thang, day, seq);

const nhatKyId = (employeeIndex: number, thang: number, day: number, seq: number) =>
  `NKF${String(thang).padStart(2, "0")}${String(employeeIndex + 1).padStart(2, "0")}${String(day).padStart(2, "0")}${seq}`.padEnd(22, "0").slice(0, 22);

const idHoSoFace = (cccd: string) => `HSKM${cccd.slice(-6)}`;
const currentNhanSu = (employee: any) => employee.quyet_dinh_nhan_su?.[0];

const logFace = (employee: any, index: number, nam: number, thang: number, day: number, seq: number, gio: string, device = "FACE-KIOSK-01") => {
  const log = {
    id_log_cham_cong: faceLogId(index, thang, day, seq),
    cccd_nv: employee.cccd,
    ngay_log: ymd(nam, thang, day),
    gio_log: gio,
    loai_log: "FACE_SCAN",
    nguon_cham_cong: "FACE_AI",
    ma_thiet_bi: device,
    dia_diem: "Cong ty",
    ghi_chu: "Seed FACE_SCAN tu may cham cong",
  };
  return {
    log,
    nhatKy: {
      id_nhat_ky: nhatKyId(index, thang, day, seq),
      cccd_nv: employee.cccd,
      thoi_gian_nhan_dien: hmDate(nam, thang, day, gio),
      do_tin_cay: 0.96,
      ket_qua: "THANH_CONG",
      anh_chup: `captures/${employee.cccd}/${nam}-${String(thang).padStart(2, "0")}-${String(day).padStart(2, "0")}-${seq}.jpg`,
      ma_thiet_bi: device,
      nguon_sync: seq % 2 === 0 ? "OFFLINE_SYNC" : "ONLINE",
      ma_su_kien_thiet_bi: `${device}-${employee.cccd}-${ngayKey(ymd(nam, thang, day))}-${seq}`,
      id_log_cham_cong: log.id_log_cham_cong,
    },
  };
};

const addFacePair = (rows: any[], faceRows: any[], employee: any, index: number, nam: number, thang: number, day: number, inTime?: string, outTime?: string, device?: string) => {
  if (inTime) {
    const data = logFace(employee, index, nam, thang, day, 1, inTime, device);
    rows.push(data.log);
    faceRows.push(data.nhatKy);
  }
  if (outTime) {
    const data = logFace(employee, index, nam, thang, day, 2, outTime, device);
    rows.push(data.log);
    faceRows.push(data.nhatKy);
  }
};

const findLeaveType = async (prisma: any, keywords: string[]) => {
  const types = await prisma.loai_nghi_phep.findMany({ where: { trang_thai: "HOAT_DONG" } });
  return (
    types.find((item: any) => keywords.some((key) => String(item.ma_loai || "").toUpperCase().includes(key))) ||
    types.find((item: any) => keywords.some((key) => String(item.ten_loai || "").toUpperCase().includes(key))) ||
    types[0]
  );
};

const seedFaceProfiles = async (prisma: any, employees: any[]) => {
  await prisma.ho_so_khuon_mat.createMany({
    data: employees.map((employee) => ({
      id_ho_so: idHoSoFace(employee.cccd),
      cccd_nv: employee.cccd,
      tep_embedding: `faces/${employee.cccd}/embedding.npz`,
      anh_dai_dien: `faces/${employee.cccd}/profile.jpg`,
      ngay_dang_ky: ymd(2026, 5, 28),
      ngay_cap_nhat: ymd(2026, 5, 28),
      trang_thai: "DA_DANG_KY",
      ma_khuon_mat: `FACE-${employee.cccd}`,
      ma_thiet_bi_dang_ky: "FACE-KIOSK-01",
      lan_dong_bo_cuoi: ymd(2026, 5, 28),
      ghi_chu: "Ho so khuon mat seed de test may cham cong",
    })),
    skipDuplicates: true,
  });
};

const seedWorkAssignments = async (prisma: any, employees: any[], from: Date) => {
  const caHanhChinh = {
    ten_ca: "Hanh chinh 08:00-17:00",
    gio_bat_dau: "08:00",
    gio_ket_thuc: "17:00",
    gio_bat_dau_nghi_trua: "12:00",
    gio_ket_thuc_nghi_trua: "13:00",
    gio_bat_dau_nua_sang: "08:00",
    gio_ket_thuc_nua_sang: "12:00",
    gio_bat_dau_nua_chieu: "13:00",
    gio_ket_thuc_nua_chieu: "17:00",
    so_gio_nghi_trua: 1,
    so_gio_chuan: 8,
    nguong_tinh_mot_cong: 8,
    nguong_tinh_nua_cong: 4,
    so_phut_cho_phep_di_muon: 0,
    trang_thai: "HOAT_DONG",
    ghi_chu: "Seed: 8h tinh 1 cong, 4h tinh 0.5 cong, duoi 4h tinh 0 cong",
  };
  await prisma.ca_lam_viec.upsert({
    where: { ma_ca: "HC" },
    update: caHanhChinh,
    create: { ma_ca: "HC", ...caHanhChinh },
  });

  await prisma.phan_ca_nhan_vien.createMany({
    data: employees.map((employee: any, index: number) => ({
      id_phan_ca: `PCNV${String(index + 1).padStart(14, "0")}`.slice(0, 18),
      cccd_nv: employee.cccd,
      ma_ca: "HC",
      id_pb: currentNhanSu(employee)?.id_pban_moi || null,
      tu_ngay: from,
      den_ngay: null,
      trang_thai: "HIEU_LUC",
    })),
    skipDuplicates: true,
  });
};

const seedSourceMonth = async (prisma: any, employees: any[], thang: number, nam: number, options: { includeRequests: boolean }) => {
  const from = ymd(nam, thang, 1);
  const to = ymd(nam, thang + 1, 0);
  await prisma.log_cham_cong.deleteMany({ where: { ngay_log: { gte: from, lte: to } } });
  await prisma.nhat_ky_nhan_dien_khuon_mat.deleteMany({ where: { thoi_gian_nhan_dien: { gte: from, lte: to } } });

  const rows: any[] = [];
  const faceRows: any[] = [];
  const normal = employees[0];
  const late = employees[1] || normal;
  const early = employees[2] || normal;
  const missingCheckout = employees[3] || normal;
  const halfMorningLeave = employees[4] || normal;
  const fullLeave = employees[5] || normal;
  const midMonthJoin = employees[6] || normal;
  const resignedMidMonth = employees[7] || normal;
  const otEmployee = employees[8] || normal;
  const singleScan = employees[9] || normal;

  for (let employeeIndex = 0; employeeIndex < employees.length; employeeIndex += 1) {
    const employee = employees[employeeIndex];
    for (let day = 1; day <= to.getUTCDate(); day += 1) {
      const date = ymd(nam, thang, day);
      if ([0, 6].includes(date.getUTCDay())) continue;
      if (day === 12) continue; // ngay nghi le seed
      if (employee.cccd === midMonthJoin.cccd && day < 16) continue;
      if (employee.cccd === resignedMidMonth.cccd && day > 15) {
        if (day === 20) addFacePair(rows, faceRows, employee, employeeIndex, nam, thang, day, "08:00", "17:00");
        continue;
      }

      let inTime = "08:00";
      let outTime: string | undefined = "17:00";
      if (employee.cccd === late.cccd && day === 1) {
        inTime = "08:30";
        outTime = "17:30";
      }
      if (employee.cccd === early.cccd && day === 1) {
        inTime = "08:00";
        outTime = "16:30";
      }
      if (employee.cccd === missingCheckout.cccd && day === 1) {
        inTime = "08:00";
        outTime = undefined;
      }
      if (employee.cccd === halfMorningLeave.cccd && day === 3) {
        inTime = "13:00";
        outTime = "17:00";
      }
      if (employee.cccd === otEmployee.cccd && day === 5) {
        inTime = "08:00";
        outTime = "19:00";
      }
      if (employee.cccd === singleScan.cccd && day === 8) {
        inTime = "08:00";
        outTime = undefined;
      }
      addFacePair(rows, faceRows, employee, employeeIndex, nam, thang, day, inTime, outTime);
    }
  }

  await prisma.log_cham_cong.createMany({ data: rows, skipDuplicates: true });
  await prisma.nhat_ky_nhan_dien_khuon_mat.createMany({ data: faceRows, skipDuplicates: true });

  const paidLeave = await findLeaveType(prisma, ["PHEP", "NGHI_PHEP", "PHEP_NAM"]);
  const unpaidLeave = await findLeaveType(prisma, ["KHONG_LUONG"]);
  const leaveRows = [
    {
      id_don_nghi: `DN${String(nam).slice(-2)}${String(thang).padStart(2, "0")}001`,
      cccd_nv: halfMorningLeave.cccd,
      id_loai_nghi: paidLeave.id_loai_nghi,
      tu_ngay: ymd(nam, thang, 3),
      den_ngay: ymd(nam, thang, 3),
      so_ngay_yeu_cau: 0.5,
      so_ngay_duyet: 0.5,
      buoi_nghi: "SANG",
      ly_do: "Seed: nghi nua ngay buoi sang, chieu co quet mat",
      nguoi_duyet: employees[0].cccd,
      ngay_duyet: ymd(nam, thang, 2),
      trang_thai: "DA_DUYET",
    },
    {
      id_don_nghi: `DN${String(nam).slice(-2)}${String(thang).padStart(2, "0")}002`,
      cccd_nv: fullLeave.cccd,
      id_loai_nghi: unpaidLeave?.id_loai_nghi || paidLeave.id_loai_nghi,
      tu_ngay: ymd(nam, thang, 4),
      den_ngay: ymd(nam, thang, 4),
      so_ngay_yeu_cau: 1,
      so_ngay_duyet: 1,
      ly_do: "Seed: nghi ca ngay da duyet, du co log van uu tien don nghi",
      nguoi_duyet: employees[0].cccd,
      ngay_duyet: ymd(nam, thang, 2),
      trang_thai: "DA_DUYET",
    },
  ];
  await prisma.don_nghi_phep.createMany({ data: leaveRows, skipDuplicates: true });

  await prisma.ngay_nghi_le.upsert({
    where: { id_ngay_nghi: `LE${nam}${String(thang).padStart(2, "0")}`.slice(0, 10) },
    update: {},
    create: {
      id_ngay_nghi: `LE${nam}${String(thang).padStart(2, "0")}`.slice(0, 10),
      ten_ngay_nghi: `Ngay nghi le seed thang ${String(thang).padStart(2, "0")}/${nam}`,
      ngay: ymd(nam, thang, 12),
      ngay_bat_dau: ymd(nam, thang, 12),
      ngay_ket_thuc: ymd(nam, thang, 12),
      so_ngay: 1,
      nam,
      huong_luong: true,
      trang_thai: "HOAT_DONG",
    },
  });

  if (options.includeRequests) {
    const id_ky_cong = idKyCong(thang, nam);
    await prisma.don_ot.createMany({
      data: [
        {
          id_don_ot: `DOT${nam}${String(thang).padStart(2, "0")}001`.slice(0, 18),
          id_ky_cong,
          cccd_nv: otEmployee.cccd,
          ngay: ymd(nam, thang, 5),
          gio_bat_dau: "16:00",
          gio_ket_thuc: "19:00",
          so_gio_dang_ky: 3,
          ly_do: "Seed: OT dang ky 16-19 nhung chi tinh sau 17:00",
          trang_thai: "APPROVED",
          cccd_nguoi_duyet: employees[0].cccd,
          ngay_duyet: ymd(nam, thang, 4),
        },
      ],
      skipDuplicates: true,
    });

    await prisma.don_bo_sung_cong.createMany({
      data: [
        {
          id_don_bo_sung_cong: `BSC${nam}${String(thang).padStart(2, "0")}01`.slice(0, 18),
          id_ky_cong,
          cccd_nv: missingCheckout.cccd,
          ngay: ymd(nam, thang, 1),
          loai_loi: "THIEU_CHECK_OUT",
          gio_de_xuat: "17:00",
          gio_ra_de_xuat: "17:00",
          ly_do: "Seed: quen quet ra, cho truong phong duyet roi HR dieu chinh",
          tep_dinh_kem: "evidence/quen-checkout.png",
          trang_thai: "PENDING",
        },
      ],
      skipDuplicates: true,
    });
  }
};

export const seedChamCong = async (prisma: any) => {
  const may = { thang: 5, nam: 2026 };
  const june = { thang: 6, nam: 2026 };
  const employees = await prisma.nhan_vien.findMany({
    where: {
      quyet_dinh_nhan_su: { some: { trang_thai: "HIEU_LUC" } },
    },
    include: {
      tai_khoan: { include: { vai_tro: true } },
      quyet_dinh_nhan_su: {
        where: { trang_thai: "HIEU_LUC" },
        orderBy: { ngay_hieu_luc: "desc" },
        take: 1,
        include: { phong_ban: true },
      },
    },
    orderBy: { ho_ten: "asc" },
  });
  if (!employees.length) return;

  const hr = employees.find((item: any) => String(item.tai_khoan?.vai_tro?.ten_vai_tro || "").toLowerCase() === "hr") || employees[0];
  const testEmployees = employees.slice(0, Math.min(employees.length, 12));
  for (const employee of employees) {
    await prisma.nhan_vien.update({
      where: { cccd: employee.cccd },
      data: { ngay_vao_lam: ymd(2025, 1, 1), ngay_nghi_viec: null, trang_thai: "DANG_LAM_VIEC" },
    });
  }
  await prisma.nv_doi_tuong.deleteMany({});

  await seedWorkAssignments(prisma, employees, ymd(2026, 5, 1));
  await seedFaceProfiles(prisma, testEmployees);

  if (testEmployees[6]) {
    await prisma.nhan_vien.update({
      where: { cccd: testEmployees[6].cccd },
      data: { ngay_vao_lam: ymd(2026, 6, 16), trang_thai: "DANG_LAM_VIEC" },
    });
  }
  if (testEmployees[7]) {
    await prisma.nhan_vien.update({
      where: { cccd: testEmployees[7].cccd },
      data: { ngay_nghi_viec: ymd(2026, 6, 15), trang_thai: "DANG_LAM_VIEC" },
    });
  }

  await seedSourceMonth(prisma, testEmployees, may.thang, may.nam, { includeRequests: false });
  await chamcongService.createBang(
    {
      thang: may.thang,
      nam: may.nam,
      so_ngay_cong_chuan: 22,
      ngay_chot_cong: Number(
        new Intl.DateTimeFormat("en-CA", {
          timeZone: "Asia/Ho_Chi_Minh",
          day: "2-digit",
        }).format(new Date()),
      ),
      ghi_chu: "Seed workflow: thang 05/2026 dang mo, san sang xac nhan va chot cong",
    },
    { cccd: hr.cccd },
  );
  await seedSourceMonth(prisma, testEmployees, may.thang, may.nam, { includeRequests: true });

  const maternityTarget = await prisma.doi_tuong_nghi_phep.findFirst({
    where: { ma_doi_tuong: "THAI_SAN", trang_thai: "HOAT_DONG" },
  });
  const maternityLeaveType = await prisma.loai_nghi_phep.findFirst({ where: { ma_loai: "THAI_SAN" } });
  const maternityEmployee = testEmployees.find((item: any) => item.gioi_tinh === false) || testEmployees[10] || testEmployees[0];
  if (maternityTarget && maternityLeaveType && maternityEmployee) {
    await prisma.don_nghi_phep.create({
      data: {
        id_don_nghi: "DN2605TS01",
        cccd_nv: maternityEmployee.cccd,
        id_loai_nghi: maternityLeaveType.id_loai_nghi,
        id_doi_tuong_nghi: maternityTarget.id_doi_tuong_nghi,
        tu_ngay: ymd(2026, 5, 1),
        den_ngay: ymd(2026, 6, 10),
        so_ngay_yeu_cau: 41,
        so_ngay_duyet: 41,
        tuoi_thai: 40,
        la_sinh_con: true,
        muc_huong_luong: "HUONG_BHXH",
        nhom_dieu_kien: "SINH_CON",
        ly_do: "Seed: nghi thai san de test cham cong va bang luong thang 5-6",
        cccd_nguoi_tao: hr.cccd,
        tao_thay: true,
        ly_do_tao_thay: "HR lap ho so thai san mau",
        nguoi_duyet: hr.cccd,
        ngay_duyet: ymd(2026, 4, 30),
        trang_thai: "DA_DUYET",
      },
    });
    await prisma.nv_doi_tuong.create({
      data: {
        id_nv_doi_tuong: "NVDTTS001",
        cccd_nv: maternityEmployee.cccd,
        id_doi_tuong_nghi: maternityTarget.id_doi_tuong_nghi,
        id_don_nghi: "DN2605TS01",
        ngay_bat_dau: ymd(2026, 5, 1),
        ngay_ket_thuc: ymd(2026, 6, 10),
        ghi_chu: "Seed: doi tuong thai san tu 01/05 den 10/06/2026",
        trang_thai: "HIEU_LUC",
      },
    });

    const allowanceType = await prisma.loai_phu_cap.findFirst({ orderBy: { id_loai_pc: "asc" } });
    if (allowanceType) {
      await prisma.doi_tuong_phu_cap.upsert({
        where: { id_doi_tuong: "DTPC_TS" },
        update: { id_doi_tuong_nghi: maternityTarget.id_doi_tuong_nghi },
        create: {
          id_doi_tuong: "DTPC_TS",
          id_doi_tuong_nghi: maternityTarget.id_doi_tuong_nghi,
          ten_doi_tuong: "Nhan vien dang nghi thai san",
          mo_ta: "Tu dong cap va thu hoi theo nv_doi_tuong",
          trang_thai: "HOAT_DONG",
        },
      });
      await prisma.phu_cap.upsert({
        where: { id_pc: "PCTS01" },
        update: {},
        create: {
          id_pc: "PCTS01",
          ten_pc: "Tro cap ho tro thai san",
          id_loai_pc: allowanceType.id_loai_pc,
          pham_vi_ap_dung: "DOI_TUONG",
          id_doi_tuong: "DTPC_TS",
          kieu_tinh: "SO_TIEN",
          gia_tri: 2000000,
          chu_ky_chi_tra: "HANG_THANG",
          co_tinh_thue: false,
          co_tinh_bhxh: false,
          mo_ta: "Seed: tro cap dac biet chi huong trong thoi gian thai san",
          trang_thai: "AP_DUNG",
        },
      });
    }
  }

  await chamcongService.xuLyNgayCong(idKyCong(may.thang, may.nam));
  await chamcongService.sinhBangCongThang(idKyCong(may.thang, may.nam), "DRAFT");

  await seedSourceMonth(prisma, testEmployees, june.thang, june.nam, { includeRequests: false });

  const summary = {
    ky_cong: await prisma.ky_cong.count(),
    ho_so_khuon_mat: await prisma.ho_so_khuon_mat.count(),
    nhat_ky_nhan_dien_khuon_mat: await prisma.nhat_ky_nhan_dien_khuon_mat.count(),
    log_cham_cong: await prisma.log_cham_cong.count(),
    ngay_cong: await prisma.ngay_cong.count(),
    bang_cong_thang: await prisma.bang_cong_thang.count(),
    don_bo_sung_cong: await prisma.don_bo_sung_cong.count(),
    don_ot: await prisma.don_ot.count(),
    ky_cong_dang_mo_de_test_chot: "2026-05",
    ky_cong_ke_tiep_sau_khi_chot: "2026-06",
    nhan_vien_thai_san: maternityEmployee?.cccd,
  };
  console.log(summary);
};

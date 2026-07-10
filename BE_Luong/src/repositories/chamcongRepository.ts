import { prisma } from "../config/prisma";

// String-orderBy on an id column only finds the true max when every id in the table shares the
// same zero-padded length. Legacy/demo rows with a differently-shaped id (letters, shorter
// numbers) can sort lexicographically ahead of the real max, get parsed as NaN -> 0, and cause
// the "next id" to collide with an id that already exists. Scanning all ids and taking the
// largest value that actually parses as a number is immune to that.
const maxNumericSuffix = async <T extends { findMany: (args: any) => Promise<any[]> }>(
  model: T,
  idField: string,
  prefix: string,
) => {
  const rows = await model.findMany({ select: { [idField]: true } });
  let max = 0;
  for (const row of rows) {
    const n = Number(String((row as any)[idField]).replace(new RegExp(`^${prefix}`), ""));
    if (Number.isFinite(n) && n > max) max = n;
  }
  return max;
};

const nhanSuHienTaiInclude = {
  quyet_dinh_nhan_su: {
    where: { trang_thai: "HIEU_LUC" },
    orderBy: { ngay_hieu_luc: "desc" as const },
    take: 1,
    include: { phong_ban: true, chuc_vu: true },
  },
};

const kyCongInclude = {
  hr_tao: true,
  nguoi_chot: true,
  _count: { select: { ngay_cong: true, bang_cong_thang: true } },
};

const ngayCongInclude = {
  ky_cong: true,
  nhan_vien: { include: nhanSuHienTaiInclude },
};

const donBoSungCongInclude = {
  ky_cong: true,
  nhan_vien: { include: nhanSuHienTaiInclude },
  nguoi_duyet: true,
};

const donOtInclude = {
  ky_cong: true,
  nhan_vien: { include: nhanSuHienTaiInclude },
  nguoi_duyet: true,
};

const bangCongInclude = {
  ky_cong: true,
  nhan_vien: { include: nhanSuHienTaiInclude },
};

const getKyCong = (filters: any = {}) =>
  prisma.ky_cong.findMany({
    where: {
      ...(filters.thang ? { thang: Number(filters.thang) } : {}),
      ...(filters.nam ? { nam: Number(filters.nam) } : {}),
      ...(filters.trang_thai ? { trang_thai: String(filters.trang_thai) } : {}),
    },
    include: kyCongInclude,
    orderBy: [{ nam: "desc" }, { thang: "desc" }],
  });

const getKyCongById = (id_ky_cong: string) =>
  prisma.ky_cong.findUnique({ where: { id_ky_cong }, include: kyCongInclude });

const getKyCongByMonth = (thang: number, nam: number) =>
  prisma.ky_cong.findUnique({
    where: { thang_nam: { thang, nam } },
    include: kyCongInclude,
  });

const getLatestKyCong = () =>
  prisma.ky_cong.findFirst({
    where: { trang_thai: { not: "CHUA_MO" } },
    include: kyCongInclude,
    orderBy: [{ nam: "desc" }, { thang: "desc" }],
  });

const getOpenKyCong = () =>
  prisma.ky_cong.findFirst({
    where: { trang_thai: "OPEN" },
    include: kyCongInclude,
    orderBy: [{ nam: "desc" }, { thang: "desc" }],
  });

const getOpenKyCongList = () =>
  prisma.ky_cong.findMany({
    where: { trang_thai: "OPEN" },
    include: kyCongInclude,
    orderBy: [{ nam: "asc" }, { thang: "asc" }],
  });

const countKyCong = () => prisma.ky_cong.count();

const createKyCong = (data: any) =>
  prisma.ky_cong.create({ data, include: kyCongInclude });

const updateKyCong = (id_ky_cong: string, data: any) =>
  prisma.ky_cong.update({ where: { id_ky_cong }, data, include: kyCongInclude });

/**
 * Tao moi (hoac kich hoat lai ky_cong dang CHUA_MO) + gan cac don_ot chua thuoc ky nao
 * vao ky moi trong MOT transaction — tranh ky_cong duoc tao/kich hoat nhung don_ot
 * lien quan khong duoc gan neu buoc sau that bai.
 */
const createOrActivateKyCongWithOt = (params: {
  id_ky_cong: string;
  isActivation: boolean;
  kyCongData: any;
  otRangeFrom: Date;
  otRangeTo: Date;
}) =>
  prisma.$transaction(async (tx) => {
    const kyCong = params.isActivation
      ? await tx.ky_cong.update({ where: { id_ky_cong: params.id_ky_cong }, data: params.kyCongData, include: kyCongInclude })
      : await tx.ky_cong.create({ data: params.kyCongData, include: kyCongInclude });

    await tx.don_ot.updateMany({
      where: { id_ky_cong: null, ngay: { gte: params.otRangeFrom, lt: params.otRangeTo } },
      data: { id_ky_cong: kyCong.id_ky_cong },
    });

    return kyCong;
  });

const getNhanVienDangLam = () =>
  prisma.nhan_vien.findMany({
    where: {
      quyet_dinh_nhan_su: { some: { trang_thai: "HIEU_LUC" } },
    },
    include: nhanSuHienTaiInclude,
    orderBy: { ho_ten: "asc" },
  });

const getNhanVien = (cccd: string) =>
  prisma.nhan_vien.findUnique({ where: { cccd }, include: nhanSuHienTaiInclude });

const getNhanVienWithAccount = (cccd: string) =>
  prisma.nhan_vien.findUnique({
    where: { cccd },
    include: {
      ...nhanSuHienTaiInclude,
      tai_khoan: { include: { vai_tro: true } },
    },
  });

const findApproverCandidates = (options: any = {}) =>
  prisma.nhan_vien.findMany({
    where: {
      ...(options.excludeCccd ? { cccd: { not: String(options.excludeCccd) } } : {}),
      ...(options.id_pb ? { quyet_dinh_nhan_su: { some: { trang_thai: "HIEU_LUC", id_pban_moi: String(options.id_pb) } } } : {}),
      ...(options.roles?.length
        ? {
            tai_khoan: {
              vai_tro: {
                ten_vai_tro: { in: options.roles },
              },
            },
          }
        : {}),
    },
    include: {
      ...nhanSuHienTaiInclude,
      tai_khoan: { include: { vai_tro: true } },
    },
    orderBy: { ho_ten: "asc" },
  });

const getCaMacDinh = () =>
  prisma.ca_lam_viec.findFirst({
    where: { trang_thai: "HOAT_DONG" },
    orderBy: { ma_ca: "asc" },
  });

const getCaLamViec = (filters: any = {}) =>
  prisma.ca_lam_viec.findMany({
    where: {
      ...(filters.trang_thai ? { trang_thai: String(filters.trang_thai) } : {}),
    },
    orderBy: [{ trang_thai: "asc" }, { ma_ca: "asc" }],
  });

const getCaLamViecById = (ma_ca: string) => prisma.ca_lam_viec.findUnique({ where: { ma_ca } });

const createCaLamViec = (data: any) => prisma.ca_lam_viec.create({ data });

const updateCaLamViec = (ma_ca: string, data: any) =>
  prisma.ca_lam_viec.update({ where: { ma_ca }, data });

const getPhanCaHieuLuc = (cccd_nv: string, ngay: Date) =>
  prisma.phan_ca_nhan_vien.findFirst({
    where: {
      cccd_nv,
      trang_thai: "HIEU_LUC",
      tu_ngay: { lte: ngay },
      OR: [{ den_ngay: null }, { den_ngay: { gte: ngay } }],
    },
    include: { ca_lam_viec: true },
    orderBy: { tu_ngay: "desc" },
  });

const getLogs = (filters: any = {}) =>
  prisma.log_cham_cong.findMany({
    where: {
      ...(filters.cccd_nv ? { cccd_nv: String(filters.cccd_nv) } : {}),
      ...(filters.loai_log ? { loai_log: String(filters.loai_log) } : {}),
      ...(filters.nguon_cham_cong ? { nguon_cham_cong: String(filters.nguon_cham_cong) } : {}),
      ...(filters.ma_thiet_bi ? { ma_thiet_bi: { contains: String(filters.ma_thiet_bi), mode: "insensitive" as const } } : {}),
      ...(filters.tu_ngay || filters.den_ngay
        ? {
            ngay_log: {
              ...(filters.tu_ngay ? { gte: filters.tu_ngay } : {}),
              ...(filters.den_ngay ? { lte: filters.den_ngay } : {}),
            },
          }
        : {}),
    },
    orderBy: [{ ngay_log: "desc" }, { gio_log: "desc" }, { created_at: "desc" }],
  });

const getHolidays = (filters: any = {}) =>
  prisma.ngay_nghi_le.findMany({
    where: {
      trang_thai: "HOAT_DONG",
      ...(filters.nam ? { nam: Number(filters.nam) } : {}),
      ...(filters.tu_ngay || filters.den_ngay
        ? {
            OR: [
              {
                ngay: {
                  ...(filters.tu_ngay ? { gte: filters.tu_ngay } : {}),
                  ...(filters.den_ngay ? { lte: filters.den_ngay } : {}),
                },
              },
              {
                ngay_bat_dau: {
                  ...(filters.den_ngay ? { lte: filters.den_ngay } : {}),
                },
                ngay_ket_thuc: {
                  ...(filters.tu_ngay ? { gte: filters.tu_ngay } : {}),
                },
              },
            ],
          }
        : {}),
    },
    orderBy: { ngay: "asc" },
  });

/** Cac cau_hinh_ot dang hieu luc tai 1 thoi diem — dung de lay he so tung loai OT + khung gio ban dem. */
const getActiveCauHinhOt = (date: Date) =>
  prisma.cau_hinh_ot.findMany({
    where: {
      trang_thai: "AP_DUNG",
      ngay_ap_dung: { lte: date },
      OR: [{ ngay_ket_thuc: null }, { ngay_ket_thuc: { gte: date } }],
    },
    orderBy: { ngay_ap_dung: "desc" },
  });

const getSpecialRegimes = (filters: any = {}) =>
  prisma.nv_doi_tuong.findMany({
    where: {
      trang_thai: "HIEU_LUC",
      ...(filters.cccd_nv ? { cccd_nv: String(filters.cccd_nv) } : {}),
      ...(filters.cccd_nv_in ? { cccd_nv: { in: filters.cccd_nv_in.map(String) } } : {}),
      ...(filters.tu_ngay || filters.den_ngay
        ? {
            ngay_bat_dau: { ...(filters.den_ngay ? { lte: filters.den_ngay } : {}) },
            OR: [{ ngay_ket_thuc: null }, { ngay_ket_thuc: { ...(filters.tu_ngay ? { gte: filters.tu_ngay } : {}) } }],
          }
        : {}),
    },
    include: { doi_tuong_nghi_phep: true, chinh_sach_nghi_phep: true },
  });

const countLogs = () => prisma.log_cham_cong.count();

// count()-based IDs collide once any rows are deleted (e.g. by a demo reset script): the
// counter shrinks below the highest number already used elsewhere in the table, and the next
// "new" id lands on a row that still exists. Deriving the next id from the current MAX instead
// of the row COUNT is immune to gaps left by deletions.
const getMaxLogSeq = () => maxNumericSuffix(prisma.log_cham_cong, "id_log_cham_cong", "LCC");

const createLog = (data: any) => prisma.log_cham_cong.create({ data });

const createLogsMany = (rows: any[]) => prisma.log_cham_cong.createMany({ data: rows });

const getLogById = (id_log_cham_cong: string) =>
  prisma.log_cham_cong.findUnique({ where: { id_log_cham_cong } });

const getNgayCong = (filters: any = {}) =>
  prisma.ngay_cong.findMany({
    where: {
      ...(filters.id_ky_cong ? { id_ky_cong: String(filters.id_ky_cong) } : {}),
      ...(filters.cccd_nv ? { cccd_nv: String(filters.cccd_nv) } : {}),
      ...(filters.trang_thai ? { trang_thai: String(filters.trang_thai) } : {}),
      ...(filters.tu_ngay || filters.den_ngay
        ? {
            ngay: {
              ...(filters.tu_ngay ? { gte: filters.tu_ngay } : {}),
              ...(filters.den_ngay ? { lte: filters.den_ngay } : {}),
            },
          }
        : {}),
    },
    include: ngayCongInclude,
    orderBy: [{ ngay: "asc" }, { cccd_nv: "asc" }],
  });

const getNgayCongById = (id_ngay_cong: string) =>
  prisma.ngay_cong.findUnique({
    where: { id_ngay_cong },
    include: ngayCongInclude,
  });

const updateNgayCong = (id_ngay_cong: string, data: any) =>
  prisma.ngay_cong.update({
    where: { id_ngay_cong },
    data,
    include: ngayCongInclude,
  });

const createLichSuDieuChinhCong = (data: any) =>
  prisma.lich_su_dieu_chinh_cong.create({
    data,
    include: {
      ngay_cong: true,
      nhan_vien: true,
      nguoi_dieu_chinh: true,
      don_bo_sung_cong: true,
    },
  });

/**
 * Gop dieu chinh ngay_cong + (tuy chon) cap nhat don_bo_sung_cong lien quan + ghi
 * lich_su_dieu_chinh_cong + reset xac nhan bang_cong_thang thanh MOT transaction —
 * tranh mat dong bo neu mot buoc that bai giua chung (truoc day la 4 lenh ghi rieng le).
 */
const adjustNgayCongWithHistory = (params: {
  id_ngay_cong: string;
  ngayCongData: any;
  donBoSungCongUpdate?: { id: string; data: any } | null;
  lichSuData: any;
  bangCongFilter: any;
  bangCongResetData: any;
}) =>
  prisma.$transaction(async (tx) => {
    const updated = await tx.ngay_cong.update({
      where: { id_ngay_cong: params.id_ngay_cong },
      data: params.ngayCongData,
      include: ngayCongInclude,
    });

    if (params.donBoSungCongUpdate) {
      await tx.don_bo_sung_cong.update({
        where: { id_don_bo_sung_cong: params.donBoSungCongUpdate.id },
        data: params.donBoSungCongUpdate.data,
      });
    }

    await tx.lich_su_dieu_chinh_cong.create({ data: params.lichSuData });

    await tx.bang_cong_thang.updateMany({
      where: params.bangCongFilter,
      data: params.bangCongResetData,
    });

    return updated;
  });

const getLichSuDieuChinhCong = (filters: any = {}) =>
  prisma.lich_su_dieu_chinh_cong.findMany({
    where: {
      ...(filters.id_ngay_cong ? { id_ngay_cong: String(filters.id_ngay_cong) } : {}),
      ...(filters.cccd_nv ? { cccd_nv: String(filters.cccd_nv) } : {}),
      ...(filters.id_ky_cong ? { ngay_cong: { id_ky_cong: String(filters.id_ky_cong) } } : {}),
    },
    include: {
      ngay_cong: true,
      nhan_vien: true,
      nguoi_dieu_chinh: true,
      don_bo_sung_cong: true,
    },
    orderBy: { thoi_gian_dieu_chinh: "desc" },
  });

const getMaxLichSuDieuChinhCongSeq = () =>
  maxNumericSuffix(prisma.lich_su_dieu_chinh_cong, "id_lich_su", "LSCC");

const upsertNgayCongMany = (rows: any[]) =>
  prisma.$transaction(
    rows.map((row) =>
      prisma.ngay_cong.upsert({
        where: { cccd_nv_ngay: { cccd_nv: row.cccd_nv, ngay: row.ngay } },
        update: row,
        create: row,
      }),
    ),
  );

const getDonBoSungCong = (filters: any = {}) =>
  prisma.don_bo_sung_cong.findMany({
    where: {
      ...(filters.id_ky_cong ? { id_ky_cong: String(filters.id_ky_cong) } : {}),
      ...(filters.cccd_nv ? { cccd_nv: String(filters.cccd_nv) } : {}),
      ...(filters.cccd_nguoi_duyet ? { cccd_nguoi_duyet: String(filters.cccd_nguoi_duyet) } : {}),
      ...(filters.cap_duyet ? { cap_duyet: String(filters.cap_duyet) } : {}),
      ...(filters.trang_thai ? { trang_thai: String(filters.trang_thai) } : {}),
      ...(filters.loai_loi ? { loai_loi: String(filters.loai_loi) } : {}),
      ...(filters.tu_ngay || filters.den_ngay
        ? {
            ngay: {
              ...(filters.tu_ngay ? { gte: filters.tu_ngay } : {}),
              ...(filters.den_ngay ? { lte: filters.den_ngay } : {}),
            },
          }
        : {}),
    },
    include: donBoSungCongInclude,
    orderBy: { created_at: "desc" },
  });

const countDonBoSungCong = () => prisma.don_bo_sung_cong.count();

const getMaxDonBoSungCongSeq = () =>
  maxNumericSuffix(prisma.don_bo_sung_cong, "id_don_bo_sung_cong", "BSC");

const createDonBoSungCong = (data: any) =>
  prisma.don_bo_sung_cong.create({ data, include: donBoSungCongInclude });

/** Tao don bo sung cong + reset trang thai xac nhan bang_cong_thang trong 1 transaction. */
const createNgoaiLeWithReset = (params: { donBoSungCongData: any; bangCongFilter: any; bangCongResetData: any }) =>
  prisma.$transaction(async (tx) => {
    const created = await tx.don_bo_sung_cong.create({
      data: params.donBoSungCongData,
      include: donBoSungCongInclude,
    });
    await tx.bang_cong_thang.updateMany({
      where: params.bangCongFilter,
      data: params.bangCongResetData,
    });
    return created;
  });

const updateDonBoSungCong = (id_don_bo_sung_cong: string, data: any) =>
  prisma.don_bo_sung_cong.update({
    where: { id_don_bo_sung_cong },
    data,
    include: donBoSungCongInclude,
  });

const getDonOt = (filters: any = {}) =>
  prisma.don_ot.findMany({
    where: {
      ...(filters.id_ky_cong ? { id_ky_cong: String(filters.id_ky_cong) } : {}),
      ...(filters.cccd_nv ? { cccd_nv: String(filters.cccd_nv) } : {}),
      ...(filters.cccd_nguoi_duyet ? { cccd_nguoi_duyet: String(filters.cccd_nguoi_duyet) } : {}),
      ...(filters.trang_thai ? { trang_thai: String(filters.trang_thai) } : {}),
      ...(filters.tu_ngay || filters.den_ngay
        ? {
            ngay: {
              ...(filters.tu_ngay ? { gte: filters.tu_ngay } : {}),
              ...(filters.den_ngay ? { lte: filters.den_ngay } : {}),
            },
          }
        : {}),
    },
    include: donOtInclude,
    orderBy: { created_at: "desc" },
  });

const countDonOt = () => prisma.don_ot.count();

const getMaxDonOtSeq = () => maxNumericSuffix(prisma.don_ot, "id_don_ot", "DOT");

const createDonOt = (data: any) => prisma.don_ot.create({ data, include: donOtInclude });

const updateDonOt = (id_don_ot: string, data: any) =>
  prisma.don_ot.update({ where: { id_don_ot }, data, include: donOtInclude });

const attachDonOtToPeriod = (id_ky_cong: string, from: Date, to: Date) =>
  prisma.don_ot.updateMany({
    where: {
      id_ky_cong: null,
      ngay: { gte: from, lt: to },
    },
    data: { id_ky_cong },
  });

const getLeaveApproved = (id_ky_cong: string, cccd_nv?: string) =>
  (() => {
    const [nam, thang] = id_ky_cong.split("-").map(Number);
    const from = new Date(Date.UTC(nam, thang - 1, 1, 12));
    const to = new Date(Date.UTC(nam, thang, 0, 12));
    return prisma.don_nghi_phep.findMany({
      where: {
        ...(cccd_nv ? { cccd_nv } : {}),
        trang_thai: { in: ["DA_DUYET", "APPROVED"] },
        tu_ngay: { lte: to },
        den_ngay: { gte: from },
      },
      include: { loai_nghi_phep: true, doi_tuong_nghi_phep: true },
    });
  })();

const upsertBangCongThangMany = (rows: any[]) =>
  prisma.$transaction(
    rows.map((row) =>
      prisma.bang_cong_thang.upsert({
        where: { id_ky_cong_cccd_nv: { id_ky_cong: row.id_ky_cong, cccd_nv: row.cccd_nv } },
        update: row,
        create: row,
      }),
    ),
  );

const getBangCongThang = (filters: any = {}) =>
  prisma.bang_cong_thang.findMany({
    where: {
      ...(filters.id_ky_cong ? { id_ky_cong: String(filters.id_ky_cong) } : {}),
      ...(filters.cccd_nv ? { cccd_nv: String(filters.cccd_nv) } : {}),
      ...(filters.id_pb ? { id_pb: String(filters.id_pb) } : {}),
      ...(filters.trang_thai ? { trang_thai: String(filters.trang_thai) } : {}),
    },
    include: bangCongInclude,
    orderBy: [{ id_ky_cong: "desc" }, { cccd_nv: "asc" }],
  });

const getBangCongThangById = (id_bang_cong_thang: string) =>
  prisma.bang_cong_thang.findUnique({
    where: { id_bang_cong_thang },
    include: bangCongInclude,
  });

const updateBangCongThang = (id_bang_cong_thang: string, data: any) =>
  prisma.bang_cong_thang.update({
    where: { id_bang_cong_thang },
    data,
    include: bangCongInclude,
  });

const updateBangCongThangMany = (where: any, data: any) =>
  prisma.bang_cong_thang.updateMany({ where, data });

/**
 * Chot ky cong: reset xac nhan nhan vien + xac nhan truong phong con "CHO_XAC_NHAN"
 * ve "KHONG_XAC_NHAN_DUNG_HAN" va chuyen ky_cong sang CLOSED trong MOT transaction —
 * tranh truong hop ky_cong da CLOSED nhung bang_cong_thang chua duoc reset dung (hoac nguoc lai)
 * neu mot buoc giua chung that bai.
 */
const lockKyCongTransactional = (params: {
  id_ky_cong: string;
  kyCongUpdateData: any;
}) =>
  prisma.$transaction(async (tx) => {
    await tx.bang_cong_thang.updateMany({
      where: { id_ky_cong: params.id_ky_cong, xac_nhan_nhan_vien: "CHO_XAC_NHAN" },
      data: { xac_nhan_nhan_vien: "KHONG_XAC_NHAN_DUNG_HAN", ngay_xac_nhan_nhan_vien: null },
    });
    await tx.bang_cong_thang.updateMany({
      where: { id_ky_cong: params.id_ky_cong, xac_nhan_truong_phong: "CHO_TRUONG_PHONG_XAC_NHAN" },
      data: {
        xac_nhan_truong_phong: "KHONG_XAC_NHAN_DUNG_HAN",
        cccd_truong_phong_xac_nhan: null,
        ngay_xac_nhan_truong_phong: null,
      },
    });
    return tx.ky_cong.update({
      where: { id_ky_cong: params.id_ky_cong },
      data: params.kyCongUpdateData,
      include: kyCongInclude,
    });
  });

const monthRangeFromPeriod = (id_ky_cong: string) => {
  const [nam, thang] = id_ky_cong.split("-").map(Number);
  return {
    from: new Date(Date.UTC(nam, thang - 1, 1, 12)),
    to: new Date(Date.UTC(nam, thang, 0, 12)),
  };
};

const countEmployeePendingAttendanceRequests = (id_ky_cong: string, cccd_nv: string) => {
  const { from, to } = monthRangeFromPeriod(id_ky_cong);
  return Promise.all([
    prisma.don_bo_sung_cong.count({
      where: { id_ky_cong, cccd_nv, trang_thai: { in: ["PENDING", "APPROVED"] } },
    }),
    prisma.don_ot.count({ where: { id_ky_cong, cccd_nv, trang_thai: "PENDING" } }),
    prisma.don_nghi_phep.count({
      where: {
        cccd_nv,
        trang_thai: { in: ["CHO_DUYET", "PENDING"] },
        AND: [{ tu_ngay: { lte: to } }, { den_ngay: { gte: from } }],
      },
    }),
  ]);
};

const countDepartmentPendingAttendanceRequests = (id_ky_cong: string, cccdNv: string[]) => {
  const { from, to } = monthRangeFromPeriod(id_ky_cong);
  return Promise.all([
    prisma.don_bo_sung_cong.count({
      where: { id_ky_cong, cccd_nv: { in: cccdNv }, trang_thai: { in: ["PENDING", "APPROVED"] } },
    }),
    prisma.don_ot.count({
      where: { id_ky_cong, cccd_nv: { in: cccdNv }, trang_thai: "PENDING" },
    }),
    prisma.don_nghi_phep.count({
      where: {
        cccd_nv: { in: cccdNv },
        trang_thai: { in: ["CHO_DUYET", "PENDING"] },
        AND: [{ tu_ngay: { lte: to } }, { den_ngay: { gte: from } }],
      },
    }),
  ]);
};

const countPendingRequests = (id_ky_cong: string) =>
  (() => {
    const [nam, thang] = id_ky_cong.split("-").map(Number);
    const from = new Date(Date.UTC(nam, thang - 1, 1, 12));
    const to = new Date(Date.UTC(nam, thang, 0, 12));
    return Promise.all([
    prisma.don_bo_sung_cong.count({ where: { id_ky_cong, trang_thai: "PENDING" } }),
    prisma.don_ot.count({ where: { id_ky_cong, trang_thai: "PENDING" } }),
    prisma.don_nghi_phep.count({
      where: {
        trang_thai: { in: ["CHO_DUYET", "PENDING"] },
        AND: [
          { tu_ngay: { lte: to } },
          { den_ngay: { gte: from } },
        ],
      },
    }),
    ]);
  })();

export const chamcongRepository = {
  getKyCong,
  getKyCongById,
  getKyCongByMonth,
  getLatestKyCong,
  getOpenKyCong,
  getOpenKyCongList,
  countKyCong,
  createKyCong,
  updateKyCong,
  createOrActivateKyCongWithOt,
  lockKyCongTransactional,
  getNhanVienDangLam,
  getNhanVien,
  getNhanVienWithAccount,
  findApproverCandidates,
  getCaMacDinh,
  getCaLamViec,
  getCaLamViecById,
  createCaLamViec,
  updateCaLamViec,
  getPhanCaHieuLuc,
  getLogs,
  getHolidays,
  getActiveCauHinhOt,
  getSpecialRegimes,
  countLogs,
  getMaxLogSeq,
  createLog,
  createLogsMany,
  getLogById,
  getNgayCong,
  getNgayCongById,
  updateNgayCong,
  createLichSuDieuChinhCong,
  adjustNgayCongWithHistory,
  getLichSuDieuChinhCong,
  getMaxLichSuDieuChinhCongSeq,
  upsertNgayCongMany,
  getDonBoSungCong,
  countDonBoSungCong,
  getMaxDonBoSungCongSeq,
  createDonBoSungCong,
  createNgoaiLeWithReset,
  updateDonBoSungCong,
  getDonOt,
  countDonOt,
  getMaxDonOtSeq,
  createDonOt,
  updateDonOt,
  attachDonOtToPeriod,
  getLeaveApproved,
  upsertBangCongThangMany,
  getBangCongThang,
  getBangCongThangById,
  updateBangCongThang,
  updateBangCongThangMany,
  countEmployeePendingAttendanceRequests,
  countDepartmentPendingAttendanceRequests,
  countPendingRequests,
};

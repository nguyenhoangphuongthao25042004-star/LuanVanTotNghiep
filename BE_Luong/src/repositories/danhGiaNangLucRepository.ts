import { prisma } from "../config/prisma";

const kyInclude = {
  pham_vi_phong_ban: { include: { pb: true } },
  pham_vi_chuc_vu: { include: { chuc_vu: true } },
};

const currentEmployeeInclude = {
  quyet_dinh_nhan_su: {
    where: { trang_thai: "HIEU_LUC" },
    orderBy: { ngay_hieu_luc: "desc" as const },
    take: 1,
    include: {
      chuc_vu: true,
      phong_ban: true,
    },
  },
  quyet_dinh_luong: {
    where: { trang_thai: "HIEU_LUC" },
    orderBy: { ngay_ap_dung: "desc" as const },
    include: {
      bang_luong_chuc_vu: true,
    },
  },
};

const phieuInclude = {
  ky: true,
  nhan_vien: { include: currentEmployeeInclude },
  manager: { include: currentEmployeeInclude },
  chi_tiet: {
    orderBy: { id: "asc" as const },
    include: { tieu_chi: true },
  },
  phan_hoi: {
    orderBy: { created_at: "desc" as const },
  },
};

const khungInclude = {
  phong_ban: true,
  chuc_vu: true,
  chi_tiet: {
    include: { tieu_chi: true },
    orderBy: { id: "asc" as const },
  },
};

// --- Khung nang luc (Competency Framework: phong ban x chuc vu) ---

const getAllKhung = async (filters: any = {}) => {
  return prisma.khung_nang_luc.findMany({
    where: {
      ...(filters.id_pb ? { id_pb: String(filters.id_pb) } : {}),
      ...(filters.id_chuc_vu ? { id_chuc_vu: String(filters.id_chuc_vu) } : {}),
    },
    include: khungInclude,
    orderBy: [{ id_pb: "asc" }, { id_chuc_vu: "asc" }],
  });
};

const getKhungById = async (id: string) => {
  return prisma.khung_nang_luc.findUnique({ where: { id }, include: khungInclude });
};

const getKhungByPbChucVu = async (idPb: string, idChucVu: string) => {
  return prisma.khung_nang_luc.findUnique({
    where: { id_pb_id_chuc_vu: { id_pb: idPb, id_chuc_vu: idChucVu } },
    include: khungInclude,
  });
};

const getKhungByPairs = async (pairs: { id_pb: string; id_chuc_vu: string }[]) => {
  if (pairs.length === 0) return [];
  return prisma.khung_nang_luc.findMany({
    where: { OR: pairs.map((p) => ({ id_pb: p.id_pb, id_chuc_vu: p.id_chuc_vu })) },
    include: khungInclude,
  });
};

const createKhungWithChiTiet = async (data: any, chiTiet: any[]) => {
  return prisma.$transaction(async (tx) => {
    await tx.khung_nang_luc.create({ data });
    if (chiTiet.length > 0) {
      await tx.chi_tiet_khung_nang_luc.createMany({ data: chiTiet });
    }
    return tx.khung_nang_luc.findUnique({ where: { id: data.id }, include: khungInclude });
  });
};

const updateKhungWithChiTiet = async (id: string, data: any, chiTiet?: any[]) => {
  return prisma.$transaction(async (tx) => {
    await tx.khung_nang_luc.update({ where: { id }, data });
    if (chiTiet) {
      await tx.chi_tiet_khung_nang_luc.deleteMany({ where: { id_khung: id } });
      if (chiTiet.length > 0) {
        await tx.chi_tiet_khung_nang_luc.createMany({ data: chiTiet });
      }
    }
    return tx.khung_nang_luc.findUnique({ where: { id }, include: khungInclude });
  });
};

const deleteKhung = async (id: string) => {
  return prisma.$transaction(async (tx) => {
    await tx.chi_tiet_khung_nang_luc.deleteMany({ where: { id_khung: id } });
    return tx.khung_nang_luc.delete({ where: { id } });
  });
};

// --- Danh muc tieu chi (Criteria catalog) ---

const getAllTieuChi = async () => {
  return prisma.danh_muc_tieu_chi.findMany({ orderBy: { id: "asc" } });
};

const getTieuChiById = async (id: string) => {
  return prisma.danh_muc_tieu_chi.findUnique({ where: { id } });
};

const getTieuChiByName = async (tenTieuChi: string, excludeId?: string) => {
  return prisma.danh_muc_tieu_chi.findFirst({
    where: {
      ten_tieu_chi: tenTieuChi,
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
  });
};

const createTieuChi = async (data: any) => {
  return prisma.danh_muc_tieu_chi.create({ data });
};

const updateTieuChi = async (id: string, data: any) => {
  return prisma.danh_muc_tieu_chi.update({ where: { id }, data });
};

const deleteTieuChi = async (id: string) => {
  return prisma.danh_muc_tieu_chi.delete({ where: { id } });
};

const countTieuChiUsage = async (id: string) => {
  const [khungCount, phieuCount] = await Promise.all([
    prisma.chi_tiet_khung_nang_luc.count({ where: { id_tieu_chi: id } }),
    prisma.chi_tiet_phieu_danh_gia_nang_luc.count({ where: { id_tieu_chi: id } }),
  ]);
  return khungCount + phieuCount;
};

// --- Ky danh gia (Evaluation Period) ---

const getAllKy = async (filters: any = {}) => {
  return prisma.ky_danh_gia_nang_luc.findMany({
    where: {
      ...(filters.trang_thai ? { trang_thai: filters.trang_thai as any } : {}),
    },
    include: kyInclude,
    orderBy: [{ ngay_bat_dau: "desc" }, { id: "desc" }],
  });
};

const getKyById = async (id: string) => {
  return prisma.ky_danh_gia_nang_luc.findUnique({
    where: { id },
    include: kyInclude,
  });
};

const getKyByMaKy = async (maKy: string, excludeId?: string) => {
  return prisma.ky_danh_gia_nang_luc.findFirst({
    where: {
      ma_ky: maKy,
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
  });
};

const createKyWithScope = async (
  data: any,
  phongBanIds: string[],
  chucVuIds: string[],
) => {
  return prisma.$transaction(async (tx) => {
    await tx.ky_danh_gia_nang_luc.create({ data });
    if (phongBanIds.length > 0) {
      await tx.ky_danh_gia_nang_luc_pb.createMany({
        data: phongBanIds.map((id_pb) => ({ id_ky: data.id, id_pb })),
      });
    }
    if (chucVuIds.length > 0) {
      await tx.ky_danh_gia_nang_luc_cv.createMany({
        data: chucVuIds.map((id_chuc_vu) => ({ id_ky: data.id, id_chuc_vu })),
      });
    }
    return tx.ky_danh_gia_nang_luc.findUnique({
      where: { id: data.id },
      include: kyInclude,
    });
  });
};

const updateKyWithScope = async (
  id: string,
  data: any,
  phongBanIds?: string[],
  chucVuIds?: string[],
) => {
  return prisma.$transaction(async (tx) => {
    await tx.ky_danh_gia_nang_luc.update({ where: { id }, data });

    if (phongBanIds) {
      await tx.ky_danh_gia_nang_luc_pb.deleteMany({ where: { id_ky: id } });
      if (phongBanIds.length > 0) {
        await tx.ky_danh_gia_nang_luc_pb.createMany({
          data: phongBanIds.map((id_pb) => ({ id_ky: id, id_pb })),
        });
      }
    }

    if (chucVuIds) {
      await tx.ky_danh_gia_nang_luc_cv.deleteMany({ where: { id_ky: id } });
      if (chucVuIds.length > 0) {
        await tx.ky_danh_gia_nang_luc_cv.createMany({
          data: chucVuIds.map((id_chuc_vu) => ({ id_ky: id, id_chuc_vu })),
        });
      }
    }

    return tx.ky_danh_gia_nang_luc.findUnique({
      where: { id },
      include: kyInclude,
    });
  });
};

const deleteKy = async (id: string) => {
  return prisma.$transaction(async (tx) => {
    await tx.ky_danh_gia_nang_luc_pb.deleteMany({ where: { id_ky: id } });
    await tx.ky_danh_gia_nang_luc_cv.deleteMany({ where: { id_ky: id } });
    return tx.ky_danh_gia_nang_luc.delete({ where: { id } });
  });
};

const updateKyTrangThai = async (id: string, trangThai: any) => {
  return prisma.ky_danh_gia_nang_luc.update({
    where: { id },
    data: { trang_thai: trangThai },
    include: kyInclude,
  });
};

// --- Employee scope resolution ---

const findEmployeesInScope = async (
  phongBanIds: string[],
  chucVuIds: string[],
  loaiHopDong: string | null,
) => {
  const today = new Date();
  return prisma.nhan_vien.findMany({
    where: {
      OR: [{ ngay_nghi_viec: null }, { ngay_nghi_viec: { gte: today } }],
      ...(loaiHopDong ? { loai_cong_viec: loaiHopDong } : {}),
      quyet_dinh_nhan_su: {
        some: {
          trang_thai: "HIEU_LUC",
          ...(phongBanIds.length > 0
            ? { id_pban_moi: { in: phongBanIds } }
            : {}),
          ...(chucVuIds.length > 0
            ? { id_chuc_vu_moi: { in: chucVuIds } }
            : {}),
        },
      },
    },
    include: currentEmployeeInclude,
  });
};

const getPhongBanByIds = async (ids: string[]) => {
  return prisma.phong_ban.findMany({ where: { id_pb: { in: ids } } });
};

const getChucVuByIds = async (ids: string[]) => {
  return prisma.chuc_vu.findMany({
    where: { id_chuc_vu: { in: ids } },
    include: { nhom_chuc_danh: true },
  });
};

const getEmployeeForSnapshot = async (cccd: string) => {
  return prisma.nhan_vien.findUnique({
    where: { cccd },
    include: currentEmployeeInclude,
  });
};

const findManagersInDepartment = async (idPb: string) => {
  return prisma.nhan_vien.findMany({
    where: {
      quyet_dinh_nhan_su: {
        some: { trang_thai: "HIEU_LUC", id_pban_moi: idPb },
      },
    },
    include: {
      tai_khoan: { include: { vai_tro: true } },
      quyet_dinh_nhan_su: {
        where: { trang_thai: "HIEU_LUC" },
        orderBy: { ngay_hieu_luc: "desc" },
        take: 1,
      },
    },
  });
};

const createDanhSachNv = async (idKy: string, rows: any[]) => {
  return prisma.$transaction(async (tx) => {
    if (rows.length > 0) {
      await tx.danh_sach_nv_danh_gia_nang_luc.createMany({ data: rows });
    }
    return tx.ky_danh_gia_nang_luc.update({
      where: { id: idKy },
      data: { trang_thai: "EMPLOYEE_LIST_CREATED" },
      include: kyInclude,
    });
  });
};

const getDanhSachNvByKy = async (idKy: string) => {
  return prisma.danh_sach_nv_danh_gia_nang_luc.findMany({
    where: { id_ky: idKy },
    include: { nhan_vien: true },
    orderBy: { created_at: "asc" },
  });
};

// --- Phieu danh gia (Evaluation Form) ---

const createFormsForKy = async (
  idKy: string,
  forms: any[],
  chiTiet: any[],
) => {
  return prisma.$transaction(async (tx) => {
    if (forms.length > 0) {
      await tx.phieu_danh_gia_nang_luc.createMany({ data: forms });
    }
    if (chiTiet.length > 0) {
      await tx.chi_tiet_phieu_danh_gia_nang_luc.createMany({ data: chiTiet });
    }
    return tx.ky_danh_gia_nang_luc.update({
      where: { id: idKy },
      data: { trang_thai: "FORM_GENERATED" },
      include: kyInclude,
    });
  });
};

const getPhieuById = async (id: string) => {
  return prisma.phieu_danh_gia_nang_luc.findUnique({
    where: { id },
    include: phieuInclude,
  });
};

const getAllPhieu = async (filters: any = {}) => {
  return prisma.phieu_danh_gia_nang_luc.findMany({
    where: {
      ...(filters.id_ky ? { id_ky: String(filters.id_ky) } : {}),
      ...(filters.cccd_nv ? { cccd_nv: String(filters.cccd_nv) } : {}),
      ...(filters.cccd_manager
        ? { cccd_manager: String(filters.cccd_manager) }
        : {}),
      ...(filters.trang_thai ? { trang_thai: filters.trang_thai as any } : {}),
    },
    include: {
      nhan_vien: { include: currentEmployeeInclude },
      manager: { include: currentEmployeeInclude },
    },
    orderBy: [{ id_ky: "desc" }, { created_at: "desc" }],
  });
};

const updatePhieuWithChiTiet = async (
  id: string,
  phieuData: any,
  chiTietUpdates: { id: string; data: any }[],
) => {
  return prisma.$transaction(async (tx) => {
    for (const item of chiTietUpdates) {
      await tx.chi_tiet_phieu_danh_gia_nang_luc.update({
        where: { id: item.id },
        data: item.data,
      });
    }
    await tx.phieu_danh_gia_nang_luc.update({
      where: { id },
      data: phieuData,
    });
    return tx.phieu_danh_gia_nang_luc.findUnique({
      where: { id },
      include: phieuInclude,
    });
  });
};

const updatePhieu = async (id: string, data: any) => {
  return prisma.phieu_danh_gia_nang_luc.update({
    where: { id },
    data,
    include: phieuInclude,
  });
};

const lockFormsAndKy = async (idKy: string, now: Date) => {
  return prisma.$transaction(async (tx) => {
    await tx.phieu_danh_gia_nang_luc.updateMany({
      where: { id_ky: idKy, trang_thai: "PUBLISHED" },
      data: { trang_thai: "LOCKED", locked_at: now },
    });
    return tx.ky_danh_gia_nang_luc.update({
      where: { id: idKy },
      data: { trang_thai: "LOCKED" },
      include: kyInclude,
    });
  });
};

const countUnlockedForms = async (idKy: string) => {
  return prisma.phieu_danh_gia_nang_luc.count({
    where: { id_ky: idKy, trang_thai: { notIn: ["PUBLISHED", "LOCKED"] } },
  });
};

const countOpenFeedbackForKy = async (idKy: string) => {
  return prisma.phan_hoi_danh_gia_nang_luc.count({
    where: { trang_thai: "OPEN", phieu: { id_ky: idKy } },
  });
};

// --- Phan hoi (Feedback) ---

const createFeedback = async (data: any) => {
  return prisma.phan_hoi_danh_gia_nang_luc.create({ data });
};

const getAllFeedback = async (filters: any = {}) => {
  return prisma.phan_hoi_danh_gia_nang_luc.findMany({
    where: {
      ...(filters.id_phieu ? { id_phieu: String(filters.id_phieu) } : {}),
      ...(filters.cccd_nv ? { cccd_nv: String(filters.cccd_nv) } : {}),
      ...(filters.trang_thai ? { trang_thai: filters.trang_thai as any } : {}),
    },
    orderBy: { created_at: "desc" },
  });
};

const getFeedbackById = async (id: string) => {
  return prisma.phan_hoi_danh_gia_nang_luc.findUnique({
    where: { id },
    include: { phieu: true },
  });
};

const processFeedback = async (
  id: string,
  feedbackData: any,
  reopenPhieuId?: string,
  now?: Date,
) => {
  return prisma.$transaction(async (tx) => {
    await tx.phan_hoi_danh_gia_nang_luc.update({
      where: { id },
      data: feedbackData,
    });
    if (reopenPhieuId) {
      await tx.phieu_danh_gia_nang_luc.update({
        where: { id: reopenPhieuId },
        data: {
          trang_thai: "REOPENED",
          reopened_at: now || new Date(),
          reopen_count: { increment: 1 },
        },
      });
    }
    return tx.phan_hoi_danh_gia_nang_luc.findUnique({
      where: { id },
      include: { phieu: true },
    });
  });
};

const countFeedbackTotal = async (idPhieu: string) => {
  return prisma.phan_hoi_danh_gia_nang_luc.count({ where: { id_phieu: idPhieu } });
};

export const danhGiaNangLucRepository = {
  getAllKhung,
  getKhungById,
  getKhungByPbChucVu,
  getKhungByPairs,
  createKhungWithChiTiet,
  updateKhungWithChiTiet,
  deleteKhung,
  getAllTieuChi,
  getTieuChiById,
  getTieuChiByName,
  createTieuChi,
  updateTieuChi,
  deleteTieuChi,
  countTieuChiUsage,
  getAllKy,
  getKyById,
  getKyByMaKy,
  createKyWithScope,
  updateKyWithScope,
  deleteKy,
  updateKyTrangThai,
  findEmployeesInScope,
  findManagersInDepartment,
  getPhongBanByIds,
  getChucVuByIds,
  getEmployeeForSnapshot,
  createDanhSachNv,
  getDanhSachNvByKy,
  createFormsForKy,
  getPhieuById,
  getAllPhieu,
  updatePhieuWithChiTiet,
  updatePhieu,
  lockFormsAndKy,
  countUnlockedForms,
  countOpenFeedbackForKy,
  createFeedback,
  getAllFeedback,
  getFeedbackById,
  processFeedback,
  countFeedbackTotal,
};

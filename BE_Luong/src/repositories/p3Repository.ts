import { prisma } from "../config/prisma";

const currentNhanSuInclude = {
  quyet_dinh_nhan_su: {
    where: { trang_thai: "HIEU_LUC" },
    orderBy: { ngay_hieu_luc: "desc" as const },
    take: 1,
    include: {
      phong_ban: true,
      chuc_vu: { include: { nhom_chuc_danh: true } },
    },
  },
  quyet_dinh_luong: {
    where: { trang_thai: "HIEU_LUC" },
    orderBy: { ngay_ap_dung: "desc" as const },
    take: 1,
    include: { bang_luong_chuc_vu: true },
  },
};

const ganKpiInclude = {
  nhan_vien: { include: currentNhanSuInclude },
  truong_phong: { include: currentNhanSuInclude },
  nguoi_duyet: true,
  nhom_chuc_danh_snapshot: true,
  chi_tiet_gan_kpi_p3: {
    orderBy: { id: "asc" as const },
    include: { kpi: true },
  },
  phan_hoi_kpi_p3: {
    include: { nhan_vien: true, nguoi_xu_ly: true },
    orderBy: { created_at: "desc" as const },
  },
};

const getAllHeSo = async () => {
  return prisma.cau_hinh_he_so_p3.findMany({
    orderBy: [{ diem_tu: "asc" }, { id: "asc" }],
  });
};

const getHeSoById = async (id: string) => {
  return prisma.cau_hinh_he_so_p3.findUnique({ where: { id } });
};

const createHeSo = async (data: any) => {
  return prisma.cau_hinh_he_so_p3.create({ data });
};

const updateHeSo = async (id: string, data: any) => {
  return prisma.cau_hinh_he_so_p3.update({ where: { id }, data });
};

const deleteHeSo = async (id: string) => {
  return prisma.cau_hinh_he_so_p3.delete({ where: { id } });
};

const findHeSoByScore = async (score: number) => {
  return prisma.cau_hinh_he_so_p3.findFirst({
    where: {
      trang_thai: "AP_DUNG",
      diem_tu: { lte: score },
      diem_den: { gte: score },
    },
    orderBy: { diem_tu: "desc" },
  });
};

const getAllKpi = async () => {
  return prisma.danh_muc_kpi_p3.findMany({ orderBy: { id: "asc" } });
};

const getKpiById = async (id: string) => {
  return prisma.danh_muc_kpi_p3.findUnique({ where: { id } });
};

const getKpiByName = async (tenKpi: string, excludeId?: string) => {
  return prisma.danh_muc_kpi_p3.findFirst({
    where: {
      ten_kpi: tenKpi,
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
  });
};

const createKpi = async (data: any) => {
  return prisma.danh_muc_kpi_p3.create({ data });
};

const updateKpi = async (id: string, data: any) => {
  return prisma.danh_muc_kpi_p3.update({ where: { id }, data });
};

const deleteKpi = async (id: string) => {
  return prisma.danh_muc_kpi_p3.delete({ where: { id } });
};

const getPhongBanById = async (id: string) => {
  return prisma.phong_ban.findUnique({ where: { id_pb: id } });
};

const countGanKpi = async () => prisma.gan_kpi_p3.count();

const getNhanVienForP3 = async (cccd: string) => {
  return prisma.nhan_vien.findUnique({
    where: { cccd },
    include: currentNhanSuInclude,
  });
};

const getGanKpiByEmployeeMonth = async (cccdNv: string, thang: number, nam: number) => {
  return prisma.gan_kpi_p3.findUnique({
    where: { cccd_nv_thang_nam: { cccd_nv: cccdNv, thang, nam } },
    include: ganKpiInclude,
  });
};

const getGanKpiById = async (id: string) => {
  return prisma.gan_kpi_p3.findUnique({ where: { id }, include: ganKpiInclude });
};

const getAllGanKpi = async (filters: any = {}) => {
  return prisma.gan_kpi_p3.findMany({
    where: {
      ...(filters.cccd_nv ? { cccd_nv: String(filters.cccd_nv) } : {}),
      ...(filters.cccd_truong_phong
        ? { cccd_truong_phong: String(filters.cccd_truong_phong) }
        : {}),
      ...(filters.id_pb ? { id_pb_snapshot: String(filters.id_pb) } : {}),
      ...(filters.id_chuc_vu
        ? {
            nhan_vien: {
              quyet_dinh_nhan_su: {
                some: {
                  trang_thai: "HIEU_LUC",
                  id_chuc_vu_moi: String(filters.id_chuc_vu),
                },
              },
            },
          }
        : {}),
      ...(filters.thang ? { thang: Number(filters.thang) } : {}),
      ...(filters.nam ? { nam: Number(filters.nam) } : {}),
      ...(filters.trang_thai ? { trang_thai: filters.trang_thai as any } : {}),
    },
    include: ganKpiInclude,
    orderBy: [{ nam: "desc" }, { thang: "desc" }, { created_at: "desc" }],
  });
};

const createGanKpiWithDetails = async (ganKpi: any, details: any[]) => {
  return prisma.$transaction(async (tx) => {
    await tx.gan_kpi_p3.create({ data: ganKpi });
    await tx.chi_tiet_gan_kpi_p3.createMany({ data: details });
    return tx.gan_kpi_p3.findUnique({ where: { id: ganKpi.id }, include: ganKpiInclude });
  });
};

const updateGanKpiWithDetails = async (id: string, ganKpi: any, details: any[]) => {
  return prisma.$transaction(async (tx) => {
    await tx.chi_tiet_gan_kpi_p3.deleteMany({ where: { id_gan_kpi: id } });
    await tx.gan_kpi_p3.update({ where: { id }, data: ganKpi });
    await tx.chi_tiet_gan_kpi_p3.createMany({ data: details });
    return tx.gan_kpi_p3.findUnique({ where: { id }, include: ganKpiInclude });
  });
};

const updateTrangThaiGanKpi = async (id: string, data: any) => {
  return prisma.gan_kpi_p3.update({
    where: { id },
    data,
    include: ganKpiInclude,
  });
};

const updateManyTrangThaiGanKpi = async (ids: string[], data: any) => {
  return prisma.$transaction(async (tx) => {
    await tx.gan_kpi_p3.updateMany({
      where: { id: { in: ids } },
      data,
    });
    return tx.gan_kpi_p3.findMany({
      where: { id: { in: ids } },
      include: ganKpiInclude,
      orderBy: [{ nam: "desc" }, { thang: "desc" }, { created_at: "desc" }],
    });
  });
};

const updateDanhGiaGanKpi = async (id: string, ganKpi: any, details: any[]) => {
  return prisma.$transaction(async (tx) => {
    for (const detail of details) {
      await tx.chi_tiet_gan_kpi_p3.update({
        where: { id: detail.id },
        data: {
          diem_dat: detail.diem_dat,
          diem_quy_doi: detail.diem_quy_doi,
          ghi_chu: detail.ghi_chu,
        },
      });
    }
    await tx.gan_kpi_p3.update({ where: { id }, data: ganKpi });
    return tx.gan_kpi_p3.findUnique({ where: { id }, include: ganKpiInclude });
  });
};

const countPhanHoiKpi = async () => prisma.phan_hoi_kpi_p3.count();

const createPhanHoiKpi = async (data: any) => prisma.phan_hoi_kpi_p3.create({ data });

const getPhanHoiKpiById = async (id_phan_hoi: string) =>
  prisma.phan_hoi_kpi_p3.findUnique({ where: { id_phan_hoi }, include: { gan_kpi_p3: true } });

const updatePhanHoiKpi = async (id_phan_hoi: string, data: any) =>
  prisma.phan_hoi_kpi_p3.update({ where: { id_phan_hoi }, data });

const updateNhomChucDanhP3 = async (id: string, data: any) => {
  return prisma.nhom_chuc_danh.update({
    where: { id_nhom_chuc_danh: id },
    data,
    include: { chuc_vu: { orderBy: { id_chuc_vu: "asc" } } },
  });
};

const getNhomChucDanhById = async (id: string) => {
  return prisma.nhom_chuc_danh.findUnique({
    where: { id_nhom_chuc_danh: id },
    include: { chuc_vu: { orderBy: { id_chuc_vu: "asc" } } },
  });
};

const getAllNhomChucDanh = async () => {
  return prisma.nhom_chuc_danh.findMany({
    orderBy: { id_nhom_chuc_danh: "asc" },
    include: { chuc_vu: { orderBy: { id_chuc_vu: "asc" } } },
  });
};

const getNhomChucDanhByName = async (ten_nhom: string, excludeId?: string) => {
  return prisma.nhom_chuc_danh.findFirst({
    where: { ten_nhom, ...(excludeId ? { id_nhom_chuc_danh: { not: excludeId } } : {}) },
  });
};

const createNhomChucDanh = async (data: any) => {
  return prisma.nhom_chuc_danh.create({
    data,
    include: { chuc_vu: { orderBy: { id_chuc_vu: "asc" } } },
  });
};

const deleteNhomChucDanh = async (id: string) => {
  return prisma.nhom_chuc_danh.delete({ where: { id_nhom_chuc_danh: id } });
};

export const p3Repository = {
  getAllHeSo,
  getHeSoById,
  createHeSo,
  updateHeSo,
  deleteHeSo,
  findHeSoByScore,
  getAllKpi,
  getKpiById,
  getKpiByName,
  createKpi,
  updateKpi,
  deleteKpi,
  getPhongBanById,
  countGanKpi,
  getNhanVienForP3,
  getGanKpiByEmployeeMonth,
  getGanKpiById,
  getAllGanKpi,
  createGanKpiWithDetails,
  updateGanKpiWithDetails,
  updateTrangThaiGanKpi,
  updateManyTrangThaiGanKpi,
  updateDanhGiaGanKpi,
  countPhanHoiKpi,
  createPhanHoiKpi,
  getPhanHoiKpiById,
  updatePhanHoiKpi,
  updateNhomChucDanhP3,
  getNhomChucDanhById,
  getAllNhomChucDanh,
  getNhomChucDanhByName,
  createNhomChucDanh,
  deleteNhomChucDanh,
};

import { prisma } from "../config/prisma";

const includeDetail = {
  hr_tao: true,
  chi_tiet: { include: { nhan_vien: true }, orderBy: { id_chi_tiet: "asc" as const } },
  phan_hoi: { include: { nhan_vien: true, hr_xu_ly: true }, orderBy: { created_at: "desc" as const } },
};

const employeeVisibleStatuses = ["PUBLICIZED", "PUBLIC", "PUBLISHED", "LOCKED", "CLOSED"];

const getAll = (filters: any = {}) =>
  prisma.tong_hop_thu_nhap.findMany({
    where: {
      ...(filters.thang ? { thang: Number(filters.thang) } : {}),
      ...(filters.nam ? { nam: Number(filters.nam) } : {}),
      ...(filters.trang_thai ? { trang_thai: String(filters.trang_thai) } : {}),
    },
    include: { hr_tao: true, _count: { select: { chi_tiet: true, phan_hoi: true } } },
    orderBy: [{ nam: "desc" }, { thang: "desc" }],
  });

const getMine = (cccd_nv: string, filters: any = {}) =>
  prisma.tong_hop_thu_nhap.findMany({
    where: {
      trang_thai: { in: employeeVisibleStatuses },
      ...(filters.thang ? { thang: Number(filters.thang) } : {}),
      ...(filters.nam ? { nam: Number(filters.nam) } : {}),
      chi_tiet: { some: { cccd_nv } },
    },
    include: {
      hr_tao: true,
      _count: { select: { chi_tiet: true, phan_hoi: true } },
    },
    orderBy: [{ nam: "desc" }, { thang: "desc" }],
  });

const getById = (id_tong_hop: string) =>
  prisma.tong_hop_thu_nhap.findUnique({ where: { id_tong_hop }, include: includeDetail });

const getByMonth = (thang: number, nam: number) =>
  prisma.tong_hop_thu_nhap.findUnique({ where: { thang_nam: { thang, nam } }, include: includeDetail });

const create = (data: any, chiTiet: any[]) =>
  prisma.tong_hop_thu_nhap.create({
    data: { ...data, chi_tiet: { create: chiTiet } },
    include: includeDetail,
  });

const update = (id_tong_hop: string, data: any) =>
  prisma.tong_hop_thu_nhap.update({ where: { id_tong_hop }, data, include: includeDetail });

const replaceDetails = (id_tong_hop: string, chiTiet: any[]) =>
  prisma.$transaction(async (tx) => {
    await tx.chi_tiet_tong_hop_thu_nhap.deleteMany({ where: { id_tong_hop } });
    if (chiTiet.length) await tx.chi_tiet_tong_hop_thu_nhap.createMany({ data: chiTiet });
    return tx.tong_hop_thu_nhap.findUnique({ where: { id_tong_hop }, include: includeDetail });
  });

const getMyDetail = (id_tong_hop: string, cccd_nv: string) =>
  prisma.tong_hop_thu_nhap.findFirst({
    where: { id_tong_hop, trang_thai: { in: employeeVisibleStatuses } },
    include: {
      hr_tao: true,
      chi_tiet: { where: { cccd_nv }, include: { nhan_vien: true }, orderBy: { id_chi_tiet: "asc" } },
      phan_hoi: { where: { cccd_nv }, orderBy: { created_at: "desc" } },
    },
  });

const createFeedback = (data: any) => prisma.phan_hoi_thu_nhap.create({ data });

const getFeedbackById = (id_phan_hoi: string) =>
  prisma.phan_hoi_thu_nhap.findUnique({ where: { id_phan_hoi }, include: { tong_hop: true } });

const updateFeedback = (id_phan_hoi: string, data: any) =>
  prisma.phan_hoi_thu_nhap.update({ where: { id_phan_hoi }, data });

const count = () => prisma.tong_hop_thu_nhap.count();
const countFeedback = () => prisma.phan_hoi_thu_nhap.count();

export const tonghopthunhapRepository = {
  getAll,
  getMine,
  getById,
  getByMonth,
  create,
  update,
  replaceDetails,
  getMyDetail,
  createFeedback,
  getFeedbackById,
  updateFeedback,
  count,
  countFeedback,
};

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
    data: { ...data, chi_tiet: { create: chiTiet.map(({ id_tong_hop, ...rest }) => rest) } },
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

/**
 * Cau noi thuong/phat da duyet -> tong hop thu nhap: tao san (neu chua co) container
 * DRAFT cho thang/nam cua ngay_hieu_luc roi them 1 chi_tiet_tong_hop_thu_nhap, gan
 * id_nguon = quyet_dinh_thuong_phat.id_qd_tp de truy vet. Neu container thang do da
 * PUBLICIZED/LOCKED (da chot truoc khi quyet dinh nay duoc duyet) thi bo qua, tra ve
 * null de caller ghi nhan can nhap tay (khong sua du lieu da chot).
 */
const addApprovedThuongPhat = async (params: {
  thang: number;
  nam: number;
  idTongHopMacDinh: string;
  tenDanhSachMacDinh: string;
  cccdHrTao?: string | null;
  chiTiet: {
    id_chi_tiet: string;
    cccd_nv: string;
    nhom_du_lieu: "THUONG" | "PHAT";
    id_nguon: string;
    ten_khoan: string;
    so_tien: number;
    co_tinh_thue: boolean;
  };
}) => {
  return prisma.$transaction(async (tx) => {
    let tongHop = await tx.tong_hop_thu_nhap.findUnique({
      where: { thang_nam: { thang: params.thang, nam: params.nam } },
    });
    if (!tongHop) {
      tongHop = await tx.tong_hop_thu_nhap.create({
        data: {
          id_tong_hop: params.idTongHopMacDinh,
          thang: params.thang,
          nam: params.nam,
          ten_danh_sach: params.tenDanhSachMacDinh,
          trang_thai: "DRAFT",
          cccd_hr_tao: params.cccdHrTao || null,
        },
      });
    }
    if (tongHop.trang_thai !== "DRAFT") return null;

    await tx.chi_tiet_tong_hop_thu_nhap.create({
      data: { ...params.chiTiet, id_tong_hop: tongHop.id_tong_hop, co_tinh_bhxh: false },
    });
    return tongHop;
  });
};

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
  addApprovedThuongPhat,
};

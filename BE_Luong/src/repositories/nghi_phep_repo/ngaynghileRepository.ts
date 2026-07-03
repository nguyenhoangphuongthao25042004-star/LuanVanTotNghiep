import { prisma } from "../../config/prisma";

const getDataNgayNghiLe = async () => {
  return prisma.ngay_nghi_le.findMany({
    orderBy: [{ nam: "desc" }, { ngay_bat_dau: "asc" }],
  });
};

const getDetailNgayNghiLe = async (id: string) => {
  return prisma.ngay_nghi_le.findUnique({
    where: { id_ngay_nghi: id },
  });
};

const createNgayNghiLe = async (data: any) => {
  return prisma.ngay_nghi_le.create({ data });
};

const updateNgayNghiLe = async (id: string, data: any) => {
  return prisma.ngay_nghi_le.update({
    where: { id_ngay_nghi: id },
    data,
  });
};

const deleteNgayNghiLe = async (id: string) => {
  return prisma.ngay_nghi_le.update({
    where: { id_ngay_nghi: id },
    data: { trang_thai: "NGUNG_HOAT_DONG" },
  });
};

const findOverlap = async (ngayBatDau: Date, ngayKetThuc: Date, excludeId?: string) => {
  return prisma.ngay_nghi_le.findFirst({
    where: {
      ...(excludeId ? { id_ngay_nghi: { not: excludeId } } : {}),
      trang_thai: "HOAT_DONG",
      ngay_bat_dau: { lte: ngayKetThuc },
      ngay_ket_thuc: { gte: ngayBatDau },
    },
  });
};

export const ngaynghileRepository = {
  getDataNgayNghiLe,
  getDetailNgayNghiLe,
  createNgayNghiLe,
  updateNgayNghiLe,
  deleteNgayNghiLe,
  findOverlap,
};


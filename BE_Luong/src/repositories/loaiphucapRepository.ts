import { prisma } from "../config/prisma";

const loaiPhuCapInclude = {
  _count: {
    select: {
      phu_cap: true,
    },
  },
};

const findAll = async () => {
  return await prisma.loai_phu_cap.findMany({
    include: loaiPhuCapInclude,
  });
};

const findByID = async (id_loai_pc: string) => {
  return await prisma.loai_phu_cap.findUnique({
    where: { id_loai_pc },
    include: loaiPhuCapInclude,
  });
};

const createLoaiPhuCap = async (data: any) => {
  return await prisma.loai_phu_cap.create({
    data,
  });
};

const updateLoaiPhuCap = async (id_loai_pc: string, data: any) => {
  return await prisma.loai_phu_cap.update({
    where: { id_loai_pc },
    data,
  });
};

const deleteLoaiPhuCap = async (id_loai_pc: string) => {
  const current = await prisma.loai_phu_cap.findUnique({
    where: { id_loai_pc },
  });
  const nextStatus =
    current?.trang_thai === "HOAT_DONG" ? "NGUNG_HOAT_DONG" : "HOAT_DONG";

  return await prisma.loai_phu_cap.update({
    where: { id_loai_pc },
    data: { trang_thai: nextStatus },
  });
};

export const phucapRepository = {
  findAll,
  findByID,
  createLoaiPhuCap,
  updateLoaiPhuCap,
  deleteLoaiPhuCap,
};

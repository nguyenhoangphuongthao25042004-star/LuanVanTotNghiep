// repositories/phuCapRepository.ts
import { prisma } from "../config/prisma";

const getAllPhuCap = async () => {
  return await prisma.phu_cap.findMany({
    include: { phong_ban: true, chuc_vu: true, doi_tuong_phu_cap: { include: { doi_tuong_nghi_phep: true } } },
  });
};

const createPhuCap = async (data: any) => {
  return await prisma.phu_cap.create({ data });
};

const getDetailPhuCap = async (id: any) => {
  return await prisma.phu_cap.findUnique({
    where: { id_pc: id },
    include: {
      loai_phu_cap: true,
      phong_ban: true,
      chuc_vu: true,
      doi_tuong_phu_cap: { include: { doi_tuong_nghi_phep: true } },
    },
  });
};

const updatePhuCap = async (id: string, data: any) => {
  return await prisma.phu_cap.update({ where: { id_pc: id }, data });
};

const deletePhuCap = async (id: string) => {
  const current = await prisma.phu_cap.findUnique({ where: { id_pc: id } });
  const nextStatus = current?.trang_thai === "AP_DUNG" ? "NGUNG_AP_DUNG" : "AP_DUNG";

  return await prisma.phu_cap.update({
    where: { id_pc: id },
    data: { trang_thai: nextStatus },
  });
};

export const phuCapRepository = {
  getAllPhuCap,
  createPhuCap,
  getDetailPhuCap,
  deletePhuCap,
  updatePhuCap
};

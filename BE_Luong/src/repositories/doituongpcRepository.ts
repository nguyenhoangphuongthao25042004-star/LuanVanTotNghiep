import { prisma } from "../config/prisma";

const getAllDoiTuongPC = async (filters: any = {}) => {
  return await prisma.doi_tuong_phu_cap.findMany({
    where: {
      ...(filters.trang_thai ? { trang_thai: filters.trang_thai } : {}),
    },
    include: { doi_tuong_nghi_phep: true, _count: { select: { phu_cap: true } } },
    orderBy: { id_doi_tuong: "asc" },
  });
};
const getDetail = async (id: string) => {
  return await prisma.doi_tuong_phu_cap.findUnique({
    where: { id_doi_tuong: id },
    include: { doi_tuong_nghi_phep: true, _count: { select: { phu_cap: true } } },
  });
};
const createDoiTuongPC = async (data: any) => {
  return await prisma.doi_tuong_phu_cap.create({
    data: data,
  });
};
const updateDoiTuongPC = async (id: string, data: any) => {
  return await prisma.doi_tuong_phu_cap.update({
    where: { id_doi_tuong: id },
    data: data,
  });
};
const deleteDoiTuongPC = async (id: string) => {
  const current = await prisma.doi_tuong_phu_cap.findUnique({
    where: { id_doi_tuong: id },
  });
  const nextStatus =
    current?.trang_thai === "HOAT_DONG" ? "NGUNG_HOAT_DONG" : "HOAT_DONG";

  return await prisma.doi_tuong_phu_cap.update({
    where: { id_doi_tuong: id },
    data: { trang_thai: nextStatus },
  });
};

export const doituongpcRepository = {
  getAllDoiTuongPC,
  getDetail,
  createDoiTuongPC,
  updateDoiTuongPC,
  deleteDoiTuongPC,
};

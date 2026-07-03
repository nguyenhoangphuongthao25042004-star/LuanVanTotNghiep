import { prisma } from "../../config/prisma";

const include = {
  loai_nghi_phep: true,
  _count: {
    select: {
      chinh_sach_nghi_phep: true,
      nv_doi_tuong: true,
      don_nghi_phep: true,
    },
  },
};

const getDataDoiTuongNghiPhep = async (filters: any = {}) => {
  return prisma.doi_tuong_nghi_phep.findMany({
    where: {
      ...(filters.id_loai_nghi ? { id_loai_nghi: filters.id_loai_nghi } : {}),
      ...(filters.trang_thai ? { trang_thai: filters.trang_thai } : {}),
    },
    include,
    orderBy: [{ id_loai_nghi: "asc" }, { ma_doi_tuong: "asc" }],
  });
};

const getDetailDoiTuongNghiPhep = async (id: string) => {
  return prisma.doi_tuong_nghi_phep.findUnique({
    where: { id_doi_tuong_nghi: id },
    include,
  });
};

const findByCode = async (maDoiTuong: string, excludeId?: string) => {
  return prisma.doi_tuong_nghi_phep.findFirst({
    where: {
      ...(excludeId ? { id_doi_tuong_nghi: { not: excludeId } } : {}),
      ma_doi_tuong: maDoiTuong,
    },
  });
};

const createDoiTuongNghiPhep = async (data: any) => {
  return prisma.doi_tuong_nghi_phep.create({ data, include });
};

const updateDoiTuongNghiPhep = async (id: string, data: any) => {
  return prisma.doi_tuong_nghi_phep.update({
    where: { id_doi_tuong_nghi: id },
    data,
    include,
  });
};

const deleteDoiTuongNghiPhep = async (id: string) => {
  const current = await prisma.doi_tuong_nghi_phep.findUnique({
    where: { id_doi_tuong_nghi: id },
  });
  const nextStatus =
    current?.trang_thai === "HOAT_DONG" ? "NGUNG_HOAT_DONG" : "HOAT_DONG";

  return prisma.doi_tuong_nghi_phep.update({
    where: { id_doi_tuong_nghi: id },
    data: { trang_thai: nextStatus },
    include,
  });
};

export const doituongnghiphepRepository = {
  getDataDoiTuongNghiPhep,
  getDetailDoiTuongNghiPhep,
  findByCode,
  createDoiTuongNghiPhep,
  updateDoiTuongNghiPhep,
  deleteDoiTuongNghiPhep,
};

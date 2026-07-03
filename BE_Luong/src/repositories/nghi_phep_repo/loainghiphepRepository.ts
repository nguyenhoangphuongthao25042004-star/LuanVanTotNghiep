import { prisma } from "../../config/prisma";

const loaiNghiPhepInclude = {
  _count: {
    select: {
      chinh_sach_nghi_phep: true,
      han_muc_nghi_phep_nv: true,
      don_nghi_phep: true,
      doi_tuong_nghi_phep: true,
    },
  },
};

const getDataLoaiNghiPhep = async () => {
  return prisma.loai_nghi_phep.findMany({
    include: loaiNghiPhepInclude,
    orderBy: { id_loai_nghi: "asc" },
  });
};

const getDetailLoaiNghiPhep = async (id: string) => {
  return prisma.loai_nghi_phep.findUnique({
    where: { id_loai_nghi: id },
    include: loaiNghiPhepInclude,
  });
};

const getByMaLoai = async (maLoai: string) => {
  return prisma.loai_nghi_phep.findUnique({
    where: { ma_loai: maLoai },
  });
};

const createLoaiNghiPhep = async (data: any) => {
  return prisma.loai_nghi_phep.create({
    data,
    include: loaiNghiPhepInclude,
  });
};

const updateLoaiNghiPhep = async (id: string, data: any) => {
  return prisma.loai_nghi_phep.update({
    where: { id_loai_nghi: id },
    data,
    include: loaiNghiPhepInclude,
  });
};

const deleteLoaiNghiPhep = async (id: string) => {
  return prisma.loai_nghi_phep.update({
    where: { id_loai_nghi: id },
    data: { trang_thai: "NGUNG_HOAT_DONG" },
    include: loaiNghiPhepInclude,
  });
};

export const loainghiphepRepository = {
  getDataLoaiNghiPhep,
  getDetailLoaiNghiPhep,
  getByMaLoai,
  createLoaiNghiPhep,
  updateLoaiNghiPhep,
  deleteLoaiNghiPhep,
};


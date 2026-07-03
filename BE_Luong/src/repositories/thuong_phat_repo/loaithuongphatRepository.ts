import { prisma } from "../../config/prisma";

const loaiThuongPhatInclude = {
  _count: {
    select: {
      muc_thuong_phat: true,
    },
  },
};

const loaiThuongPhatDetailInclude = {
  ...loaiThuongPhatInclude,
  muc_thuong_phat: {
    orderBy: { ngay_ap_dung: "desc" as const },
  },
};

const getDataLoaiThuongPhat = async () => {
  return prisma.loai_thuong_phat.findMany({
    include: loaiThuongPhatInclude,
    orderBy: { id_loai_tp: "asc" },
  });
};

const getDetailLoaiThuongPhat = async (id: string) => {
  return prisma.loai_thuong_phat.findUnique({
    where: { id_loai_tp: id },
    include: loaiThuongPhatDetailInclude,
  });
};

const createLoaiThuongPhat = async (data: any) => {
  return prisma.loai_thuong_phat.create({
    data,
    include: loaiThuongPhatInclude,
  });
};

const updateLoaiThuongPhat = async (id: string, data: any) => {
  return prisma.loai_thuong_phat.update({
    where: { id_loai_tp: id },
    data,
    include: loaiThuongPhatInclude,
  });
};

const deleteLoaiThuongPhat = async (id: string) => {
  return prisma.loai_thuong_phat.update({
    where: { id_loai_tp: id },
    data: { trang_thai: "NGUNG_HOAT_DONG" },
    include: loaiThuongPhatInclude,
  });
};

export const loaithuongphatRepository = {
  getDataLoaiThuongPhat,
  getDetailLoaiThuongPhat,
  createLoaiThuongPhat,
  updateLoaiThuongPhat,
  deleteLoaiThuongPhat,
};


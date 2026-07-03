import { prisma } from "../../config/prisma";
import { getTodayDate } from "../../utils/ngaythang";

const mucThuongPhatInclude = {
  loai_thuong_phat: true,
  _count: {
    select: {
      quyet_dinh_thuong_phat: true,
    },
  },
};

const getDataMucThuongPhat = async () => {
  return prisma.muc_thuong_phat.findMany({
    include: mucThuongPhatInclude,
    orderBy: [{ ngay_ap_dung: "desc" }, { id_muc_tp: "asc" }],
  });
};

const getDetailMucThuongPhat = async (id: string) => {
  return prisma.muc_thuong_phat.findUnique({
    where: { id_muc_tp: id },
    include: mucThuongPhatInclude,
  });
};

const createMucThuongPhat = async (data: any) => {
  return prisma.muc_thuong_phat.create({
    data,
    include: mucThuongPhatInclude,
  });
};

const updateMucThuongPhat = async (id: string, data: any) => {
  return prisma.muc_thuong_phat.update({
    where: { id_muc_tp: id },
    data,
    include: mucThuongPhatInclude,
  });
};

const deleteMucThuongPhat = async (id: string) => {
  return prisma.muc_thuong_phat.update({
    where: { id_muc_tp: id },
    data: {
      trang_thai: "NGUNG_AP_DUNG",
      ngay_ket_thuc: getTodayDate(),
    },
    include: mucThuongPhatInclude,
  });
};

export const mucthuongphatRepository = {
  getDataMucThuongPhat,
  getDetailMucThuongPhat,
  createMucThuongPhat,
  updateMucThuongPhat,
  deleteMucThuongPhat,
};


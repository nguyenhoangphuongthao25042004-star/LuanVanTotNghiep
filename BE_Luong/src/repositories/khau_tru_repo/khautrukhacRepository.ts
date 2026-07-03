import { prisma } from "../../config/prisma";

const khauTruKhacInclude = {
  loai_khau_tru: true,
  _count: {
    select: {
      lich_su_khau_tru_khac_nv: true,
    },
  },
};

const getDataKhauTruKhac = async () => {
  return prisma.khau_tru_khac.findMany({
    include: khauTruKhacInclude,
    orderBy: { id_khau_tru: "asc" },
  });
};

const getDetailKhauTruKhac = async (id: string) => {
  return prisma.khau_tru_khac.findUnique({
    where: { id_khau_tru: id },
    include: khauTruKhacInclude,
  });
};

const createKhauTruKhac = async (data: any) => {
  return prisma.khau_tru_khac.create({
    data,
    include: khauTruKhacInclude,
  });
};

const updateKhauTruKhac = async (id: string, data: any) => {
  return prisma.khau_tru_khac.update({
    where: { id_khau_tru: id },
    data,
    include: khauTruKhacInclude,
  });
};

const deleteKhauTruKhac = async (id: string) => {
  return prisma.khau_tru_khac.update({
    where: { id_khau_tru: id },
    data: { trang_thai: "NGUNG_AP_DUNG" },
    include: khauTruKhacInclude,
  });
};

export const khautrukhacRepository = {
  getDataKhauTruKhac,
  getDetailKhauTruKhac,
  createKhauTruKhac,
  updateKhauTruKhac,
  deleteKhauTruKhac,
};


import { prisma } from "../../config/prisma";
import { getTodayDate } from "../../utils/ngaythang";

const giamTruGiaCanhInclude = {
  _count: {
    select: {
      lich_su_thue_tncn: true,
    },
  },
};

const getDataGiamTruGiaCanh = async () => {
  return prisma.giam_tru_gia_canh.findMany({
    include: giamTruGiaCanhInclude,
    orderBy: { ngay_ap_dung: "desc" },
  });
};

const getDetailGiamTruGiaCanh = async (id: string) => {
  return prisma.giam_tru_gia_canh.findUnique({
    where: { id_giam_tru: id },
    include: giamTruGiaCanhInclude,
  });
};

const createGiamTruGiaCanh = async (data: any) => {
  return prisma.giam_tru_gia_canh.create({
    data,
    include: giamTruGiaCanhInclude,
  });
};

const updateGiamTruGiaCanh = async (id: string, data: any) => {
  return prisma.giam_tru_gia_canh.update({
    where: { id_giam_tru: id },
    data,
    include: giamTruGiaCanhInclude,
  });
};

const deleteGiamTruGiaCanh = async (id: string) => {
  return prisma.giam_tru_gia_canh.update({
    where: { id_giam_tru: id },
    data: { ngay_ket_thuc: getTodayDate() },
    include: giamTruGiaCanhInclude,
  });
};

export const giamtrugiacanhRepository = {
  getDataGiamTruGiaCanh,
  getDetailGiamTruGiaCanh,
  createGiamTruGiaCanh,
  updateGiamTruGiaCanh,
  deleteGiamTruGiaCanh,
};

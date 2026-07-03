import { prisma } from "../../config/prisma";
import { getTodayDate } from "../../utils/ngaythang";

const getDataCauHinhOT = async () => {
  return prisma.cau_hinh_ot.findMany({
    orderBy: [{ ngay_ap_dung: "desc" }, { id_cau_hinh_ot: "asc" }],
  });
};

const getDetailCauHinhOT = async (id: string) => {
  return prisma.cau_hinh_ot.findUnique({
    where: { id_cau_hinh_ot: id },
  });
};

const createCauHinhOT = async (data: any) => {
  return prisma.cau_hinh_ot.create({ data });
};

const updateCauHinhOT = async (id: string, data: any) => {
  return prisma.cau_hinh_ot.update({
    where: { id_cau_hinh_ot: id },
    data,
  });
};

const deleteCauHinhOT = async (id: string) => {
  return prisma.cau_hinh_ot.update({
    where: { id_cau_hinh_ot: id },
    data: {
      trang_thai: "NGUNG_AP_DUNG",
      ngay_ket_thuc: getTodayDate(),
    },
  });
};

export const cauhinhotRepository = {
  getDataCauHinhOT,
  getDetailCauHinhOT,
  createCauHinhOT,
  updateCauHinhOT,
  deleteCauHinhOT,
};


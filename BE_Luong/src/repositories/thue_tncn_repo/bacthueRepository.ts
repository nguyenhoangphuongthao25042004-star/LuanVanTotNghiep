import { prisma } from "../../config/prisma";
import { getTodayDate } from "../../utils/ngaythang";

const getDataBacThue = async () => {
  return prisma.bac_thue_tncn.findMany({
    orderBy: [{ ngay_ap_dung: "desc" }, { thu_nhap_tu: "asc" }],
  });
};

const getDetailBacThue = async (id: string) => {
  return prisma.bac_thue_tncn.findUnique({
    where: { id_bac_thue: id },
  });
};

const createBacThue = async (data: any) => {
  return prisma.bac_thue_tncn.create({ data });
};

const updateBacThue = async (id: string, data: any) => {
  return prisma.bac_thue_tncn.update({
    where: { id_bac_thue: id },
    data,
  });
};

const deleteBacThue = async (id: string) => {
  return prisma.bac_thue_tncn.update({
    where: { id_bac_thue: id },
    data: { ngay_ket_thuc: getTodayDate() },
  });
};

// Kiểm tra check trùng khoảng thuế (tránh trùng lặp)
const findOverlappingBacThue = async (
  thuNhapTu: number,
  thuNhapDen: number,
  ngayApDung: Date,
  excludeId?: string,
) => {
  return prisma.bac_thue_tncn.findFirst({
    where: {
      ...(excludeId ? { id_bac_thue: { not: excludeId } } : {}),
      ngay_ap_dung: ngayApDung,
      thu_nhap_tu: { lt: thuNhapDen },
      thu_nhap_den: { gt: thuNhapTu },
    },
  });
};

export const bacthueRepository = {
  getDataBacThue,
  getDetailBacThue,
  createBacThue,
  updateBacThue,
  deleteBacThue,
  findOverlappingBacThue,
};

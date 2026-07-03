import { prisma } from "../../config/prisma";
import { getTodayDate } from "../../utils/ngaythang";

const nvDoiTuongInclude = {
  nhan_vien: true,
  doi_tuong_nghi_phep: true,
  chinh_sach_nghi_phep: true,
  don_nghi_phep: true,
};

const getDataNvDoiTuong = async (filters: any = {}) => {
  return prisma.nv_doi_tuong.findMany({
    where: {
      ...(filters.cccd_nv ? { cccd_nv: filters.cccd_nv } : {}),
      ...(filters.id_doi_tuong_nghi ? { id_doi_tuong_nghi: filters.id_doi_tuong_nghi } : {}),
      ...(filters.trang_thai ? { trang_thai: filters.trang_thai } : {}),
    },
    include: nvDoiTuongInclude,
    orderBy: [{ ngay_bat_dau: "desc" }],
  });
};

const getDetailNvDoiTuong = async (id: string) => {
  return prisma.nv_doi_tuong.findUnique({
    where: { id_nv_doi_tuong: id },
    include: nvDoiTuongInclude,
  });
};

const createNvDoiTuong = async (data: any) => {
  return prisma.nv_doi_tuong.create({
    data,
    include: nvDoiTuongInclude,
  });
};

const updateNvDoiTuong = async (id: string, data: any) => {
  return prisma.nv_doi_tuong.update({
    where: { id_nv_doi_tuong: id },
    data,
    include: nvDoiTuongInclude,
  });
};

const deleteNvDoiTuong = async (id: string) => {
  return prisma.nv_doi_tuong.update({
    where: { id_nv_doi_tuong: id },
    data: {
      trang_thai: "HET_HIEU_LUC",
      ngay_ket_thuc: getTodayDate(),
    },
    include: nvDoiTuongInclude,
  });
};

export const nvdoituongRepository = {
  getDataNvDoiTuong,
  getDetailNvDoiTuong,
  createNvDoiTuong,
  updateNvDoiTuong,
  deleteNvDoiTuong,
};

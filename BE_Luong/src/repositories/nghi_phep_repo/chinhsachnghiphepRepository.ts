import { prisma } from "../../config/prisma";
import { getTodayDate } from "../../utils/ngaythang";

const chinhSachNghiPhepInclude = {
  loai_nghi_phep: true,
  doi_tuong_nghi_phep: true,
  _count: {
    select: {
      nv_doi_tuong: true,
      don_nghi_phep: true,
    },
  },
};

const getDataChinhSachNghiPhep = async () => {
  return prisma.chinh_sach_nghi_phep.findMany({
    include: chinhSachNghiPhepInclude,
    orderBy: [{ nam: "desc" }, { id_chinh_sach: "asc" }],
  });
};

const getDetailChinhSachNghiPhep = async (id: string) => {
  return prisma.chinh_sach_nghi_phep.findUnique({
    where: { id_chinh_sach: id },
    include: chinhSachNghiPhepInclude,
  });
};

const findDuplicateChinhSach = async (
  idLoaiNghi: string,
  nam: number,
  doiTuongApDung: string,
  giaTriDoiTuong: string | null,
  excludeId?: string,
) => {
  return prisma.chinh_sach_nghi_phep.findFirst({
    where: {
      ...(excludeId ? { id_chinh_sach: { not: excludeId } } : {}),
      id_loai_nghi: idLoaiNghi,
      nam,
      doi_tuong_ap_dung: doiTuongApDung,
      gia_tri_doi_tuong: giaTriDoiTuong,
      trang_thai: "AP_DUNG",
    },
  });
};

const getDoiTuongNghiPhep = async (id: string) => {
  return prisma.doi_tuong_nghi_phep.findUnique({
    where: { id_doi_tuong_nghi: id },
  });
};

const createChinhSachNghiPhep = async (data: any) => {
  return prisma.chinh_sach_nghi_phep.create({
    data,
    include: chinhSachNghiPhepInclude,
  });
};

const updateChinhSachNghiPhep = async (id: string, data: any) => {
  return prisma.chinh_sach_nghi_phep.update({
    where: { id_chinh_sach: id },
    data,
    include: chinhSachNghiPhepInclude,
  });
};

const deleteChinhSachNghiPhep = async (id: string) => {
  return prisma.chinh_sach_nghi_phep.update({
    where: { id_chinh_sach: id },
    data: {
      trang_thai: "NGUNG_AP_DUNG",
      ngay_ket_thuc: getTodayDate(),
    },
    include: chinhSachNghiPhepInclude,
  });
};

export const chinhsachnghiphepRepository = {
  getDataChinhSachNghiPhep,
  getDetailChinhSachNghiPhep,
  getDoiTuongNghiPhep,
  findDuplicateChinhSach,
  createChinhSachNghiPhep,
  updateChinhSachNghiPhep,
  deleteChinhSachNghiPhep,
};


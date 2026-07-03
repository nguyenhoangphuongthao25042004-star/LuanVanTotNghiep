import { prisma } from "../../config/prisma";

const baoHiemInclude = {
  loai_khau_tru: true,
  _count: {
    select: {
      lich_su_bao_hiem_nv: true,
    },
  },
};

const GetDataBaoHiem = async () => {
  return prisma.bao_hiem.findMany({
    include: baoHiemInclude,
    orderBy: { id_bao_hiem: "asc" },
  });
};

const GetDetailBaoHiem = async (id: string) => {
  return prisma.bao_hiem.findUnique({
    where: { id_bao_hiem: id },
    include: baoHiemInclude,
  });
};

const CreateBaoHiem = async (data: any) => {
  return prisma.bao_hiem.create({
    data,
    include: baoHiemInclude,
  });
};

const UpdateBaoHiem = async (id: string, data: any) => {
  return prisma.bao_hiem.update({
    where: { id_bao_hiem: id },
    data,
    include: baoHiemInclude,
  });
};

const DeleteBaoHiem = async (id: string) => {
  return prisma.bao_hiem.update({
    where: { id_bao_hiem: id },
    data: { trang_thai: "NGUNG_AP_DUNG" },
    include: baoHiemInclude,
  });
};

export const baohiemRepository = {
  GetDataBaoHiem,
  GetDetailBaoHiem,
  CreateBaoHiem,
  UpdateBaoHiem,
  DeleteBaoHiem,
};


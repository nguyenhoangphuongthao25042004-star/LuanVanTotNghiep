import { prisma } from "../config/prisma";
const findAll = async () => {
  return prisma.chuc_vu.findMany({
    include: {
      _count: {
        select: {
          quyet_dinh_nhan_su: true,
          phu_cap: true,
        },
      },
    },
  });
};

const findByID = async (id: string) => {
  return await prisma.chuc_vu.findUnique({
    where: {
      id_chuc_vu: id,
    },
    include: {
      _count: {
        select: {
          quyet_dinh_nhan_su: true,
          phu_cap: true,
        },
      },
    },
  });
};

const create = async (data: any) => {
  return await prisma.chuc_vu.create({
    data,
  });
};

const update = async (id: string, data: any) => {
  return await prisma.chuc_vu.update({
    where: {
      id_chuc_vu: id,
    },
    data,
  });
};

const softdelete = async (id: string) => {
  return await prisma.chuc_vu.update({
    where: {
      id_chuc_vu: id,
    },
    data: {
      trang_thai: 'ngung_hoat_dong',
    },
  });
};

const getEmployeesByPosId = async (id_chuc_vu: string) => {
  return await prisma.nhan_vien.findMany({
    where: {
      quyet_dinh_nhan_su: {
        some: {
          id_chuc_vu_moi: id_chuc_vu,
          trang_thai: "HIEU_LUC",
        },
      },
    },
    include: {
      quyet_dinh_nhan_su: {
        where: { trang_thai: "HIEU_LUC" },
        include: {
          phong_ban: true,
        },
      },
    },
  });
};

export const chucVuRepository = {
  findAll,
  findByID,
  create,
  update,
  softdelete,
  getEmployeesByPosId,
};

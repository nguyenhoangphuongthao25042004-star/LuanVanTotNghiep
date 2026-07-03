import { prisma } from "../config/prisma";

const removedP1CriteriaFlow = async () => {
  throw new Error("P1_CRITERIA_FLOW_REMOVED");
};

const p1SalaryInclude = {
  chuc_vu: true,
  cau_hinh_luong: true,
  bang_luong_chuc_vu: {
    orderBy: {
      bac: "asc" as const,
    },
  },
};

const getAllCauHinhLuong = async () => {
  return prisma.cau_hinh_luong.findMany({
    orderBy: { id: "asc" },
  });
};

const getCauHinhLuongById = async (id: string) => {
  return prisma.cau_hinh_luong.findUnique({
    where: { id },
  });
};

const getActiveCauHinhLuong = async () => {
  return prisma.cau_hinh_luong.findFirst({
    where: { trang_thai: "AP_DUNG" },
    orderBy: { id: "desc" },
  });
};

const createCauHinhLuong = async (data: any) => {
  return prisma.$transaction(async (tx) => {
    if (data.trang_thai === "AP_DUNG") {
      await tx.cau_hinh_luong.updateMany({
        where: { trang_thai: "AP_DUNG" },
        data: { trang_thai: "NGUNG_AP_DUNG" },
      });
    }

    return tx.cau_hinh_luong.create({ data });
  });
};

const updateCauHinhLuong = async (id: string, data: any) => {
  return prisma.cau_hinh_luong.update({
    where: { id },
    data,
  });
};

const deleteCauHinhLuong = async (id: string) => {
  return prisma.cau_hinh_luong.update({
    where: { id },
    data: {
      trang_thai: "NGUNG_AP_DUNG",
    },
  });
};

const getChucVuById = async (id: string) => {
  return prisma.chuc_vu.findUnique({
    where: { id_chuc_vu: id },
  });
};

const getAllCvuDanhGia = async (filters: any = {}) => {
  return prisma.cau_hinh_luong_p1_chuc_vu.findMany({
    where: {
      ...(filters.id_chuc_vu ? { id_chuc_vu: filters.id_chuc_vu } : {}),
      ...(filters.trang_thai ? { trang_thai: filters.trang_thai } : {}),
    },
    include: p1SalaryInclude,
    orderBy: [{ trang_thai: "asc" }, { id_chuc_vu: "asc" }],
  });
};

const getCvuDanhGiaById = async (id: string) => {
  return prisma.cau_hinh_luong_p1_chuc_vu.findUnique({
    where: { id_cau_hinh_p1: id },
    include: p1SalaryInclude,
  });
};

const createCvuDanhGiaWithSalary = async (
  cauHinhP1: any,
  _chiTiet: any[],
  bangLuong: any[],
) => {
  return prisma.$transaction(async (tx) => {
    await tx.cau_hinh_luong_p1_chuc_vu.updateMany({
      where: {
        id_chuc_vu: cauHinhP1.id_chuc_vu,
        trang_thai: "AP_DUNG",
      },
      data: {
        trang_thai: "NGUNG_AP_DUNG",
      },
    });

    await tx.bang_luong_chuc_vu.updateMany({
      where: {
        cau_hinh_luong_p1_chuc_vu: {
          id_chuc_vu: cauHinhP1.id_chuc_vu,
        },
        trang_thai: "AP_DUNG",
      },
      data: {
        trang_thai: "NGUNG_AP_DUNG",
      },
    });

    await tx.cau_hinh_luong_p1_chuc_vu.create({
      data: cauHinhP1,
    });

    if (bangLuong.length > 0) {
      await tx.bang_luong_chuc_vu.createMany({
        data: bangLuong,
      });
    }

    return tx.cau_hinh_luong_p1_chuc_vu.findUnique({
      where: { id_cau_hinh_p1: cauHinhP1.id_cau_hinh_p1 },
      include: p1SalaryInclude,
    });
  });
};

const recalculateCvuDanhGiaSalary = async (
  id: string,
  cauHinhP1: any,
  bangLuong: any[],
) => {
  return prisma.$transaction(async (tx) => {
    await tx.cau_hinh_luong_p1_chuc_vu.update({
      where: { id_cau_hinh_p1: id },
      data: cauHinhP1,
    });

    for (const item of bangLuong) {
      await tx.bang_luong_chuc_vu.upsert({
        where: {
          id_cau_hinh_p1_bac: {
            id_cau_hinh_p1: id,
            bac: item.bac,
          },
        },
        update: {
          ty_le: item.ty_le,
          luong: item.luong,
          ngay_ap_dung: item.ngay_ap_dung,
          trang_thai: item.trang_thai || "AP_DUNG",
        },
        create: item,
      });
    }

    await tx.bang_luong_chuc_vu.updateMany({
      where: {
        id_cau_hinh_p1: id,
        bac: {
          notIn: bangLuong.map((item) => item.bac),
        },
      },
      data: {
        trang_thai: "NGUNG_AP_DUNG",
      },
    });

    return tx.cau_hinh_luong_p1_chuc_vu.findUnique({
      where: { id_cau_hinh_p1: id },
      include: p1SalaryInclude,
    });
  });
};

const countActiveQuyetDinhLuongByCvuDanhGia = async (id: string) => {
  return prisma.quyet_dinh_luong.count({
    where: {
      trang_thai: "HIEU_LUC",
      bang_luong_chuc_vu: {
        id_cau_hinh_p1: id,
      },
    },
  });
};

const softDeleteCvuDanhGia = async (id: string) => {
  return prisma.$transaction(async (tx) => {
    await tx.bang_luong_chuc_vu.updateMany({
      where: {
        id_cau_hinh_p1: id,
      },
      data: {
        trang_thai: "NGUNG_AP_DUNG",
      },
    });

    return tx.cau_hinh_luong_p1_chuc_vu.update({
      where: {
        id_cau_hinh_p1: id,
      },
      data: {
        trang_thai: "NGUNG_AP_DUNG",
      },
      include: p1SalaryInclude,
    });
  });
};

export const danhgiaRepository = {
  getAllNhom: removedP1CriteriaFlow,
  getNhomById: removedP1CriteriaFlow,
  createNhom: removedP1CriteriaFlow,
  updateNhom: removedP1CriteriaFlow,
  deleteNhom: removedP1CriteriaFlow,
  getAllTieuChi: removedP1CriteriaFlow,
  getTieuChiById: removedP1CriteriaFlow,
  getTieuChiByIds: removedP1CriteriaFlow,
  getTieuChiByCodeLevel: removedP1CriteriaFlow,
  createTieuChi: removedP1CriteriaFlow,
  updateTieuChi: removedP1CriteriaFlow,
  syncTieuChiUsage: removedP1CriteriaFlow,
  getCvuDanhGiaIdsUsingTieuChi: removedP1CriteriaFlow,
  deleteTieuChi: removedP1CriteriaFlow,
  getMaxDiemByTieuChi: removedP1CriteriaFlow,
  getAllCauHinhHeSo: removedP1CriteriaFlow,
  getCauHinhHeSoById: removedP1CriteriaFlow,
  getActiveCauHinhHeSo: removedP1CriteriaFlow,
  createCauHinhHeSo: removedP1CriteriaFlow,
  updateCauHinhHeSo: removedP1CriteriaFlow,
  updateAllCauHinhHeSoDiemToiDa: removedP1CriteriaFlow,
  deleteCauHinhHeSo: removedP1CriteriaFlow,
  getAllCauHinhLuong,
  getCauHinhLuongById,
  getActiveCauHinhLuong,
  createCauHinhLuong,
  updateCauHinhLuong,
  deleteCauHinhLuong,
  getChucVuById,
  getAllCvuDanhGia,
  getCvuDanhGiaById,
  createCvuDanhGiaWithSalary,
  recalculateCvuDanhGiaSalary,
  countActiveQuyetDinhLuongByCvuDanhGia,
  softDeleteCvuDanhGia,
};

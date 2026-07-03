import { prisma } from "../config/prisma";

const nhomChucDanhInclude = {
  chuc_vu: {
    orderBy: { id_chuc_vu: "asc" as const },
  },
  _count: {
    select: { chuc_vu: true },
  },
};

const danhMucTieuChiInclude = {
  nhom_danh_gia_p2: true,
  _count: {
    select: {
      cau_hinh_tieu_chi_chuc_vu: true,
      cau_hinh_tieu_chi_nhom_chuc_danh: true,
      chi_tiet_danh_gia_p2: true,
    },
  },
};

const nhomDanhGiaP2Include = {
  danh_muc_tieu_chi: {
    orderBy: { id: "asc" as const },
  },
  _count: {
    select: {
      danh_muc_tieu_chi: true,
    },
  },
};

const cauHinhTieuChiInclude = {
  chuc_vu: true,
  tieu_chi: true,
};

const cauHinhTieuChiNhomInclude = {
  nhom_chuc_danh: true,
  tieu_chi: {
    include: {
      nhom_danh_gia_p2: true,
    },
  },
};

const currentEmployeeInclude = {
  quyet_dinh_nhan_su: {
    where: { trang_thai: "HIEU_LUC" },
    orderBy: { ngay_hieu_luc: "desc" as const },
    take: 1,
    include: {
      chuc_vu: true,
      phong_ban: true,
    },
  },
  quyet_dinh_luong: {
    where: { trang_thai: "HIEU_LUC" },
    orderBy: { ngay_ap_dung: "desc" as const },
    include: {
      bang_luong_chuc_vu: true,
    },
  },
};

const phieuInclude = {
  nhan_vien: {
    include: currentEmployeeInclude,
  },
  manager: {
    include: currentEmployeeInclude,
  },
  chi_tiet_danh_gia_p2: {
    orderBy: { id: "asc" as const },
    include: { tieu_chi: true },
  },
};

const kyDanhGiaOrderBy = [
  { ngay_bat_dau: "desc" as const },
  { id: "desc" as const },
];

const syncKyDanhGiaTrangThai = async (today: Date) => {
  return prisma.$transaction(async (tx) => {
    await tx.ky_danh_gia_p2.updateMany({
      where: {
        trang_thai: "SAP_DIEN_RA",
        ngay_bat_dau: { lte: today },
        ngay_ket_thuc: { gte: today },
      },
      data: { trang_thai: "DANG_DIEN_RA" },
    });

    await tx.ky_danh_gia_p2.updateMany({
      where: {
        trang_thai: { in: ["SAP_DIEN_RA", "DANG_DIEN_RA"] },
        ngay_ket_thuc: { lt: today },
      },
      data: { trang_thai: "HOAN_THANH" },
    });
  });
};

const getAllKyDanhGia = async (filters: any = {}) => {
  return prisma.ky_danh_gia_p2.findMany({
    where: {
      ...(filters.trang_thai ? { trang_thai: String(filters.trang_thai) } : {}),
    },
    orderBy: kyDanhGiaOrderBy,
  });
};

const getKyDanhGiaById = async (id: string) => {
  return prisma.ky_danh_gia_p2.findUnique({
    where: { id },
  });
};

const createKyDanhGia = async (data: any) => {
  return prisma.ky_danh_gia_p2.create({ data });
};

const softDeleteKyDanhGia = async (id: string) => {
  return prisma.ky_danh_gia_p2.update({
    where: { id },
    data: { trang_thai: "DA_XOA" },
  });
};

const getActiveKyDanhGia = async (today: Date) => {
  return prisma.ky_danh_gia_p2.findMany({
    where: {
      trang_thai: "DANG_DIEN_RA",
      ngay_bat_dau: { lte: today },
      ngay_ket_thuc: { gte: today },
    },
    orderBy: kyDanhGiaOrderBy,
  });
};

const getAllNhomChucDanh = async () => {
  return prisma.nhom_chuc_danh.findMany({
    include: nhomChucDanhInclude,
    orderBy: { id_nhom_chuc_danh: "asc" },
  });
};

const getNhomChucDanhById = async (id: string) => {
  return prisma.nhom_chuc_danh.findUnique({
    where: { id_nhom_chuc_danh: id },
    include: nhomChucDanhInclude,
  });
};

const getNhomChucDanhByName = async (tenNhom: string, excludeId?: string) => {
  return prisma.nhom_chuc_danh.findFirst({
    where: {
      ten_nhom: tenNhom,
      ...(excludeId ? { id_nhom_chuc_danh: { not: excludeId } } : {}),
    },
  });
};

const createNhomChucDanh = async (data: any) => {
  return prisma.nhom_chuc_danh.create({
    data,
    include: nhomChucDanhInclude,
  });
};

const createNhomChucDanhWithChucVu = async (data: any, chucVuIds: string[]) => {
  return prisma.$transaction(async (tx) => {
    await tx.nhom_chuc_danh.create({ data });
    if (chucVuIds.length > 0) {
      await tx.chuc_vu.updateMany({
        where: { id_chuc_vu: { in: chucVuIds } },
        data: { id_nhom_chuc_danh: data.id_nhom_chuc_danh },
      });
    }
    return tx.nhom_chuc_danh.findUnique({
      where: { id_nhom_chuc_danh: data.id_nhom_chuc_danh },
      include: nhomChucDanhInclude,
    });
  });
};

const updateNhomChucDanh = async (
  id: string,
  data: any,
  chucVuIds?: string[],
) => {
  return prisma.$transaction(async (tx) => {
    await tx.nhom_chuc_danh.update({
      where: { id_nhom_chuc_danh: id },
      data,
    });

    if (chucVuIds) {
      await tx.chuc_vu.updateMany({
        where: { id_nhom_chuc_danh: id },
        data: { id_nhom_chuc_danh: null },
      });
      if (chucVuIds.length > 0) {
        await tx.chuc_vu.updateMany({
          where: { id_chuc_vu: { in: chucVuIds } },
          data: { id_nhom_chuc_danh: id },
        });
      }
    }

    return tx.nhom_chuc_danh.findUnique({
      where: { id_nhom_chuc_danh: id },
      include: nhomChucDanhInclude,
    });
  });
};

const deleteNhomChucDanh = async (id: string) => {
  return prisma.nhom_chuc_danh.delete({
    where: { id_nhom_chuc_danh: id },
  });
};

const getChucVuByIds = async (ids: string[]) => {
  return prisma.chuc_vu.findMany({
    where: { id_chuc_vu: { in: ids } },
    include: { nhom_chuc_danh: true },
  });
};

const getAllNhomDanhGiaP2 = async () => {
  return prisma.nhom_danh_gia_p2.findMany({
    include: nhomDanhGiaP2Include,
    orderBy: { id: "asc" },
  });
};

const getNhomDanhGiaP2ById = async (id: string) => {
  return prisma.nhom_danh_gia_p2.findUnique({
    where: { id },
    include: nhomDanhGiaP2Include,
  });
};

const getNhomDanhGiaP2ByName = async (tenNhom: string, excludeId?: string) => {
  return prisma.nhom_danh_gia_p2.findFirst({
    where: {
      ten_nhom: tenNhom,
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
  });
};

const createNhomDanhGiaP2 = async (data: any) => {
  return prisma.nhom_danh_gia_p2.create({
    data,
    include: nhomDanhGiaP2Include,
  });
};

const updateNhomDanhGiaP2 = async (id: string, data: any) => {
  return prisma.nhom_danh_gia_p2.update({
    where: { id },
    data,
    include: nhomDanhGiaP2Include,
  });
};

const deleteNhomDanhGiaP2 = async (id: string) => {
  return prisma.nhom_danh_gia_p2.delete({ where: { id } });
};

const getAllDanhMucTieuChi = async () => {
  return prisma.danh_muc_tieu_chi.findMany({
    include: danhMucTieuChiInclude,
    orderBy: { id: "asc" },
  });
};

const getDanhMucTieuChiById = async (id: string) => {
  return prisma.danh_muc_tieu_chi.findUnique({
    where: { id },
    include: danhMucTieuChiInclude,
  });
};

const getDanhMucTieuChiByName = async (tenTieuChi: string, excludeId?: string) => {
  return prisma.danh_muc_tieu_chi.findFirst({
    where: {
      ten_tieu_chi: tenTieuChi,
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
  });
};

const createDanhMucTieuChi = async (data: any) => {
  return prisma.danh_muc_tieu_chi.create({
    data,
    include: danhMucTieuChiInclude,
  });
};

const updateDanhMucTieuChi = async (id: string, data: any) => {
  return prisma.danh_muc_tieu_chi.update({
    where: { id },
    data,
    include: danhMucTieuChiInclude,
  });
};

const deleteDanhMucTieuChi = async (id: string) => {
  return prisma.danh_muc_tieu_chi.delete({ where: { id } });
};

const getChucVuById = async (id: string) => {
  return prisma.chuc_vu.findUnique({
    where: { id_chuc_vu: id },
    include: {
      nhom_chuc_danh: true,
      cau_hinh_tieu_chi_chuc_vu: {
        include: { tieu_chi: true },
        orderBy: { id_tieu_chi: "asc" },
      },
    },
  });
};

const getNhomChucDanhForP2 = async (id: string) => {
  return prisma.nhom_chuc_danh.findUnique({
    where: { id_nhom_chuc_danh: id },
    include: {
      cau_hinh_tieu_chi_nhom_chuc_danh: {
        include: cauHinhTieuChiNhomInclude,
        orderBy: { id_tieu_chi: "asc" },
      },
      chuc_vu: {
        orderBy: { id_chuc_vu: "asc" },
      },
    },
  });
};

const updateChucVuP2 = async (id: string, data: any) => {
  return prisma.chuc_vu.update({
    where: { id_chuc_vu: id },
    data,
    include: {
      nhom_chuc_danh: true,
      cau_hinh_tieu_chi_chuc_vu: {
        include: { tieu_chi: true },
        orderBy: { id_tieu_chi: "asc" },
      },
    },
  });
};

const getCauHinhTieuChiByChucVu = async (idChucVu: string) => {
  return prisma.cau_hinh_tieu_chi_chuc_vu.findMany({
    where: { id_chuc_vu: idChucVu },
    include: cauHinhTieuChiInclude,
    orderBy: { id_tieu_chi: "asc" },
  });
};

const getCauHinhTieuChiByNhomChucDanh = async (idNhomChucDanh: string) => {
  return prisma.cau_hinh_tieu_chi_nhom_chuc_danh.findMany({
    where: { id_nhom_chuc_danh: idNhomChucDanh },
    include: cauHinhTieuChiNhomInclude,
    orderBy: { id_tieu_chi: "asc" },
  });
};

const replaceCauHinhTieuChiByNhomChucDanh = async (
  idNhomChucDanh: string,
  configs: any[],
) => {
  return prisma.$transaction(async (tx) => {
    await tx.cau_hinh_tieu_chi_nhom_chuc_danh.deleteMany({
      where: { id_nhom_chuc_danh: idNhomChucDanh },
    });

    if (configs.length > 0) {
      await tx.cau_hinh_tieu_chi_nhom_chuc_danh.createMany({ data: configs });
    }

    return tx.cau_hinh_tieu_chi_nhom_chuc_danh.findMany({
      where: { id_nhom_chuc_danh: idNhomChucDanh },
      include: cauHinhTieuChiNhomInclude,
      orderBy: { id_tieu_chi: "asc" },
    });
  });
};

const replaceCauHinhTieuChiByChucVu = async (
  idChucVu: string,
  configs: any[],
) => {
  return prisma.$transaction(async (tx) => {
    await tx.cau_hinh_tieu_chi_chuc_vu.deleteMany({
      where: { id_chuc_vu: idChucVu },
    });

    if (configs.length > 0) {
      await tx.cau_hinh_tieu_chi_chuc_vu.createMany({ data: configs });
    }

    return tx.cau_hinh_tieu_chi_chuc_vu.findMany({
      where: { id_chuc_vu: idChucVu },
      include: cauHinhTieuChiInclude,
      orderBy: { id_tieu_chi: "asc" },
    });
  });
};

const getNhanVienForP2 = async (cccd: string) => {
  return prisma.nhan_vien.findUnique({
    where: { cccd },
    include: {
      quyet_dinh_nhan_su: {
        where: { trang_thai: "HIEU_LUC" },
        orderBy: { ngay_hieu_luc: "desc" },
        take: 1,
        include: {
          chuc_vu: {
            include: {
              cau_hinh_tieu_chi_chuc_vu: {
                include: { tieu_chi: true },
                orderBy: { id_tieu_chi: "asc" },
              },
              nhom_chuc_danh: true,
            },
          },
          phong_ban: true,
        },
      },
      quyet_dinh_luong: {
        where: { trang_thai: "HIEU_LUC" },
        orderBy: { ngay_ap_dung: "desc" },
        include: {
          bang_luong_chuc_vu: true,
        },
      },
    },
  });
};

const getPhieuByEmployeePeriod = async (cccdNv: string, kyDanhGia: string) => {
  return prisma.phieu_danh_gia_p2.findUnique({
    where: {
      cccd_nv_ky_danh_gia: {
        cccd_nv: cccdNv,
        ky_danh_gia: kyDanhGia,
      },
    },
    include: phieuInclude,
  });
};

const getPhieuById = async (id: string) => {
  return prisma.phieu_danh_gia_p2.findUnique({
    where: { id },
    include: phieuInclude,
  });
};

const getAllPhieu = async (filters: any = {}) => {
  return prisma.phieu_danh_gia_p2.findMany({
    where: {
      ...(filters.cccd_nv ? { cccd_nv: String(filters.cccd_nv) } : {}),
      ...(filters.cccd_manager
        ? { cccd_manager: String(filters.cccd_manager) }
        : {}),
      ...(filters.ky_danh_gia ? { ky_danh_gia: String(filters.ky_danh_gia) } : {}),
      ...(filters.trang_thai ? { trang_thai: filters.trang_thai as any } : {}),
      ...(filters.trang_thai_ky
        ? {
            ky_danh_gia: {
              in: (
                await prisma.ky_danh_gia_p2.findMany({
                  where: { trang_thai: String(filters.trang_thai_ky) },
                  select: { id: true },
                })
              ).map((item) => item.id),
            },
          }
        : {}),
    },
    include: {
      nhan_vien: {
        include: currentEmployeeInclude,
      },
      manager: {
        include: currentEmployeeInclude,
      },
    },
    orderBy: [{ ky_danh_gia: "desc" }, { created_at: "desc" }],
  });
};

const countPhieu = async () => {
  return prisma.phieu_danh_gia_p2.count();
};

const createPhieuWithDetails = async (phieu: any, details: any[]) => {
  return prisma.$transaction(async (tx) => {
    await tx.phieu_danh_gia_p2.create({ data: phieu });
    await tx.chi_tiet_danh_gia_p2.createMany({ data: details });

    return tx.phieu_danh_gia_p2.findUnique({
      where: { id: phieu.id },
      include: phieuInclude,
    });
  });
};

const updatePhieuWithDetails = async (id: string, phieu: any, details: any[]) => {
  return prisma.$transaction(async (tx) => {
    await tx.chi_tiet_danh_gia_p2.deleteMany({
      where: { id_phieu: id },
    });
    await tx.phieu_danh_gia_p2.update({
      where: { id },
      data: phieu,
    });
    if (details.length > 0) {
      await tx.chi_tiet_danh_gia_p2.createMany({ data: details });
    }

    return tx.phieu_danh_gia_p2.findUnique({
      where: { id },
      include: phieuInclude,
    });
  });
};

const updateTrangThaiPhieu = async (id: string, trangThai: any) => {
  return prisma.phieu_danh_gia_p2.update({
    where: { id },
    data: { trang_thai: trangThai },
    include: phieuInclude,
  });
};

export const p2Repository = {
  syncKyDanhGiaTrangThai,
  getAllKyDanhGia,
  getKyDanhGiaById,
  createKyDanhGia,
  softDeleteKyDanhGia,
  getActiveKyDanhGia,
  getAllNhomChucDanh,
  getNhomChucDanhById,
  getNhomChucDanhByName,
  createNhomChucDanh,
  createNhomChucDanhWithChucVu,
  updateNhomChucDanh,
  deleteNhomChucDanh,
  getChucVuByIds,
  getAllNhomDanhGiaP2,
  getNhomDanhGiaP2ById,
  getNhomDanhGiaP2ByName,
  createNhomDanhGiaP2,
  updateNhomDanhGiaP2,
  deleteNhomDanhGiaP2,
  getAllDanhMucTieuChi,
  getDanhMucTieuChiById,
  getDanhMucTieuChiByName,
  createDanhMucTieuChi,
  updateDanhMucTieuChi,
  deleteDanhMucTieuChi,
  getChucVuById,
  getNhomChucDanhForP2,
  updateChucVuP2,
  getCauHinhTieuChiByChucVu,
  getCauHinhTieuChiByNhomChucDanh,
  replaceCauHinhTieuChiByNhomChucDanh,
  replaceCauHinhTieuChiByChucVu,
  getNhanVienForP2,
  getPhieuByEmployeePeriod,
  getPhieuById,
  getAllPhieu,
  countPhieu,
  createPhieuWithDetails,
  updatePhieuWithDetails,
  updateTrangThaiPhieu,
};

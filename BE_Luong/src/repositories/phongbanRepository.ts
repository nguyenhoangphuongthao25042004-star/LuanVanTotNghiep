import { prisma } from "../config/prisma";
const findAll = async () => {
  return await prisma.phong_ban.findMany({
    include: {
      _count: {
        select: {
          quyet_dinh_nhan_su: {
            where: {
              trang_thai: "HIEU_LUC",
            },
          },
          phu_cap: true,
        },
      },

      quyet_dinh_nhan_su: {
        where: {
          trang_thai: "HIEU_LUC",
          id_chuc_vu_moi: "TP",
        },

        include: {
          nhan_vien: {
            select: {
              ho_ten: true,
            },
          },
        },
      },
    },
  });
};

const findByID = async (id: string) => {
  return await prisma.phong_ban.findUnique({
    where: {
      id_pb: id,
    },
    include: {
      _count: {
        select: {
          quyet_dinh_nhan_su: {
            where: {
              trang_thai: "HIEU_LUC",
            },
          },
          phu_cap: true,
        },
      },
    }
  });
};

const createPhongBan = async (data: any) => {
  // Clone data để không ảnh hưởng object gốc
  const processedData = { ...data };
  
  // Chuyển đổi ngày tháng nếu có
  if (processedData.ngay_thanh_lap) {
    processedData.ngay_thanh_lap = new Date(processedData.ngay_thanh_lap);
  }
  
  return await prisma.phong_ban.create({
    data: processedData,
  });
};

const updatePhongBan = async (id: string, data: any) => {
  // Xử lý dữ liệu trước khi update
  const { truong_phong, id_pb, ...cleanData } = data;
  
  // Chuyển đổi ngày tháng
  if (cleanData.ngay_thanh_lap) {
    cleanData.ngay_thanh_lap = new Date(cleanData.ngay_thanh_lap);
  }
  
  return await prisma.phong_ban.update({
    where: {
      id_pb: id,
    },
    data: cleanData,
  });
};

const getEmployeesByDeptId = async (id_pb: string) => {
  return await prisma.nhan_vien.findMany({
    where: {
      quyet_dinh_nhan_su: {
        some: {
          id_pban_moi: id_pb,
          trang_thai: "HIEU_LUC",
        },
      },
    },
    include: {
      quyet_dinh_nhan_su: {
        where: { trang_thai: "HIEU_LUC" },
        include: {
          chuc_vu: true,
        },
      },
    },
  });
};

const softdelete = async (id: string) => {
  return await prisma.phong_ban.update({
    where: {
      id_pb: id,
    },
    data: {
      trang_thai: "ngung_hoat_dong",
    },
  });
};


export const phongBanRepository = {
  findAll,
  findByID,
  createPhongBan,
  updatePhongBan,
  getEmployeesByDeptId,
  softdelete
};

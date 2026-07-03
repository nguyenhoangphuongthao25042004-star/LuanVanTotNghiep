import { prisma } from "../config/prisma";

  // Lấy danh sách tất cả nhân viên kèm tên phòng ban
  const findAll= async () => {
    return await prisma.nhan_vien.findMany({
      orderBy: {
        ngay_vao_lam: "desc",
      },
      include: {
        quyet_dinh_luong: {
          where: {trang_thai: 'HIEU_LUC'},
          include: {
            bang_luong_chuc_vu: true,
          }
        },
        quyet_dinh_nhan_su: {
          where: {trang_thai: 'HIEU_LUC'},
          include: {
            chuc_vu: true,
            phong_ban: true,
          },
        },
      },
    });
  }
  
  const findById = async (cccd: string) => {
    return await prisma.nhan_vien.findUnique({
      where: { cccd },
    });
  }

  // Tìm chi tiết một nhân viên qua CCCD 
  const findProfile= async (cccd: string) => {
    const employee = await prisma.nhan_vien.findUnique({
      where: { cccd },
      include: {
        tai_khoan: {
          include: {
            vai_tro: true,
          },
        },
        tnhan_nvien: {
          include: {
            than_nhan: true,
            moi_quan_he: true,
          },
        },
        quyet_dinh_nhan_su: {
          orderBy: {ngay_hieu_luc: "desc"},
          include: {
            chuc_vu: true,
            phong_ban: true,
            loai_qd_nhan_su: true,
          },
        },
        quyet_dinh_luong: {
          orderBy: {ngay_ap_dung: "desc"},
          include: {
            loai_qd_luong: true,
            bang_luong_chuc_vu: {
              include: {
                cau_hinh_luong_p1_chuc_vu: {
                  include: {
                    chuc_vu: true,
                  },
                },
              },
            },
        },
        },
        tai_khoan_ngan_hang:{
          include: {
            ngan_hang: true
          }
        },
        lich_su_thue_tncn: {
          orderBy: { created_at: "desc" },
          include: {
            giam_tru_gia_canh: true,
          },
        },
        lich_su_bao_hiem_nv: {
          orderBy: [{ nam: "desc" }, { thang: "desc" }],
          include: {
            bao_hiem: true,
          },
        },
        lich_su_khau_tru_khac_nv: {
          orderBy: [{ nam: "desc" }, { thang: "desc" }],
          include: {
            khau_tru_khac: true,
          },
        },
        han_muc_nghi_phep_nv: {
          orderBy: { nam: "desc" },
          include: {
            loai_nghi_phep: true,
          },
        },
        quyet_dinh_thuong_phat: {
          orderBy: { ngay_hieu_luc: "desc" },
          include: {
            muc_thuong_phat: {
              include: {
                loai_thuong_phat: true,
              },
            },
          },
        },
        nv_doi_tuong: {
          orderBy: { ngay_bat_dau: "desc" },
          include: {
            doi_tuong_nghi_phep: true,
            chinh_sach_nghi_phep: true,
            don_nghi_phep: true,
          },
        },
        don_nghi_phep: {
          orderBy: { created_at: "desc" },
          include: {
            loai_nghi_phep: true,
            doi_tuong_nghi_phep: true,
            chinh_sach_nghi_phep: true,
            nv_doi_tuong: true,
          },
        }
      },
    });

    if (!employee) return null;

    const qdNhanSuHienTai =
      employee.quyet_dinh_nhan_su?.find((qd) => qd.trang_thai === "HIEU_LUC") ||
      employee.quyet_dinh_nhan_su?.[0];

    const phuCapDuocHuong = await prisma.phu_cap.findMany({
      where: {
        trang_thai: "AP_DUNG",
        OR: [
          { pham_vi_ap_dung: "TOAN_CONG_TY" },
          ...(qdNhanSuHienTai?.id_pban_moi
            ? [{ pham_vi_ap_dung: "PHONG_BAN", id_pban: qdNhanSuHienTai.id_pban_moi }]
            : []),
          ...(qdNhanSuHienTai?.id_chuc_vu_moi
            ? [{ pham_vi_ap_dung: "CHUC_VU", id_chuc_vu: qdNhanSuHienTai.id_chuc_vu_moi }]
            : []),
        ],
      },
      orderBy: { ten_pc: "asc" },
      include: {
        loai_phu_cap: true,
        phong_ban: true,
        chuc_vu: true,
        doi_tuong_phu_cap: true,
      },
    });

    return {
      ...employee,
      phu_cap_duoc_huong: phuCapDuocHuong,
    };
  }

  const timkiemEmployees = async (keyword: string) => {
    return await prisma.nhan_vien.findMany({
      where: {
        OR: [
          { ho_ten: { contains: keyword } }, // Tìm theo tên
          { cccd: { contains: keyword } },   // Tìm theo CCCD
          { sdt: { contains: keyword } },    // Tìm theo số điện thoại
        ],
      },
    orderBy: {
      ngay_vao_lam: "desc",
    },
      include: {
        quyet_dinh_nhan_su: {
          orderBy: { ngay_hieu_luc: "desc" },
          include: {
            chuc_vu: true,
            phong_ban: true,
          },
        },
        quyet_dinh_luong: {
          where: {trang_thai: 'HIEU_LUC'},
          include: {
            bang_luong_chuc_vu: true,
          }
        },
      },
      
    });
  };

  const findHomeByCccd = async (cccd: string) => {
    return await prisma.nhan_vien.findUnique({
      where: { cccd },
      include: {
        tai_khoan: {
          include: {
            vai_tro: true,
          },
        },
        quyet_dinh_nhan_su: {
          where: { trang_thai: "HIEU_LUC" },
          orderBy: { ngay_hieu_luc: "desc" },
          take: 1,
          include: {
            chuc_vu: true,
            phong_ban: true,
          },
        },
        quyet_dinh_luong: {
          where: { trang_thai: "HIEU_LUC" },
          orderBy: { ngay_ap_dung: "desc" },
          take: 1,
          include: {
            bang_luong_chuc_vu: true,
          },
        },
        quyet_dinh_thuong_phat: {
          where: { trang_thai: "HIEU_LUC" },
          orderBy: { ngay_hieu_luc: "desc" },
          include: {
            muc_thuong_phat: {
              include: {
                loai_thuong_phat: true,
              },
            },
          },
        },
      },
    });
  };

  const findEmployeesByDepartment = async (idPhongBan: string, excludeCccd?: string) => {
    return await prisma.nhan_vien.findMany({
      where: {
        ...(excludeCccd ? { cccd: { not: excludeCccd } } : {}),
        quyet_dinh_nhan_su: {
          some: {
            trang_thai: "HIEU_LUC",
            id_pban_moi: idPhongBan,
          },
        },
      },
      orderBy: { ho_ten: "asc" },
      include: {
        quyet_dinh_nhan_su: {
          where: { trang_thai: "HIEU_LUC" },
          orderBy: { ngay_hieu_luc: "desc" },
          take: 1,
          include: {
            chuc_vu: true,
            phong_ban: true,
          },
        },
        quyet_dinh_luong: {
          where: { trang_thai: "HIEU_LUC" },
          orderBy: { ngay_ap_dung: "desc" },
          take: 1,
          include: {
            bang_luong_chuc_vu: true,
          },
        },
      },
    });
  };

  const findManagersByDepartment = async (idPhongBan: string, excludeCccd?: string) => {
    return await prisma.nhan_vien.findMany({
      where: {
        ...(excludeCccd ? { cccd: { not: excludeCccd } } : {}),
        tai_khoan: {
          vai_tro: {
            ten_vai_tro: {
              in: ["trưởng phòng", "truong phong", "manager", "trÆ°á»Ÿng phĂ²ng"],
            },
          },
        },
        quyet_dinh_nhan_su: {
          some: {
            trang_thai: "HIEU_LUC",
            id_pban_moi: idPhongBan,
          },
        },
      },
      orderBy: { ho_ten: "asc" },
      include: {
        tai_khoan: {
          include: {
            vai_tro: true,
          },
        },
        quyet_dinh_nhan_su: {
          where: { trang_thai: "HIEU_LUC" },
          orderBy: { ngay_hieu_luc: "desc" },
          take: 1,
          include: {
            chuc_vu: true,
            phong_ban: true,
          },
        },
      },
    });
  };

  const findAllowancesForCurrentAssignment = async (
    idPhongBan?: string | null,
    idChucVu?: string | null,
    cccdNv?: string | null,
    effectiveDate: Date = new Date(),
  ) => {
    const activeRegimes = cccdNv
      ? await prisma.nv_doi_tuong.findMany({
          where: {
            cccd_nv: cccdNv,
            trang_thai: "HIEU_LUC",
            ngay_bat_dau: { lte: effectiveDate },
            OR: [{ ngay_ket_thuc: null }, { ngay_ket_thuc: { gte: effectiveDate } }],
          },
          select: { id_doi_tuong_nghi: true },
        })
      : [];
    const specialTargetIds = activeRegimes.map((item) => item.id_doi_tuong_nghi);
    return await prisma.phu_cap.findMany({
      where: {
        trang_thai: "AP_DUNG",
        OR: [
          { pham_vi_ap_dung: "TOAN_CONG_TY" },
          ...(idPhongBan
            ? [{ pham_vi_ap_dung: "PHONG_BAN", id_pban: idPhongBan }]
            : []),
          ...(idChucVu
            ? [{ pham_vi_ap_dung: "CHUC_VU", id_chuc_vu: idChucVu }]
            : []),
          ...(specialTargetIds.length
            ? [{
                pham_vi_ap_dung: "DOI_TUONG",
                doi_tuong_phu_cap: { id_doi_tuong_nghi: { in: specialTargetIds } },
              }]
            : []),
        ],
      },
      orderBy: { ten_pc: "asc" },
      include: {
        loai_phu_cap: true,
        phong_ban: true,
        chuc_vu: true,
        doi_tuong_phu_cap: { include: { doi_tuong_nghi_phep: true } },
      },
    });
  };

  export const nhanVienRepository = {
    findAll,
    findById,
    findProfile,
    timkiemEmployees,
    findHomeByCccd,
    findEmployeesByDepartment,
    findManagersByDepartment,
    findAllowancesForCurrentAssignment,
  };

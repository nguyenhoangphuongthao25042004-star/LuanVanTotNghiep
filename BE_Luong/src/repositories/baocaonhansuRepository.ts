import { prisma } from "../config/prisma";

const getTotalEmployees = async () => {
  return prisma.nhan_vien.count();
};

const getPhuCaps = async () => {
  return prisma.phu_cap.findMany({
    orderBy: [{ trang_thai: "asc" }, { ten_pc: "asc" }],
    include: {
      loai_phu_cap: true,
      phong_ban: true,
      chuc_vu: true,
      doi_tuong_phu_cap: true,
    },
  });
};

const countEmployeesByAssignment = async (where: any) => {
  const rows = await prisma.quyet_dinh_nhan_su.findMany({
    where: {
      trang_thai: "HIEU_LUC",
      ...where,
    },
    distinct: ["cccd"],
    select: { cccd: true },
  });

  return rows.filter((item) => item.cccd).length;
};

const getBaoHiems = async () => {
  return prisma.bao_hiem.findMany({
    orderBy: { id_bao_hiem: "asc" },
    include: { loai_khau_tru: true },
  });
};

const getBaoHiemHistoryTotals = async (
  idBaoHiem: string,
  thang: number,
  nam: number,
) => {
  return Promise.all([
    prisma.lich_su_bao_hiem_nv.count({
      where: { id_bao_hiem: idBaoHiem, thang, nam },
    }),
    prisma.lich_su_bao_hiem_nv.aggregate({
      where: { id_bao_hiem: idBaoHiem, thang, nam },
      _sum: { so_tien_nld: true, so_tien_cong_ty: true },
    }),
  ]);
};

const getKhauTruKhacs = async () => {
  return prisma.khau_tru_khac.findMany({
    orderBy: { id_khau_tru: "asc" },
    include: { loai_khau_tru: true },
  });
};

const getKhauTruKhacHistoryTotals = async (
  idKhauTru: string,
  thang: number,
  nam: number,
) => {
  return Promise.all([
    prisma.lich_su_khau_tru_khac_nv.count({
      where: { id_khau_tru: idKhauTru, thang, nam },
    }),
    prisma.lich_su_khau_tru_khac_nv.aggregate({
      where: { id_khau_tru: idKhauTru, thang, nam },
      _sum: { so_tien_ap_dung: true },
    }),
  ]);
};

const getTaxSummaryData = async (thang: number, nam: number) => {
  return Promise.all([
    prisma.nhan_vien.count(),
    prisma.tnhan_nvien.count(),
    prisma.tnhan_nvien.findMany({
      distinct: ["cccd"],
      select: { cccd: true },
    }),
    prisma.lich_su_thue_tncn.findMany({
      where: { thang, nam },
      distinct: ["cccd_nv"],
      select: { cccd_nv: true },
    }),
    prisma.lich_su_thue_tncn.count({
      where: { thang, nam, so_thue_phai_nop: { gt: 0 } },
    }),
    prisma.lich_su_thue_tncn.count({
      where: { thang, nam, so_thue_phai_nop: { lte: 0 } },
    }),
    prisma.lich_su_thue_tncn.aggregate({
      where: { thang, nam },
      _sum: {
        tong_thu_nhap: true,
        thu_nhap_chiu_thue: true,
        tong_giam_tru: true,
        thu_nhap_tinh_thue: true,
        so_thue_phai_nop: true,
      },
    }),
  ]);
};

const getCauHinhOTs = async () => {
  return prisma.cau_hinh_ot.findMany({
    orderBy: [{ trang_thai: "asc" }, { ngay_ap_dung: "desc" }],
  });
};

const getQuyetDinhThuongPhat = async (from: Date, to: Date, loai?: string) => {
  return prisma.quyet_dinh_thuong_phat.findMany({
    where: {
      ngay_hieu_luc: { gte: from, lt: to },
      ...(loai ? { loai_ap_dung: loai } : {}),
    },
    orderBy: [{ ngay_hieu_luc: "desc" }, { id_qd_tp: "asc" }],
    include: {
      nhan_vien: {
        select: {
          cccd: true,
          ho_ten: true,
        },
      },
      muc_thuong_phat: {
        include: {
          loai_thuong_phat: true,
        },
      },
    },
  });
};

const getLatestNgayNghiLeYear = async () => {
  const result = await prisma.ngay_nghi_le.aggregate({
    _max: { nam: true },
  });

  return result._max.nam;
};

const getNgayNghiLeByYear = async (nam: number) => {
  return prisma.ngay_nghi_le.findMany({
    where: { nam },
    orderBy: { ngay: "asc" },
  });
};

const getLatestNghiPhepNamYear = async () => {
  const result = await prisma.han_muc_nghi_phep_nv.aggregate({
    _max: { nam: true },
  });

  return result._max.nam;
};

const getNghiPhepNamByYear = async (nam: number) => {
  return prisma.han_muc_nghi_phep_nv.findMany({
    where: { nam },
    orderBy: [{ cccd_nv: "asc" }, { id_loai_nghi: "asc" }],
    include: {
      nhan_vien: {
        select: {
          cccd: true,
          ho_ten: true,
          trang_thai: true,
        },
      },
      loai_nghi_phep: true,
    },
  });
};

export const baocaonhansuRepository = {
  getTotalEmployees,
  getPhuCaps,
  countEmployeesByAssignment,
  getBaoHiems,
  getBaoHiemHistoryTotals,
  getKhauTruKhacs,
  getKhauTruKhacHistoryTotals,
  getTaxSummaryData,
  getCauHinhOTs,
  getQuyetDinhThuongPhat,
  getLatestNgayNghiLeYear,
  getNgayNghiLeByYear,
  getLatestNghiPhepNamYear,
  getNghiPhepNamByYear,
};

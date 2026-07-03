import { prisma } from "../config/prisma";

const nhanSuHienTaiInclude = {
  quyet_dinh_nhan_su: {
    where: { trang_thai: "HIEU_LUC" },
    orderBy: { ngay_hieu_luc: "desc" as const },
    take: 1,
    include: { phong_ban: true, chuc_vu: true },
  },
};

const nhanVienInclude = {
  ...nhanSuHienTaiInclude,
  ho_so_khuon_mat: true,
};

const getNhanVien = (cccd: string) =>
  prisma.nhan_vien.findUnique({ where: { cccd }, include: nhanVienInclude });

const getHoSoByCccd = (cccd_nv: string) =>
  prisma.ho_so_khuon_mat.findUnique({
    where: { cccd_nv },
    include: { nhan_vien: { include: nhanSuHienTaiInclude } },
  });

const getHoSoDangKy = () =>
  prisma.ho_so_khuon_mat.findMany({
    where: { trang_thai: "DA_DANG_KY" },
    include: { nhan_vien: { include: nhanSuHienTaiInclude } },
    orderBy: { ngay_cap_nhat: "desc" },
  });

const upsertHoSo = (cccd_nv: string, data: any) =>
  prisma.ho_so_khuon_mat.upsert({
    where: { cccd_nv },
    update: data,
    create: data,
    include: { nhan_vien: { include: nhanSuHienTaiInclude } },
  });

const getNhatKyNhanDien = (filters: any = {}) =>
  prisma.nhat_ky_nhan_dien_khuon_mat.findMany({
    where: {
      ...(filters.cccd_nv ? { cccd_nv: String(filters.cccd_nv) } : {}),
      ...(filters.ma_thiet_bi ? { ma_thiet_bi: String(filters.ma_thiet_bi) } : {}),
      ...(filters.trang_thai ? { ket_qua: String(filters.trang_thai) } : {}),
      ...(filters.ket_qua ? { ket_qua: String(filters.ket_qua) } : {}),
      ...(filters.tu_ngay || filters.den_ngay
        ? {
            thoi_gian_nhan_dien: {
              ...(filters.tu_ngay ? { gte: new Date(String(filters.tu_ngay)) } : {}),
              ...(filters.den_ngay ? { lte: new Date(String(filters.den_ngay)) } : {}),
            },
          }
        : {}),
    },
    include: { nhan_vien: { include: nhanSuHienTaiInclude }, log_cham_cong: true },
    orderBy: { thoi_gian_nhan_dien: "desc" },
  });

const findDuplicateNhanDien = (cccd_nv: string, thoi_gian_nhan_dien: Date, ma_thiet_bi?: string, ma_su_kien_thiet_bi?: string) =>
  prisma.nhat_ky_nhan_dien_khuon_mat.findFirst({
    where: {
      OR: [
        { cccd_nv, thoi_gian_nhan_dien },
        ...(ma_thiet_bi && ma_su_kien_thiet_bi ? [{ ma_thiet_bi, ma_su_kien_thiet_bi }] : []),
      ],
    },
    include: { nhan_vien: true, log_cham_cong: true },
  });

const countNhatKyNhanDien = () => prisma.nhat_ky_nhan_dien_khuon_mat.count();

const createNhatKyNhanDien = (data: any) =>
  prisma.nhat_ky_nhan_dien_khuon_mat.create({
    data,
    include: { nhan_vien: true, log_cham_cong: true },
  });

const updateNhatKyNhanDien = (id_nhat_ky: string, data: any) =>
  prisma.nhat_ky_nhan_dien_khuon_mat.update({
    where: { id_nhat_ky },
    data,
    include: { nhan_vien: true, log_cham_cong: true },
  });

const countLogs = () => prisma.log_cham_cong.count();

const createLog = (data: any) => prisma.log_cham_cong.create({ data });

const getKyCongByMonth = (thang: number, nam: number) =>
  prisma.ky_cong.findUnique({ where: { thang_nam: { thang, nam } } });

export const khuonmatRepository = {
  getNhanVien,
  getHoSoByCccd,
  getHoSoDangKy,
  upsertHoSo,
  getNhatKyNhanDien,
  findDuplicateNhanDien,
  countNhatKyNhanDien,
  createNhatKyNhanDien,
  updateNhatKyNhanDien,
  countLogs,
  createLog,
  getKyCongByMonth,
};

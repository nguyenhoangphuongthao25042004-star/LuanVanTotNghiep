import { prisma } from "../config/prisma";

const nhanSuHienTaiInclude = {
  quyet_dinh_nhan_su: {
    where: { trang_thai: "HIEU_LUC" },
    orderBy: { ngay_hieu_luc: "desc" as const },
    take: 1,
    include: { phong_ban: true, chuc_vu: true },
  },
  quyet_dinh_luong: {
    where: { trang_thai: "HIEU_LUC" },
    orderBy: { ngay_ap_dung: "desc" as const },
    include: { bang_luong_chuc_vu: true },
  },
};

const kyLuongInclude = {
  hr_tao: true,
  nguoi_duyet: true,
  _count: { select: { phieu_luong: true } },
};

const phieuLuongInclude = {
  ky_luong: true,
  nhan_vien: { include: nhanSuHienTaiInclude },
};

const phanHoiLuongInclude = {
  ky_luong: { include: kyLuongInclude },
  phieu_luong: { include: phieuLuongInclude },
  nhan_vien: { include: nhanSuHienTaiInclude },
  hr_xu_ly: true,
};

const getKyLuong = (filters: any = {}) =>
  prisma.ky_luong.findMany({
    where: {
      ...(filters.thang ? { thang: Number(filters.thang) } : {}),
      ...(filters.nam ? { nam: Number(filters.nam) } : {}),
      ...(filters.trang_thai ? { trang_thai: String(filters.trang_thai) } : {}),
    },
    include: kyLuongInclude,
    orderBy: [{ nam: "desc" }, { thang: "desc" }],
  });

const getKyLuongById = (id_ky_luong: string) =>
  prisma.ky_luong.findUnique({ where: { id_ky_luong }, include: kyLuongInclude });

const getKyLuongByMonth = (thang: number, nam: number) =>
  prisma.ky_luong.findUnique({ where: { thang_nam: { thang, nam } }, include: kyLuongInclude });

const getLatestKyLuong = () =>
  prisma.ky_luong.findFirst({
    include: kyLuongInclude,
    orderBy: [{ nam: "desc" }, { thang: "desc" }],
  });

const getUnfinishedKyLuong = () =>
  prisma.ky_luong.findFirst({
    where: { trang_thai: { not: "LOCKED" } },
    include: kyLuongInclude,
    orderBy: [{ nam: "desc" }, { thang: "desc" }],
  });

const createKyLuong = (data: any) => prisma.ky_luong.create({ data, include: kyLuongInclude });

const updateKyLuong = (id_ky_luong: string, data: any) =>
  prisma.ky_luong.update({ where: { id_ky_luong }, data, include: kyLuongInclude });

const getNhanVienDangLam = (id_pb?: string) =>
  prisma.nhan_vien.findMany({
    where: {
      trang_thai: { not: "nghi_viec" },
      quyet_dinh_nhan_su: {
        some: {
          trang_thai: "HIEU_LUC",
          ...(id_pb ? { id_pban_moi: id_pb } : {}),
        },
      },
    },
    include: nhanSuHienTaiInclude,
    orderBy: { ho_ten: "asc" },
  });

const getBangCongThang = (id_ky_cong: string) =>
  prisma.bang_cong_thang.findMany({ where: { id_ky_cong } });

const getKyCongByMonth = (thang: number, nam: number) =>
  prisma.ky_cong.findUnique({
    where: { thang_nam: { thang, nam } },
    include: {
      _count: { select: { bang_cong_thang: true } },
    },
  });

const getP2 = async (thang: number, nam: number) => {
  const denNgay = new Date(nam, thang, 1);
  const kyDanhGia = await prisma.ky_danh_gia_nang_luc.findMany({
    where: {
      trang_thai: { in: ["CLOSED", "LOCKED"] },
      ngay_ket_thuc: { lt: denNgay },
    },
    select: { id: true, ngay_ket_thuc: true },
    orderBy: [{ ngay_ket_thuc: "desc" }, { id: "desc" }],
  });
  const kyOrder = new Map<string, number>(kyDanhGia.map((item, index: number) => [item.id, index]));

  const rows = await prisma.phieu_danh_gia_nang_luc.findMany({
    where: {
      id_ky: { in: kyDanhGia.map((item) => item.id) },
      trang_thai: { in: ["PUBLISHED", "LOCKED"] },
    },
    orderBy: { updated_at: "desc" },
  });

  return rows.sort((a, b) => {
    const orderA = kyOrder.get(a.id_ky) ?? Number.MAX_SAFE_INTEGER;
    const orderB = kyOrder.get(b.id_ky) ?? Number.MAX_SAFE_INTEGER;
    if (orderA !== orderB) return orderA - orderB;
    return b.updated_at.getTime() - a.updated_at.getTime();
  });
};

const getP3 = (thang: number, nam: number) =>
  prisma.gan_kpi_p3.findMany({
    where: {
      trang_thai: "LOCKED",
      thang,
      nam,
    },
    orderBy: [{ nam: "desc" }, { thang: "desc" }, { updated_at: "desc" }],
  });

const getLockedTongHopThuNhap = (thang: number, nam: number) =>
  prisma.tong_hop_thu_nhap.findUnique({
    where: { thang_nam: { thang, nam } },
    include: { chi_tiet: true },
  });

const getPhuCaps = () =>
  prisma.phu_cap.findMany({
    where: { trang_thai: "AP_DUNG" },
    include: {
      loai_phu_cap: true,
      doi_tuong_phu_cap: { include: { doi_tuong_nghi_phep: true } },
    },
  });

const getSpecialRegimes = (from: Date, to: Date) =>
  prisma.nv_doi_tuong.findMany({
    where: {
      trang_thai: "HIEU_LUC",
      ngay_bat_dau: { lte: to },
      OR: [{ ngay_ket_thuc: null }, { ngay_ket_thuc: { gte: from } }],
    },
    include: { doi_tuong_nghi_phep: true },
  });

const getKhauTruKhac = () => prisma.khau_tru_khac.findMany({ where: { trang_thai: "AP_DUNG" } });

const getKhauTruNhanVien = (thang: number, nam: number) =>
  prisma.lich_su_khau_tru_khac_nv.findMany({
    where: { thang, nam },
    include: { khau_tru_khac: true },
  });

const getBaoHiem = () => prisma.bao_hiem.findMany({ where: { trang_thai: "AP_DUNG" } });

/** Tra ve TAT CA cau_hinh_ot dang hieu luc (3 loai OT + he so ban dem) — payroll tinh
 * tien OT theo tung loai gio thuc te, khong con dung 1 cau hinh "NGAY_THUONG" cho ca thang. */
const getCauHinhOt = (date: Date) =>
  prisma.cau_hinh_ot.findMany({
    where: {
      trang_thai: "AP_DUNG",
      ngay_ap_dung: { lte: date },
      OR: [{ ngay_ket_thuc: null }, { ngay_ket_thuc: { gte: date } }],
    },
    orderBy: { ngay_ap_dung: "desc" },
  });

const getBacThue = (date: Date) =>
  prisma.bac_thue_tncn.findMany({
    where: {
      ngay_ap_dung: { lte: date },
      OR: [{ ngay_ket_thuc: null }, { ngay_ket_thuc: { gte: date } }],
    },
    orderBy: { thu_nhap_tu: "asc" },
  });

const getGiamTruGiaCanh = (date: Date) =>
  prisma.giam_tru_gia_canh.findFirst({
    where: {
      ngay_ap_dung: { lte: date },
      OR: [{ ngay_ket_thuc: null }, { ngay_ket_thuc: { gte: date } }],
    },
    orderBy: { ngay_ap_dung: "desc" },
  });

const countNguoiPhuThuoc = (cccd: string) => prisma.tnhan_nvien.count({ where: { cccd } });

const upsertPhieuLuongMany = (rows: any[]) =>
  prisma.$transaction(
    rows.map((row) =>
      prisma.phieu_luong.upsert({
        where: { id_ky_luong_cccd_nv: { id_ky_luong: row.id_ky_luong, cccd_nv: row.cccd_nv } },
        update: row,
        create: row,
      }),
    ),
  );

const getPhieuLuong = (filters: any = {}) =>
  prisma.phieu_luong.findMany({
    where: {
      ...(filters.id_ky_luong ? { id_ky_luong: String(filters.id_ky_luong) } : {}),
      ...(filters.cccd_nv ? { cccd_nv: String(filters.cccd_nv) } : {}),
      ...(filters.id_pb ? { id_pb: String(filters.id_pb) } : {}),
      ...(filters.trang_thai ? { trang_thai: String(filters.trang_thai) } : {}),
      ...(filters.timkiem
        ? {
            nhan_vien: {
              OR: [
                { ho_ten: { contains: String(filters.timkiem), mode: "insensitive" as const } },
                { cccd: { contains: String(filters.timkiem) } },
              ],
            },
          }
        : {}),
    },
    include: phieuLuongInclude,
    orderBy: [{ id_ky_luong: "desc" }, { cccd_nv: "asc" }],
  });

const getPhieuLuongById = (id_phieu_luong: string) =>
  prisma.phieu_luong.findUnique({ where: { id_phieu_luong }, include: phieuLuongInclude });

const updatePhieuLuong = (id_phieu_luong: string, data: any) =>
  prisma.phieu_luong.update({
    where: { id_phieu_luong },
    data,
    include: phieuLuongInclude,
  });

const countPhanHoiLuong = () => prisma.phan_hoi_phieu_luong.count();

const createPhanHoiLuong = (data: any) => prisma.phan_hoi_phieu_luong.create({ data });

const getPhanHoiLuong = (filters: any = {}) =>
  prisma.phan_hoi_phieu_luong.findMany({
    where: {
      ...(filters.id_ky_luong ? { id_ky_luong: String(filters.id_ky_luong) } : {}),
      ...(filters.id_phieu_luong ? { id_phieu_luong: String(filters.id_phieu_luong) } : {}),
      ...(filters.cccd_nv ? { cccd_nv: String(filters.cccd_nv) } : {}),
      ...(filters.trang_thai ? { trang_thai: String(filters.trang_thai).toUpperCase() } : {}),
      ...(filters.id_pb ? { phieu_luong: { id_pb: String(filters.id_pb) } } : {}),
      ...(filters.timkiem
        ? {
            nhan_vien: {
              OR: [
                { ho_ten: { contains: String(filters.timkiem), mode: "insensitive" as const } },
                { cccd: { contains: String(filters.timkiem) } },
              ],
            },
          }
        : {}),
    },
    include: phanHoiLuongInclude,
    orderBy: [{ trang_thai: "asc" }, { created_at: "desc" }],
  });

const getPhanHoiLuongById = (id_phan_hoi: string) =>
  prisma.phan_hoi_phieu_luong.findUnique({ where: { id_phan_hoi }, include: phanHoiLuongInclude });

const updatePhanHoiLuong = (id_phan_hoi: string, data: any) =>
  prisma.phan_hoi_phieu_luong.update({ where: { id_phan_hoi }, data, include: phanHoiLuongInclude });

const countOpenPayrollFeedback = (id_ky_luong: string) =>
  prisma.phan_hoi_phieu_luong.count({ where: { id_ky_luong, trang_thai: "OPEN" } });

const getPhienBanList = (id_phieu_luong: string) =>
  prisma.phieu_luong_phien_ban.findMany({
    where: { id_phieu_luong },
    include: { nguoi_tao: true, phan_hoi: true },
    orderBy: { so_phien_ban: "asc" },
  });

const getPhienBanById = (id_phien_ban: string) =>
  prisma.phieu_luong_phien_ban.findUnique({
    where: { id_phien_ban },
    include: { nguoi_tao: true, phan_hoi: true, phieu_luong: true },
  });

const getLatestPhienBan = (id_phieu_luong: string) =>
  prisma.phieu_luong_phien_ban.findFirst({
    where: { id_phieu_luong },
    orderBy: { so_phien_ban: "desc" },
  });

const getPublishedPhienBan = (id_phieu_luong: string) =>
  prisma.phieu_luong_phien_ban.findFirst({ where: { id_phieu_luong, trang_thai: "PUBLISHED" } });

/** Tao 1 phien ban moi (DRAFT), tu dong SUPERSEDED phien ban DRAFT truoc do (neu co) trong cung 1 transaction. */
const createPhienBanLuong = (id_phieu_luong: string, data: any) =>
  prisma.$transaction(async (tx) => {
    await tx.phieu_luong_phien_ban.updateMany({
      where: { id_phieu_luong, trang_thai: "DRAFT" },
      data: { trang_thai: "SUPERSEDED" },
    });
    return tx.phieu_luong_phien_ban.create({
      data: { ...data, id_phieu_luong },
      include: { nguoi_tao: true, phan_hoi: true },
    });
  });

/** Cong bo 1 phien ban lam ban chinh thuc: SUPERSEDED phien ban PUBLISHED cu (neu co), roi PUBLISH phien ban moi. */
const publishPhienBanLuong = (id_phieu_luong: string, id_phien_ban: string) =>
  prisma.$transaction(async (tx) => {
    await tx.phieu_luong_phien_ban.updateMany({
      where: { id_phieu_luong, trang_thai: "PUBLISHED", NOT: { id_phien_ban } },
      data: { trang_thai: "SUPERSEDED" },
    });
    return tx.phieu_luong_phien_ban.update({
      where: { id_phien_ban },
      data: { trang_thai: "PUBLISHED" },
      include: { nguoi_tao: true, phan_hoi: true },
    });
  });

export const bangluongRepository = {
  getKyLuong,
  getKyLuongById,
  getKyLuongByMonth,
  getLatestKyLuong,
  getUnfinishedKyLuong,
  createKyLuong,
  updateKyLuong,
  getNhanVienDangLam,
  getKyCongByMonth,
  getBangCongThang,
  getP2,
  getP3,
  getLockedTongHopThuNhap,
  getPhuCaps,
  getSpecialRegimes,
  getKhauTruKhac,
  getKhauTruNhanVien,
  getBaoHiem,
  getCauHinhOt,
  getBacThue,
  getGiamTruGiaCanh,
  countNguoiPhuThuoc,
  upsertPhieuLuongMany,
  getPhieuLuong,
  getPhieuLuongById,
  updatePhieuLuong,
  countPhanHoiLuong,
  createPhanHoiLuong,
  getPhanHoiLuong,
  getPhanHoiLuongById,
  updatePhanHoiLuong,
  countOpenPayrollFeedback,
  getPhienBanList,
  getPhienBanById,
  getLatestPhienBan,
  getPublishedPhienBan,
  createPhienBanLuong,
  publishPhienBanLuong,
};

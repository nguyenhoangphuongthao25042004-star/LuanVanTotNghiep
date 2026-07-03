import { prisma } from "../../config/prisma";

const donNghiPhepInclude = {
  nhan_vien: {
    include: {
      tai_khoan: { include: { vai_tro: true } },
      quyet_dinh_nhan_su: {
        where: { trang_thai: "HIEU_LUC" },
        orderBy: { ngay_hieu_luc: "desc" as const },
        take: 1,
        include: { chuc_vu: true, phong_ban: true },
      },
    },
  },
  nguoi_duyet_nhan_vien: true,
  loai_nghi_phep: true,
  doi_tuong_nghi_phep: true,
  chinh_sach_nghi_phep: true,
  han_muc_nghi_phep_nv: true,
  nv_doi_tuong: true,
  // FK than_nhan(ma_dinh_danh) — dùng cho việc riêng/chăm con ốm
  // Prisma auto-generate relation name khi không đặt @relation
};

const getDataDonNghiPhep = async (filters: any = {}) => {
  return prisma.don_nghi_phep.findMany({
    where: {
      ...(filters.cccd_nv ? { cccd_nv: filters.cccd_nv } : {}),
      ...(filters.trang_thai ? { trang_thai: filters.trang_thai } : {}),
      ...(filters.id_loai_nghi ? { id_loai_nghi: filters.id_loai_nghi } : {}),
    },
    include: donNghiPhepInclude,
    orderBy: [{ created_at: "desc" }],
  });
};

const getLeaveOptionsForEmployee = async (cccdNv: string, nam: number) => {
  return prisma.loai_nghi_phep.findMany({
    where: { trang_thai: "HOAT_DONG" },
    include: {
      han_muc_nghi_phep_nv: {
        where: {
          cccd_nv: cccdNv,
          nam,
        },
      },
      chinh_sach_nghi_phep: {
        where: {
          nam,
          trang_thai: "AP_DUNG",
          doi_tuong_ap_dung: "TOAN_CONG_TY",
          gia_tri_doi_tuong: null,
        },
        orderBy: { ngay_ap_dung: "desc" },
      },
      doi_tuong_nghi_phep: {
        where: { trang_thai: "HOAT_DONG" },
        orderBy: { ma_doi_tuong: "asc" },
        include: {
          chinh_sach_nghi_phep: {
            where: {
              nam,
              trang_thai: "AP_DUNG",
            },
            orderBy: { ngay_ap_dung: "desc" },
          },
        },
      },
    },
    orderBy: { id_loai_nghi: "asc" },
  });
};

const getDetailDonNghiPhep = async (id: string) => {
  return prisma.don_nghi_phep.findUnique({
    where: { id_don_nghi: id },
    include: donNghiPhepInclude,
  });
};

const createDonNghiPhep = async (data: any) => {
  return prisma.don_nghi_phep.create({
    data,
    include: donNghiPhepInclude,
  });
};

const countDonNghiPhep = () => prisma.don_nghi_phep.count();

const findApplicablePolicy = async (
  idLoaiNghi: string,
  nam: number,
  ngayBatDau: Date,
  idDoiTuongNghi?: string,
) => {
  const baseWhere = {
    id_loai_nghi: idLoaiNghi,
    nam,
    trang_thai: "AP_DUNG",
    ngay_ap_dung: { lte: ngayBatDau },
    OR: [{ ngay_ket_thuc: null }, { ngay_ket_thuc: { gte: ngayBatDau } }],
  };

  if (idDoiTuongNghi) {
    const exact = await prisma.chinh_sach_nghi_phep.findFirst({
      where: {
        ...baseWhere,
        doi_tuong_ap_dung: "DOI_TUONG",
        id_doi_tuong_nghi: idDoiTuongNghi,
      },
      include: { doi_tuong_nghi_phep: true },
    });
    if (exact) return exact;
  }

  return prisma.chinh_sach_nghi_phep.findFirst({
    where: {
      ...baseWhere,
      doi_tuong_ap_dung: "TOAN_CONG_TY",
      gia_tri_doi_tuong: null,
    },
    include: { doi_tuong_nghi_phep: true },
  });
};

const findDoiTuongNghiPhep = async (id: string) => {
  return prisma.doi_tuong_nghi_phep.findUnique({
    where: { id_doi_tuong_nghi: id },
    include: { loai_nghi_phep: true },
  });
};

const findHanMuc = async (cccdNv: string, idLoaiNghi: string, nam: number) => {
  return prisma.han_muc_nghi_phep_nv.findUnique({
    where: {
      cccd_nv_id_loai_nghi_nam: {
        cccd_nv: cccdNv,
        id_loai_nghi: idLoaiNghi,
        nam,
      },
    },
  });
};

/**
 * Luật BHXH 2024 — Điều 51: tối đa 5 lần khám thai / năm.
 * Đếm số đơn KHAM_THAI đã duyệt của nhân viên trong năm (cộng HUY/CHO_DUYET thì không tính).
 */
const countApprovedKhamThaiByEmployee = async (cccdNv: string, nam: number) => {
  const start = new Date(Date.UTC(nam, 0, 1));
  const end = new Date(Date.UTC(nam, 11, 31, 23, 59, 59, 999));
  return prisma.don_nghi_phep.count({
    where: {
      cccd_nv: cccdNv,
      trang_thai: "DA_DUYET",
      tu_ngay: { gte: start, lte: end },
      doi_tuong_nghi_phep: {
        ma_doi_tuong: "KHAM_THAI",
      },
    },
  });
};

/**
 * BHXH 2024 — Điều 41: dưỡng sức sau ốm cần ≥30 ngày ốm đã duyệt trong năm.
 * Tổng số ngày đã duyệt của các đơn NP_OM (trừ chăm con ốm) trong năm.
 */
const countApprovedSickDaysByEmployeeInYear = async (cccdNv: string, nam: number) => {
  const start = new Date(Date.UTC(nam, 0, 1));
  const end = new Date(Date.UTC(nam, 11, 31, 23, 59, 59, 999));
  const rows = await prisma.don_nghi_phep.findMany({
    where: {
      cccd_nv: cccdNv,
      trang_thai: "DA_DUYET",
      tu_ngay: { gte: start, lte: end },
      loai_nghi_phep: { ma_loai: "OM_DAU" },
    },
    select: { so_ngay_duyet: true, so_ngay_yeu_cau: true, loai_ly_do: true },
  });
  // Loại trừ đơn chăm con ốm (loai_ly_do CON_OM_*)
  return rows
    .filter((r) => !r.loai_ly_do || !r.loai_ly_do.startsWith("CON_OM_"))
    .reduce((sum, r) => sum + Number(r.so_ngay_duyet || r.so_ngay_yeu_cau || 0), 0);
};

/**
 * BHXH 2024 — Điều 41: dưỡng sức sau thai sản phải trong 30 ngày đầu sau khi hết nghỉ thai sản.
 * Trả về don thai sản đã duyệt gần nhất có la_sinh_con = true.
 */
const findLastApprovedMaternityLeave = async (cccdNv: string) => {
  return prisma.don_nghi_phep.findFirst({
    where: {
      cccd_nv: cccdNv,
      trang_thai: "DA_DUYET",
      la_sinh_con: true,
      loai_nghi_phep: { ma_loai: "THAI_SAN" },
    },
    orderBy: { den_ngay: "desc" },
  });
};

/**
 * Tìm các đơn cùng NV có tu_ngay/den_ngay overlap với [from, to] và cùng trạng thái.
 * Dùng cho cross-check overlap (DON_NGHI_BI_TRUNG).
 */
const findOverlappingLeaves = async (
  cccdNv: string,
  fromDate: Date,
  toDate: Date,
  trangThai: string[] = ["CHO_DUYET", "DA_DUYET"],
) => {
  return prisma.don_nghi_phep.findMany({
    where: {
      cccd_nv: cccdNv,
      trang_thai: { in: trangThai },
      AND: [
        { tu_ngay: { lte: toDate } },
        { den_ngay: { gte: fromDate } },
      ],
    },
    select: {
      id_don_nghi: true,
      id_loai_nghi: true,
      tu_ngay: true,
      den_ngay: true,
      loai_nghi_phep: { select: { ma_loai: true } },
    },
  });
};

/**
 * Tìm TẤT CẢ policy phù hợp với loại nghỉ + năm + khoảng thời gian.
 * Service dùng để filter `dieu_kien` cho phù hợp employee.
 */
const findApplicablePolicies = async (
  idLoaiNghi: string,
  nam: number,
  ngayBatDau: Date,
  idDoiTuongNghi?: string,
) => {
  return prisma.chinh_sach_nghi_phep.findMany({
    where: {
      id_loai_nghi: idLoaiNghi,
      nam,
      trang_thai: "AP_DUNG",
      ngay_ap_dung: { lte: ngayBatDau },
      OR: [{ ngay_ket_thuc: null }, { ngay_ket_thuc: { gte: ngayBatDau } }],
      ...(idDoiTuongNghi
        ? {
            OR: [
              { doi_tuong_ap_dung: "DOI_TUONG", id_doi_tuong_nghi: idDoiTuongNghi },
              { doi_tuong_ap_dung: "TOAN_CONG_TY" },
            ],
          }
        : { doi_tuong_ap_dung: "TOAN_CONG_TY" }),
    },
    include: { doi_tuong_nghi_phep: true },
    orderBy: { ngay_ap_dung: "desc" },
  });
};

/**
 * Lấy hoặc tạo mới hạn mức phép năm cho NV. Dùng trong resolvePhepNamBody.
 * Nếu chưa có → tạo row mới với `so_ngay_duoc_nghi = defaultDays` (đã tính tỷ-lệ).
 */
const getOrCreateHanMuc = async (
  cccdNv: string,
  idLoaiNghi: string,
  nam: number,
  defaultDays: number,
  ghiChu?: string,
) => {
  const existing = await prisma.han_muc_nghi_phep_nv.findUnique({
    where: {
      cccd_nv_id_loai_nghi_nam: {
        cccd_nv: cccdNv,
        id_loai_nghi: idLoaiNghi,
        nam,
      },
    },
  });
  if (existing) return existing;

  // Sinh id mới HMxxxxx
  const count = await prisma.han_muc_nghi_phep_nv.count();
  const id = `HM${String(count + 1).padStart(7, "0")}`.slice(0, 10);
  return prisma.han_muc_nghi_phep_nv.create({
    data: {
      id_han_muc: id,
      cccd_nv: cccdNv,
      id_loai_nghi: idLoaiNghi,
      nam,
      so_ngay_duoc_nghi: defaultDays,
      so_ngay_da_nghi: 0,
      so_ngay_con_lai: defaultDays,
      ghi_chu: ghiChu || null,
    },
  });
};

const getNextNvDoiTuongId = async () => {
  const count = await prisma.nv_doi_tuong.count();
  return `NVDT${String(count + 1).padStart(6, "0")}`.slice(0, 10);
};

const approveDonNghiPhep = async (
  id: string,
  data: any,
  updateHanMuc?: any,
  createNvDoiTuong?: any,
) => {
  return prisma.$transaction(async (tx) => {
    if (updateHanMuc) {
      await tx.han_muc_nghi_phep_nv.update({
        where: { id_han_muc: updateHanMuc.id_han_muc },
        data: {
          so_ngay_da_nghi: { increment: updateHanMuc.so_ngay },
          so_ngay_con_lai: { decrement: updateHanMuc.so_ngay },
        },
      });
    }

    const don = await tx.don_nghi_phep.update({
      where: { id_don_nghi: id },
      data,
      include: donNghiPhepInclude,
    });

    if (createNvDoiTuong) {
      await tx.nv_doi_tuong.create({
        data: {
          ...createNvDoiTuong,
          id_don_nghi: id,
        },
      });
    }

    return tx.don_nghi_phep.findUnique({
      where: { id_don_nghi: id },
      include: donNghiPhepInclude,
    });
  });
};

const rejectDonNghiPhep = async (id: string, data: any) => {
  return prisma.don_nghi_phep.update({
    where: { id_don_nghi: id },
    data,
    include: donNghiPhepInclude,
  });
};

const cancelDonNghiPhep = async (id: string) => {
  return prisma.don_nghi_phep.update({
    where: { id_don_nghi: id },
    data: { trang_thai: "HUY" },
    include: donNghiPhepInclude,
  });
};

export const donnghiphepRepository = {
  getDataDonNghiPhep,
  getLeaveOptionsForEmployee,
  getDetailDonNghiPhep,
  createDonNghiPhep,
  countDonNghiPhep,
  findApplicablePolicy,
  findApplicablePolicies,
  findDoiTuongNghiPhep,
  findHanMuc,
  countApprovedKhamThaiByEmployee,
  countApprovedSickDaysByEmployeeInYear,
  findLastApprovedMaternityLeave,
  findOverlappingLeaves,
  getOrCreateHanMuc,
  getNextNvDoiTuongId,
  approveDonNghiPhep,
  rejectDonNghiPhep,
  cancelDonNghiPhep,
};

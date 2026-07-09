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
  nguoi_quan_ly_duyet_nhan_vien: true,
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
      ...(filters.id_pb
        ? {
            nhan_vien: {
              quyet_dinh_nhan_su: {
                some: { trang_thai: "HIEU_LUC", id_pban_moi: filters.id_pb },
              },
            },
          }
        : {}),
    },
    include: donNghiPhepInclude,
    orderBy: [{ created_at: "desc" }],
  });
};

const currentNhanSuInclude = {
  quyet_dinh_nhan_su: {
    where: { trang_thai: "HIEU_LUC" },
    orderBy: { ngay_hieu_luc: "desc" as const },
    take: 1,
    include: { phong_ban: true, chuc_vu: true },
  },
};

const findEmployeeWithDepartment = (cccd: string) =>
  prisma.nhan_vien.findUnique({ where: { cccd }, include: currentNhanSuInclude });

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

/** Ho tro "tao truoc, bo sung sau" — cap nhat duong dan tep dinh kem cho don da tao. */
const updateAttachment = async (id: string, tepDinhKem: string) => {
  return prisma.don_nghi_phep.update({
    where: { id_don_nghi: id },
    data: { tep_dinh_kem: tepDinhKem },
    include: donNghiPhepInclude,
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
  // upsert() la mot cau lenh nguyen tu duy nhat o tang DB — tranh race condition
  // khi 2 request tao han_muc lan dau cho cung 1 nhan vien/loai nghi/nam dong thoi
  // (truoc day dung findUnique roi create rieng, co the vi pham unique constraint).
  const count = await prisma.han_muc_nghi_phep_nv.count();
  const id = `HM${String(count + 1).padStart(7, "0")}`.slice(0, 10);
  return prisma.han_muc_nghi_phep_nv.upsert({
    where: {
      cccd_nv_id_loai_nghi_nam: {
        cccd_nv: cccdNv,
        id_loai_nghi: idLoaiNghi,
        nam,
      },
    },
    update: {},
    create: {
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
    // Chi xu ly duoc don dang o buoc cho HR duyet cuoi cung — chan truong hop 2 request
    // duyet dong thoi cung 1 don (updateMany + check count thay vi update tren id don le).
    const guarded = await tx.don_nghi_phep.updateMany({
      where: { id_don_nghi: id, trang_thai: "CHO_HR_DUYET" },
      data,
    });
    if (guarded.count === 0) throw new Error("DON_KHONG_CHO_DUYET");

    if (updateHanMuc) {
      // Kiem tra con lai >= so ngay duyet VA tru trong CUNG 1 cau lenh nguyen tu —
      // tranh race condition khi 2 don cung tru vao 1 han_muc dong thoi (so_ngay_con_lai
      // co the bi am neu check va tru la 2 buoc tach roi).
      const decremented = await tx.han_muc_nghi_phep_nv.updateMany({
        where: {
          id_han_muc: updateHanMuc.id_han_muc,
          so_ngay_con_lai: { gte: updateHanMuc.so_ngay },
        },
        data: {
          so_ngay_da_nghi: { increment: updateHanMuc.so_ngay },
          so_ngay_con_lai: { decrement: updateHanMuc.so_ngay },
        },
      });
      if (decremented.count === 0) throw new Error("KHONG_DU_NGAY_PHEP");
    }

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

/** Two-step approval — bước 1: Trưởng phòng duyệt, chỉ đổi trạng thái, không đụng han_muc/nv_doi_tuong. */
const approveByManager = async (id: string, data: any) => {
  return prisma.don_nghi_phep.update({
    where: { id_don_nghi: id },
    data,
    include: donNghiPhepInclude,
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

const hanMucInclude = {
  nhan_vien: true,
  loai_nghi_phep: true,
};

const getHanMuc = async (filters: any = {}) => {
  return prisma.han_muc_nghi_phep_nv.findMany({
    where: {
      ...(filters.cccd_nv ? { cccd_nv: String(filters.cccd_nv) } : {}),
      ...(filters.id_loai_nghi ? { id_loai_nghi: String(filters.id_loai_nghi) } : {}),
      ...(filters.nam ? { nam: Number(filters.nam) } : {}),
    },
    include: hanMucInclude,
    orderBy: [{ nam: "desc" }, { cccd_nv: "asc" }],
  });
};

const getHanMucById = async (id_han_muc: string) => {
  return prisma.han_muc_nghi_phep_nv.findUnique({
    where: { id_han_muc },
    include: hanMucInclude,
  });
};

const getNextLichSuHanMucId = async () => {
  const count = await prisma.lich_su_dieu_chinh_han_muc.count();
  return `LSHM${String(count + 1).padStart(9, "0")}`.slice(0, 20);
};

/** HR dieu chinh han muc: cap nhat so_ngay_duoc_nghi/so_ngay_con_lai + ghi lich su trong 1 transaction. */
const adjustHanMuc = async (
  id_han_muc: string,
  data: { so_ngay_duoc_nghi: { increment: number } | { decrement: number }; so_ngay_con_lai: { increment: number } | { decrement: number } },
  history: {
    id_lich_su: string;
    cccd_nv: string;
    id_loai_nghi: string;
    nam: number;
    loai_dieu_chinh: string;
    so_ngay_dieu_chinh: number;
    so_ngay_con_lai_truoc: number;
    so_ngay_con_lai_sau: number;
    ly_do: string;
    cccd_nguoi_dieu_chinh?: string | null;
  },
) => {
  return prisma.$transaction(async (tx) => {
    const updated = await tx.han_muc_nghi_phep_nv.update({
      where: { id_han_muc },
      data,
      include: hanMucInclude,
    });
    await tx.lich_su_dieu_chinh_han_muc.create({
      data: { ...history, id_han_muc },
    });
    return updated;
  });
};

const getLichSuDieuChinhHanMuc = async (filters: any = {}) => {
  return prisma.lich_su_dieu_chinh_han_muc.findMany({
    where: {
      ...(filters.id_han_muc ? { id_han_muc: String(filters.id_han_muc) } : {}),
      ...(filters.cccd_nv ? { cccd_nv: String(filters.cccd_nv) } : {}),
    },
    orderBy: { created_at: "desc" },
  });
};

export const donnghiphepRepository = {
  getDataDonNghiPhep,
  findEmployeeWithDepartment,
  getLeaveOptionsForEmployee,
  getDetailDonNghiPhep,
  createDonNghiPhep,
  updateAttachment,
  countDonNghiPhep,
  findApplicablePolicies,
  findDoiTuongNghiPhep,
  findHanMuc,
  countApprovedKhamThaiByEmployee,
  findOverlappingLeaves,
  getOrCreateHanMuc,
  getNextNvDoiTuongId,
  approveDonNghiPhep,
  approveByManager,
  rejectDonNghiPhep,
  cancelDonNghiPhep,
  getHanMuc,
  getHanMucById,
  getNextLichSuHanMucId,
  adjustHanMuc,
  getLichSuDieuChinhHanMuc,
};

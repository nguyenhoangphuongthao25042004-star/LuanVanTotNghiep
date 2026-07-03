/**
 * Luật BHXH 2024 + BLLĐ 2019 — Resolver functions (pure, không phụ thuộc Prisma).
 * - Phép năm 12/14/16 theo tier (loại CV, BHXH, tuổi, khuyết tật)
 * - Tỷ-lệ phép năm (làm chưa đủ 12 tháng)
 * - Ốm đau 30/40/60 + nặng nhọc 40/50/70 theo số năm BHXH + loại CV
 * - Match policy với employee qua `dieu_kien` JSONB
 * - Predicates cho route dispatcher
 */
import dayjs from "dayjs";
import { LOAI_CONG_VIEC } from "./quydinhnghiphep.types";
import type { MatchContext, PolicyDieuKien } from "./quydinhnghiphep.types";

// =========================
// HELPERS — phép năm
// =========================

/** Tính số tháng làm việc trong năm (tối đa 12) */
export const calcMonthsWorkedInYear = (
  ngayVaoLam: Date | string | null | undefined,
  year: number,
): number => {
  if (!ngayVaoLam) return 12;
  const start = dayjs(ngayVaoLam);
  if (start.year() > year) return 0;
  const yearStart = dayjs(`${year}-01-01`);
  const yearEnd = dayjs(`${year}-12-31`);
  const from = start.isAfter(yearStart) ? start : yearStart;
  const to = yearEnd;
  const months = (to.year() - from.year()) * 12 + (to.month() - from.month()) + 1;
  return Math.max(0, Math.min(12, months));
};

/** Tỷ-lệ phép năm theo số tháng làm việc (làm tròn 0.5) */
export const resolveAnnualLeaveRatio = (
  ngayVaoLam: Date | string | null | undefined,
  year: number,
  baseDays: number,
): number => {
  const months = calcMonthsWorkedInYear(ngayVaoLam, year);
  if (months >= 12) return baseDays;
  const raw = (baseDays * months) / 12;
  return Math.round(raw * 2) / 2;
};

/** Phép năm base 12/14/16 theo loại CV, tuổi, khuyết tật */
export const resolveAnnualLeaveBase = (
  employee: MatchContext["employee"] | null | undefined,
): { baseDays: 12 | 14 | 16; nhomDieuKien: string } => {
  const loaiCv = String(employee?.loai_cong_viec || LOAI_CONG_VIEC.BINH_THUONG);
  const isNangNhoc =
    loaiCv === LOAI_CONG_VIEC.DAC_BIET_NANG_NHOC || loaiCv === LOAI_CONG_VIEC.NANG_NHOC;

  if (loaiCv === LOAI_CONG_VIEC.DAC_BIET_NANG_NHOC) {
    return { baseDays: 16, nhomDieuKien: "PHEP_NAM_16" };
  }
  if (isNangNhoc) {
    return { baseDays: 14, nhomDieuKien: "PHEP_NAM_14_NN" };
  }
  if (employee?.khuyet_tat === true) {
    return { baseDays: 14, nhomDieuKien: "PHEP_NAM_14_KT" };
  }
  if (isUnderage(employee?.ngay_sinh, new Date())) {
    return { baseDays: 14, nhomDieuKien: "PHEP_NAM_14_18" };
  }
  return { baseDays: 12, nhomDieuKien: "PHEP_NAM_12" };
};

// =========================
// HELPERS — ốm đau
// =========================

/** Ốm đau 30/40/60 (bình thường) hoặc 40/50/70 (nặng nhọc/đặc biệt nặng nhọc) theo số năm BHXH */
export const resolveSickLeaveBase = (
  employee: MatchContext["employee"] | null | undefined,
): { baseDays: 30 | 40 | 50 | 60 | 70; nhomDieuKien: string } => {
  const soNam = Number((employee?.so_nam_bhxh as any)?.toString?.() || employee?.so_nam_bhxh || 0);
  const loaiCv = String(employee?.loai_cong_viec || LOAI_CONG_VIEC.BINH_THUONG);
  const isNangNhoc =
    loaiCv === LOAI_CONG_VIEC.NANG_NHOC || loaiCv === LOAI_CONG_VIEC.DAC_BIET_NANG_NHOC;

  if (isNangNhoc) {
    if (soNam >= 30) return { baseDays: 70, nhomDieuKien: "OM_NN_70" };
    if (soNam >= 15) return { baseDays: 50, nhomDieuKien: "OM_NN_50" };
    return { baseDays: 40, nhomDieuKien: "OM_NN_40" };
  }
  if (soNam >= 30) return { baseDays: 60, nhomDieuKien: "OM_60" };
  if (soNam >= 15) return { baseDays: 40, nhomDieuKien: "OM_40" };
  return { baseDays: 30, nhomDieuKien: "OM_30" };
};

// =========================
// HELPERS — match policy
// =========================

/** Tính tuổi tại thời điểm atDate */
export const isUnderage = (
  dateOfBirth: Date | string | null | undefined,
  atDate: Date | string,
): boolean => {
  if (!dateOfBirth) return false;
  const dob = dayjs(dateOfBirth);
  const ref = dayjs(atDate);
  const age =
    ref.year() -
    dob.year() -
    (ref.month() < dob.month() ||
    (ref.month() === dob.month() && ref.date() < dob.date())
      ? 1
      : 0);
  return age < 18;
};

/** So khớp policy.dieu_kien với context hiện tại. Trả true nếu policy phù hợp. */
export const matchDieuKien = (
  dieuKien: PolicyDieuKien | null | undefined,
  ctx: MatchContext,
): boolean => {
  if (!dieuKien || Object.keys(dieuKien).length === 0) return true;

  const emp = ctx.employee || {};
  const soNam = Number((emp.so_nam_bhxh as any)?.toString?.() || emp.so_nam_bhxh || 0);

  if (dieuKien.loai_cong_viec && String(emp.loai_cong_viec || "") !== dieuKien.loai_cong_viec) {
    return false;
  }
  if (typeof dieuKien.khuyet_tat === "boolean" && Boolean(emp.khuyet_tat) !== dieuKien.khuyet_tat) {
    return false;
  }
  if (typeof dieuKien.so_nam_bhxh_min === "number" && soNam < dieuKien.so_nam_bhxh_min) {
    return false;
  }
  if (typeof dieuKien.so_nam_bhxh_max === "number" && soNam > dieuKien.so_nam_bhxh_max) {
    return false;
  }
  if (dieuKien.nhom_tuoi === "<18" && !isUnderage(emp.ngay_sinh, ctx.tuNgay || new Date())) {
    return false;
  }
  if (dieuKien.nhom_tuoi === ">=18" && isUnderage(emp.ngay_sinh, ctx.tuNgay || new Date())) {
    return false;
  }
  if (dieuKien.loai_ly_do && String(ctx.loai_ly_do || "") !== dieuKien.loai_ly_do) {
    return false;
  }
  return true;
};

// =========================
// PREDICATES — route dispatcher
// =========================

export const isLoaiNghiPhepNam = (maLoai?: string | null) =>
  String(maLoai || "").toUpperCase() === "NAM";

export const isLoaiNghiViecRieng = (maLoai?: string | null) =>
  String(maLoai || "").toUpperCase() === "VIEC_RIENG";

export const isLoaiNghiOmDau = (maLoai?: string | null) =>
  String(maLoai || "").toUpperCase() === "OM_DAU";

export const isLoaiNghiDuongSucOm = (maLoai?: string | null) =>
  String(maLoai || "").toUpperCase() === "DUONG_SUC_SAU_OM";

export const isLoaiNghiDuongSucTs = (maLoai?: string | null) =>
  String(maLoai || "").toUpperCase() === "DUONG_SUC_SAU_THAI_SAN";

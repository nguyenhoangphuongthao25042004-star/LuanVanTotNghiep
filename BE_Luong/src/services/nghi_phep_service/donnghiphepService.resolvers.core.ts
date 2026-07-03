/**
 * Core resolvers cho 3 nhóm nghỉ chính:
 *   - resolvePhepNamBody (tier 12/14/16)
 *   - resolveViecRiengBody (3/3/3/1/1 theo BLLĐ Điều 113)
 *   - resolveOmDauBody (30/40/60 + nặng nhọc + chăm con ốm)
 */

import dayjs from "dayjs";
import { donnghiphepRepository } from "../../repositories/nghi_phep_repo/donnghiphepRepository";
import {
  CHAM_CON_OM_TABLE,
  MUC_HUONG_LUONG,
  resolveAnnualLeaveBase,
  resolveSickLeaveBase,
  VIEC_RIENG_TABLE,
} from "../../utils/quydinhnghiphep";
import type { MucHuong } from "../../utils/quydinhnghiphep";
import { parseDateInput } from "../../utils/ngaythang";
import { countLeaveDays } from "./donnghiphepService.guards";

/**
 * Phép năm 12/14/16 theo tier + tỷ-lệ làm chưa đủ 12 tháng.
 * Tự tạo han_muc nếu NV chưa có (v1: quota tier).
 */
export const resolvePhepNamBody = async (params: {
  body: any;
  loaiNghi: any;
  policy: any;
  employee: any;
  tuNgay: Date;
  nam: number;
}) => {
  const { body, policy, employee, tuNgay, nam } = params;
  const tier = resolveAnnualLeaveBase(employee);
  const tierDays = tier.baseDays;
  const ratioDays = (() => {
    const months = (() => {
      if (!employee.ngay_vao_lam) return 12;
      const start = dayjs(employee.ngay_vao_lam);
      if (start.year() > nam) return 0;
      const yearStart = dayjs(`${nam}-01-01`);
      const yearEnd = dayjs(`${nam}-12-31`);
      const from = start.isAfter(yearStart) ? start : yearStart;
      const m =
        (yearEnd.year() - from.year()) * 12 +
        (yearEnd.month() - from.month()) +
        1;
      return Math.max(0, Math.min(12, m));
    })();
    if (months >= 12) return tierDays;
    const raw = (tierDays * months) / 12;
    return Math.round(raw * 2) / 2;
  })();

  const hanMuc = await donnghiphepRepository.getOrCreateHanMuc(
    employee.cccd,
    params.loaiNghi.id_loai_nghi,
    nam,
    ratioDays,
    `Auto-create tu policy tier ${tier.nhomDieuKien} (${tierDays} ngay)`,
  );

  let denNgay = body.den_ngay ? parseDateInput(body.den_ngay) : null;
  if (!denNgay) denNgay = tuNgay;
  const soNgayYeuCau = countLeaveDays(tuNgay, denNgay);
  if (soNgayYeuCau <= 0) throw new Error("INVALID_DATE_RANGE");
  if (soNgayYeuCau > Number(hanMuc.so_ngay_con_lai)) {
    throw new Error("KHONG_DU_NGAY_PHEP");
  }
  if (soNgayYeuCau > tierDays) {
    throw new Error("VUOT_SO_NGAY_CHINH_SACH");
  }

  return {
    den_ngay: denNgay,
    so_ngay_yeu_cau: soNgayYeuCau,
    id_chinh_sach: policy?.id_chinh_sach || null,
    id_han_muc: hanMuc.id_han_muc,
    tuoi_thai: null,
    lan_kham_thai: null,
    so_ngay_lam_viec: null,
    la_sinh_con: false,
    muc_huong_luong: MUC_HUONG_LUONG.HUONG_LUONG as MucHuong,
    nhom_dieu_kien: tier.nhomDieuKien,
  };
};

/**
 * Việc riêng (Điều 113 BLLĐ 2019). Policy bắt buộc.
 */
export const resolveViecRiengBody = (params: {
  body: any;
  policy: any;
  doiTuongNghi: any;
}) => {
  const { body, policy } = params;
  const loaiLyDo = body.loai_ly_do;
  const rule = VIEC_RIENG_TABLE[loaiLyDo as keyof typeof VIEC_RIENG_TABLE];
  if (!rule) throw new Error("LOAI_LY_DO_KHONG_PH_HOP");
  if (!policy) throw new Error("CHINH_SACH_NGHI_PHEP_NOT_FOUND");

  const tuNgay = parseDateInput(body.tu_ngay);
  let denNgay = body.den_ngay ? parseDateInput(body.den_ngay) : null;
  if (!denNgay) {
    denNgay = dayjs(tuNgay).add(rule.so_ngay - 1, "day").toDate();
  }
  const soNgayYeuCau = countLeaveDays(tuNgay, denNgay);
  if (soNgayYeuCau <= 0) throw new Error("INVALID_DATE_RANGE");
  if (soNgayYeuCau > rule.so_ngay) {
    throw new Error("VUOT_SO_NGAY_CHINH_SACH");
  }

  return {
    den_ngay: denNgay,
    so_ngay_yeu_cau: soNgayYeuCau,
    id_chinh_sach: policy.id_chinh_sach,
    id_han_muc: null,
    tuoi_thai: null,
    lan_kham_thai: null,
    so_ngay_lam_viec: null,
    la_sinh_con: false,
    muc_huong_luong: rule.muc_huong as MucHuong,
    nhom_dieu_kien: `VR_${loaiLyDo}`,
  };
};

/**
 * Ốm đau (NP_OM) — gồm NV ốm (30/40/60 tier) và chăm con ốm (20/15).
 */
export const resolveOmDauBody = async (params: {
  body: any;
  policy: any;
  doiTuongNghi: any;
  employee: any;
  tuNgay: Date;
}) => {
  const { body, policy, doiTuongNghi, employee, tuNgay } = params;

  if (
    doiTuongNghi?.id_doi_tuong_nghi === "DT_CON_OM" ||
    body.loai_ly_do?.startsWith("CON_OM_")
  ) {
    const loaiLyDo = body.loai_ly_do as keyof typeof CHAM_CON_OM_TABLE;
    const rule = CHAM_CON_OM_TABLE[loaiLyDo];
    if (!rule) throw new Error("LOAI_LY_DO_KHONG_PH_HOP");
    if (!body.id_nguoi_lien_quan) throw new Error("ID_NGUOI_LIEN_QUAN_INVALID");
    if (!policy) throw new Error("CHINH_SACH_NGHI_PHEP_NOT_FOUND");

    let denNgay = body.den_ngay ? parseDateInput(body.den_ngay) : null;
    if (!denNgay) denNgay = dayjs(tuNgay).add(rule.so_ngay - 1, "day").toDate();
    const soNgayYeuCau = countLeaveDays(tuNgay, denNgay);
    if (soNgayYeuCau <= 0) throw new Error("INVALID_DATE_RANGE");
    if (soNgayYeuCau > rule.so_ngay) {
      throw new Error("VUOT_SO_NGAY_CHINH_SACH");
    }
    return {
      den_ngay: denNgay,
      so_ngay_yeu_cau: soNgayYeuCau,
      id_chinh_sach: policy.id_chinh_sach,
      id_han_muc: null,
      tuoi_thai: null,
      lan_kham_thai: null,
      so_ngay_lam_viec: null,
      la_sinh_con: false,
      muc_huong_luong: MUC_HUONG_LUONG.HUONG_75_PCT as MucHuong,
      nhom_dieu_kien: `CON_OM_${loaiLyDo === "CON_OM_DUOI_3" ? "DUOI_3" : "3_7"}`,
    };
  }

  const tier = resolveSickLeaveBase(employee);
  if (!policy) throw new Error("CHINH_SACH_NGHI_PHEP_NOT_FOUND");
  let denNgay = body.den_ngay ? parseDateInput(body.den_ngay) : null;
  if (!denNgay) {
    denNgay = dayjs(tuNgay).add(tier.baseDays - 1, "day").toDate();
  }
  const soNgayYeuCau = countLeaveDays(tuNgay, denNgay);
  if (soNgayYeuCau <= 0) throw new Error("INVALID_DATE_RANGE");
  if (soNgayYeuCau > tier.baseDays) {
    throw new Error("VUOT_SO_NGAY_CHINH_SACH");
  }
  return {
    den_ngay: denNgay,
    so_ngay_yeu_cau: soNgayYeuCau,
    id_chinh_sach: policy.id_chinh_sach,
    id_han_muc: null,
    tuoi_thai: null,
    lan_kham_thai: null,
    so_ngay_lam_viec: null,
    la_sinh_con: false,
    muc_huong_luong: MUC_HUONG_LUONG.HUONG_75_PCT as MucHuong,
    nhom_dieu_kien: tier.nhomDieuKien,
  };
};

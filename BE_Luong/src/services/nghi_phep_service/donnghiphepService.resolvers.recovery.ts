/**
 * Recovery resolvers — dưỡng sức sau ốm + dưỡng sức sau thai sản.
 * Cả 2 đều có cross-check điều kiện với lịch sử nghỉ trước đó.
 */

import dayjs from "dayjs";
import { donnghiphepRepository } from "../../repositories/nghi_phep_repo/donnghiphepRepository";
import { DUONG_SUC_OM_TABLE, DUONG_SUC_TS_TABLE, MUC_HUONG_LUONG } from "../../utils/quydinhnghiphep";
import type { MucHuong } from "../../utils/quydinhnghiphep";
import { parseDateInput } from "../../utils/ngaythang";
import { countLeaveDays } from "./donnghiphepService.guards";

/**
 * Dưỡng sức sau ốm — yêu cầu ≥30 ngày ốm đã duyệt trong năm.
 */
export const resolveDuongSucOmBody = async (params: {
  body: any;
  policy: any;
  employee: any;
  nam: number;
  tuNgay: Date;
}) => {
  const { body, policy, employee, nam, tuNgay } = params;
  const loaiLyDo = body.loai_ly_do as keyof typeof DUONG_SUC_OM_TABLE;
  const rule = DUONG_SUC_OM_TABLE[loaiLyDo];
  if (!rule) throw new Error("LOAI_LY_DO_KHONG_PH_HOP");
  if (!policy) throw new Error("CHINH_SACH_NGHI_PHEP_NOT_FOUND");

  const sickDays = await donnghiphepRepository.countApprovedSickDaysByEmployeeInYear(
    employee.cccd,
    nam,
  );
  if (sickDays < 30) {
    throw new Error("CHUA_DU_DIEU_KIEN_DUONG_SUC");
  }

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
    muc_huong_luong: MUC_HUONG_LUONG.HUONG_30_PCT as MucHuong,
    nhom_dieu_kien: `DS_OM_${loaiLyDo}`,
  };
};

/**
 * Dưỡng sức sau thai sản — phải trong 30 ngày đầu sau khi kết thúc nghỉ thai sản.
 */
export const resolveDuongSucThaiSanBody = async (params: {
  body: any;
  policy: any;
  employee: any;
  tuNgay: Date;
}) => {
  const { body, policy, employee, tuNgay } = params;
  const loaiLyDo = body.loai_ly_do as keyof typeof DUONG_SUC_TS_TABLE;
  const rule = DUONG_SUC_TS_TABLE[loaiLyDo];
  if (!rule) throw new Error("LOAI_LY_DO_KHONG_PH_HOP");
  if (!policy) throw new Error("CHINH_SACH_NGHI_PHEP_NOT_FOUND");

  const lastTs = await donnghiphepRepository.findLastApprovedMaternityLeave(
    employee.cccd,
  );
  if (!lastTs || !lastTs.den_ngay) {
    throw new Error("CHUA_DU_DIEU_KIEN_DUONG_SUC_THAI_SAN");
  }
  const diffDays = dayjs(tuNgay)
    .startOf("day")
    .diff(dayjs(lastTs.den_ngay).startOf("day"), "day");
  if (diffDays < 0 || diffDays > 30) {
    throw new Error("CHUA_DU_DIEU_KIEN_DUONG_SUC_THAI_SAN");
  }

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
    muc_huong_luong: MUC_HUONG_LUONG.HUONG_30_PCT as MucHuong,
    nhom_dieu_kien: `DS_TS_${loaiLyDo}`,
  };
};

import StatusBadge from "../common/StatusBadge";

// Canonical status label/color maps sourced from the real backend lifecycle
// (donnghiphepService.lifecycle.ts / schema.prisma), replacing the 4-value
// per-page guesses that were missing the real CHO_HR_DUYET intermediate state.

// don_nghi_phep.trang_thai lifecycle:
//   CHO_DUYET -> CHO_HR_DUYET -> DA_DUYET
//   (either step) -> TU_CHOI
//   (while CHO_DUYET/CHO_HR_DUYET) -> HUY (self-cancel)
export const LEAVE_REQUEST_LABEL: Record<string, string> = {
  CHO_DUYET: "Chờ trưởng phòng duyệt",
  CHO_HR_DUYET: "Chờ HR duyệt",
  DA_DUYET: "Đã duyệt",
  TU_CHOI: "Từ chối",
  HUY: "Đã hủy",
};

export const LEAVE_REQUEST_COLOR: Record<string, string> = {
  CHO_DUYET: "gold",
  CHO_HR_DUYET: "blue",
  DA_DUYET: "green",
  TU_CHOI: "red",
  HUY: "default",
};

// loai_nghi_phep.trang_thai / doi_tuong_nghi_phep.trang_thai
export const LEAVE_TYPE_LABEL: Record<string, string> = {
  HOAT_DONG: "Hoạt động",
  NGUNG_HOAT_DONG: "Ngưng hoạt động",
};

// chinh_sach_nghi_phep.trang_thai (different value set from types/targets)
export const LEAVE_POLICY_LABEL: Record<string, string> = {
  AP_DUNG: "Đang áp dụng",
  NGUNG_AP_DUNG: "Ngưng áp dụng",
};

export const LEAVE_CONFIG_COLOR: Record<string, string> = {
  HOAT_DONG: "green",
  AP_DUNG: "green",
  NGUNG_HOAT_DONG: "default",
  NGUNG_AP_DUNG: "default",
};

// lich_su_dieu_chinh_han_muc.loai_dieu_chinh
export const LEAVE_ADJUSTMENT_LABEL: Record<string, string> = {
  GRANT: "Cấp thêm",
  DEDUCT: "Trừ bớt",
  CORRECTION: "Hiệu chỉnh",
};

export const LEAVE_ADJUSTMENT_COLOR: Record<string, string> = {
  GRANT: "green",
  DEDUCT: "orange",
  CORRECTION: "blue",
};

// don_nghi_phep.muc_huong_luong — mức hưởng lương/BHXH áp dụng cho đơn
export const MUC_HUONG_LABELS: Record<string, string> = {
  HUONG_LUONG: "Hưởng lương",
  HUONG_75_PCT: "Hưởng 75% (BHXH)",
  HUONG_65_PCT: "Hưởng 65% (BHXH)",
  HUONG_55_PCT: "Hưởng 55% (BHXH)",
  HUONG_50_PCT: "Hưởng 50% (BHXH)",
  HUONG_30_PCT: "Hưởng 30% (BHXH)",
  HUONG_BHXH: "Hưởng BHXH",
  KHONG_HUONG: "Không hưởng lương",
};

export const MUC_HUONG_COLORS: Record<string, string> = {
  HUONG_LUONG: "green",
  HUONG_75_PCT: "blue",
  HUONG_65_PCT: "blue",
  HUONG_55_PCT: "blue",
  HUONG_50_PCT: "blue",
  HUONG_30_PCT: "gold",
  HUONG_BHXH: "cyan",
  KHONG_HUONG: "default",
};

// don_nghi_phep.nhom_dieu_kien — nhóm điều kiện áp dụng do backend tự phân loại
export const NHOM_DK_LABELS: Record<string, string> = {
  PHEP_NAM_12: "Phép năm 12 ngày",
  PHEP_NAM_14_18: "Phép năm 14 ngày (chưa thành niên)",
  PHEP_NAM_14_KT: "Phép năm 14 ngày (khuyết tật)",
  PHEP_NAM_14_NN: "Phép năm 14 ngày (nặng nhọc)",
  PHEP_NAM_16: "Phép năm 16 ngày (đặc biệt nặng nhọc)",
  OM_30: "Ốm đau — 30 ngày",
  OM_40: "Ốm đau — 40 ngày (15-30 năm BHXH)",
  OM_60: "Ốm đau — 60 ngày (≥30 năm BHXH)",
  OM_NN_40: "Ốm đau nặng nhọc — 40 ngày",
  OM_NN_50: "Ốm đau nặng nhọc — 50 ngày (15-30 năm BHXH)",
  OM_NN_70: "Ốm đau nặng nhọc — 70 ngày (≥30 năm BHXH)",
  CON_OM_DUOI_3: "Chăm con ốm — dưới 3 tuổi",
  CON_OM_3_7: "Chăm con ốm — 3-7 tuổi",
  KHAM_THAI: "Khám thai",
  SINH_CON: "Chế độ sinh con",
  THAI_LUU: "Thai lưu / sảy thai",
};

export const formatMucHuong = (code?: string | null) => (code ? MUC_HUONG_LABELS[code] || code : "--");
export const colorOfMucHuong = (code?: string | null) => (code ? MUC_HUONG_COLORS[code] || "default" : "default");
export const formatNhomDieuKien = (code?: string | null) => (code ? NHOM_DK_LABELS[code] || code : "--");

// don_nghi_phep.loai_ly_do khi đối tượng nghỉ = "chăm con ốm" (BHXH 2024, Điều 38)
export const LOAI_LY_DO_CON_OM_LABELS: Record<string, string> = {
  CON_OM_DUOI_3: "Con dưới 3 tuổi ốm",
  CON_OM_3_7: "Con từ 3 đến dưới 7 tuổi ốm",
};

type LeaveBadgeKind = "request" | "config" | "adjustment";

const KIND_MAPS: Record<LeaveBadgeKind, [Record<string, string>, Record<string, string>]> = {
  request: [LEAVE_REQUEST_COLOR, LEAVE_REQUEST_LABEL],
  config: [LEAVE_CONFIG_COLOR, { ...LEAVE_TYPE_LABEL, ...LEAVE_POLICY_LABEL }],
  adjustment: [LEAVE_ADJUSTMENT_COLOR, LEAVE_ADJUSTMENT_LABEL],
};

// Thin wrapper around the shared common/StatusBadge — keeps this module's own
// label/color maps as the source of truth (kind-based dispatch) instead of a
// second hand-rolled Tag implementation.
export function LeaveStatusBadge({ kind, value }: { kind: LeaveBadgeKind; value?: string | null }) {
  const [colorMap, labelMap] = KIND_MAPS[kind];
  return <StatusBadge value={value} labelMap={labelMap} colorMap={colorMap} />;
}

import { Tag } from "antd";

// Canonical status label/color maps sourced from the real backend values
// (chamcongService.ts / schema.prisma), replacing the inconsistent/incorrect
// per-file guesses previously duplicated across hr/bangchamcong.tsx,
// bosungcong.tsx, employee/bangchamcong.tsx and manager/bangchamcong.tsx.

export const KY_CONG_LABEL: Record<string, string> = {
  OPEN: "Đang mở",
  CLOSED: "Đã chốt",
};

export const KY_CONG_COLOR: Record<string, string> = {
  OPEN: "blue",
  CLOSED: "green",
};

export const NGAY_CONG_LABEL: Record<string, string> = {
  CHUA_XU_LY: "Chưa xử lý",
  DI_LAM: "Đi làm",
  DI_MUON: "Đi muộn",
  VE_SOM: "Về sớm",
  THIEU_CHECK_IN: "Thiếu check-in",
  THIEU_CHECK_OUT: "Thiếu check-out",
  CAN_XAC_NHAN: "Cần xác nhận",
  KHONG_XAC_NHAN_DUNG_HAN: "Quá hạn xác nhận",
  NGHI_HUONG_LUONG: "Nghỉ hưởng lương",
  NGHI_KHONG_LUONG: "Nghỉ không lương",
  NGHI_OM: "Nghỉ ốm",
  NGHI_THAI_SAN: "Thai sản",
  CONG_TAC: "Công tác",
  WFH: "Làm việc tại nhà",
  KHONG_TINH_CONG: "Không tính công",
  NGHI_LE: "Nghỉ lễ",
  NGHI_CUOI_TUAN: "Nghỉ cuối tuần",
  NGHI_LE_CO_OT: "Nghỉ lễ có OT",
  NGHI_LE_CO_MAT_KHONG_OT: "Nghỉ lễ có mặt, không OT",
  NGHI_CO_OT: "Đi làm ngày nghỉ có OT",
  NGHI_CO_MAT_KHONG_OT: "Đi làm ngày nghỉ, không OT",
  CONG_TAC_NUA_NGAY: "Công tác nửa ngày",
  NGHI_THAI_SAN_NUA_NGAY_CO_LAM: "Thai sản nửa ngày, có làm",
  NGHI_THAI_SAN_NUA_NGAY: "Thai sản nửa ngày",
  NGHI_OM_NUA_NGAY_CO_LAM: "Nghỉ ốm nửa ngày, có làm",
  NGHI_OM_NUA_NGAY: "Nghỉ ốm nửa ngày",
  NGHI_KHONG_LUONG_NUA_NGAY_CO_LAM: "Nghỉ không lương nửa ngày, có làm",
  NGHI_KHONG_LUONG_NUA_NGAY: "Nghỉ không lương nửa ngày",
  NGHI_NUA_NGAY_CO_LAM: "Nghỉ nửa ngày, có làm",
  NGHI_NUA_NGAY_CAN_XAC_NHAN: "Nghỉ nửa ngày, cần xác nhận",
};

export const NGAY_CONG_COLOR: Record<string, string> = {
  CHUA_XU_LY: "default",
  DI_LAM: "green",
  DI_MUON: "orange",
  VE_SOM: "orange",
  THIEU_CHECK_IN: "red",
  THIEU_CHECK_OUT: "red",
  CAN_XAC_NHAN: "gold",
  KHONG_XAC_NHAN_DUNG_HAN: "red",
  NGHI_HUONG_LUONG: "blue",
  NGHI_KHONG_LUONG: "volcano",
  NGHI_OM: "cyan",
  NGHI_THAI_SAN: "purple",
  CONG_TAC: "purple",
  WFH: "geekblue",
  KHONG_TINH_CONG: "default",
  NGHI_LE: "blue",
  NGHI_CUOI_TUAN: "default",
  NGHI_LE_CO_OT: "blue",
  NGHI_LE_CO_MAT_KHONG_OT: "blue",
  NGHI_CO_OT: "green",
  NGHI_CO_MAT_KHONG_OT: "green",
  CONG_TAC_NUA_NGAY: "purple",
  NGHI_THAI_SAN_NUA_NGAY_CO_LAM: "purple",
  NGHI_THAI_SAN_NUA_NGAY: "purple",
  NGHI_OM_NUA_NGAY_CO_LAM: "cyan",
  NGHI_OM_NUA_NGAY: "cyan",
  NGHI_KHONG_LUONG_NUA_NGAY_CO_LAM: "volcano",
  NGHI_KHONG_LUONG_NUA_NGAY: "volcano",
  NGHI_NUA_NGAY_CO_LAM: "blue",
  NGHI_NUA_NGAY_CAN_XAC_NHAN: "gold",
};

export const XAC_NHAN_NV_LABEL: Record<string, string> = {
  CHO_XAC_NHAN: "Chờ NV xác nhận",
  DA_XAC_NHAN: "NV đã xác nhận",
};

export const XAC_NHAN_TP_LABEL: Record<string, string> = {
  CHO_TRUONG_PHONG_XAC_NHAN: "Chờ TP xác nhận",
  TRUONG_PHONG_DA_XAC_NHAN: "TP đã xác nhận",
};

export const XAC_NHAN_COLOR: Record<string, string> = {
  CHO_XAC_NHAN: "gold",
  DA_XAC_NHAN: "green",
  CHO_TRUONG_PHONG_XAC_NHAN: "gold",
  TRUONG_PHONG_DA_XAC_NHAN: "green",
};

// don_bo_sung_cong.trang_thai lifecycle: PENDING -> APPROVED -> HR_ADJUSTED, or PENDING -> REJECTED
export const DON_BO_SUNG_LABEL: Record<string, string> = {
  PENDING: "Chờ trưởng phòng",
  APPROVED: "Đã duyệt - chờ HR áp dụng",
  HR_ADJUSTED: "HR đã áp dụng",
  REJECTED: "Từ chối",
};

export const DON_BO_SUNG_COLOR: Record<string, string> = {
  PENDING: "gold",
  APPROVED: "blue",
  HR_ADJUSTED: "green",
  REJECTED: "red",
};

// don_ot.trang_thai lifecycle: PENDING -> APPROVED | REJECTED
export const DON_OT_LABEL: Record<string, string> = {
  PENDING: "Chờ duyệt",
  APPROVED: "Đã duyệt",
  REJECTED: "Từ chối",
};

export const DON_OT_COLOR: Record<string, string> = {
  PENDING: "gold",
  APPROVED: "green",
  REJECTED: "red",
};

type StatusBadgeKind = "ky-cong" | "ngay-cong" | "xac-nhan" | "don-bo-sung" | "don-ot";

const KIND_MAPS: Record<StatusBadgeKind, [Record<string, string>, Record<string, string>]> = {
  "ky-cong": [KY_CONG_COLOR, KY_CONG_LABEL],
  "ngay-cong": [NGAY_CONG_COLOR, NGAY_CONG_LABEL],
  "xac-nhan": [XAC_NHAN_COLOR, { ...XAC_NHAN_NV_LABEL, ...XAC_NHAN_TP_LABEL }],
  "don-bo-sung": [DON_BO_SUNG_COLOR, DON_BO_SUNG_LABEL],
  "don-ot": [DON_OT_COLOR, DON_OT_LABEL],
};

export function AttendanceStatusBadge({ kind, value }: { kind: StatusBadgeKind; value?: string | null }) {
  if (!value) return <Tag>--</Tag>;
  const [colorMap, labelMap] = KIND_MAPS[kind];
  return <Tag color={colorMap[value] || "default"}>{labelMap[value] || value}</Tag>;
}

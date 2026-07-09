import { Tag } from "antd";

// Canonical status label/color maps sourced from the real backend lifecycle
// (bangluongService.ts comment: "pipeline chi con 6 trang thai" — see
// docs/backend-gap-payroll.md for the removed director-approval flow that
// never existed on the backend).

// ky_luong.trang_thai real lifecycle:
//   DRAFT -> GENERATED -> SENT -> (feedback) EMPLOYEE_REVIEWING -> ADJUSTED -> LOCKED
// HR tu sinh/gui/xu ly phan hoi/khoa — khong con vong duyet cap tren.
export const PAYROLL_PERIOD_LABEL: Record<string, string> = {
  DRAFT: "Đang tạo",
  GENERATED: "Đã sinh bảng lương",
  SENT: "Đã gửi phiếu tạm",
  EMPLOYEE_REVIEWING: "Nhân viên đang xem/phản hồi",
  ADJUSTED: "Đã điều chỉnh",
  LOCKED: "Đã khóa",
};

export const PAYROLL_PERIOD_COLOR: Record<string, string> = {
  DRAFT: "default",
  GENERATED: "blue",
  SENT: "gold",
  EMPLOYEE_REVIEWING: "orange",
  ADJUSTED: "purple",
  LOCKED: "geekblue",
};

// phan_hoi_phieu_luong.trang_thai
export const PAYROLL_FEEDBACK_LABEL: Record<string, string> = {
  OPEN: "Chờ xử lý",
  RESOLVED: "Đã xử lý",
  REJECTED: "Từ chối",
};

export const PAYROLL_FEEDBACK_COLOR: Record<string, string> = {
  OPEN: "gold",
  RESOLVED: "green",
  REJECTED: "red",
};

// phieu_luong_phien_ban.trang_thai
export const PAYROLL_VERSION_LABEL: Record<string, string> = {
  DRAFT: "Nháp",
  PUBLISHED: "Chính thức",
  SUPERSEDED: "Đã thay thế",
};

export const PAYROLL_VERSION_COLOR: Record<string, string> = {
  DRAFT: "default",
  PUBLISHED: "green",
  SUPERSEDED: "default",
};

type PayrollBadgeKind = "period" | "feedback" | "version";

const KIND_MAPS: Record<PayrollBadgeKind, [Record<string, string>, Record<string, string>]> = {
  period: [PAYROLL_PERIOD_COLOR, PAYROLL_PERIOD_LABEL],
  feedback: [PAYROLL_FEEDBACK_COLOR, PAYROLL_FEEDBACK_LABEL],
  version: [PAYROLL_VERSION_COLOR, PAYROLL_VERSION_LABEL],
};

export function PayrollStatusBadge({ kind, value }: { kind: PayrollBadgeKind; value?: string | null }) {
  if (!value) return <Tag>--</Tag>;
  const [colorMap, labelMap] = KIND_MAPS[kind];
  return <Tag color={colorMap[value] || "default"}>{labelMap[value] || value}</Tag>;
}

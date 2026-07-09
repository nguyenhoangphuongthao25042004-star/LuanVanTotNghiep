import { Tag } from "antd";
import type {
  TrangThaiKyDanhGia,
  TrangThaiPhanHoi,
  TrangThaiPhieuDanhGia,
} from "../../types/evaluation";

const KY_COLOR: Record<TrangThaiKyDanhGia, string> = {
  DRAFT: "default",
  EMPLOYEE_LIST_CREATED: "blue",
  FORM_GENERATED: "geekblue",
  OPEN: "green",
  CLOSED: "orange",
  LOCKED: "default",
  CANCELLED: "red",
};

const KY_TEXT: Record<TrangThaiKyDanhGia, string> = {
  DRAFT: "Nháp",
  EMPLOYEE_LIST_CREATED: "Đã tạo danh sách NV",
  FORM_GENERATED: "Đã tạo phiếu",
  OPEN: "Đang mở",
  CLOSED: "Đã đóng",
  LOCKED: "Đã khóa",
  CANCELLED: "Đã hủy",
};

const PHIEU_COLOR: Record<TrangThaiPhieuDanhGia, string> = {
  WAITING_EMPLOYEE: "gold",
  WAITING_MANAGER: "orange",
  WAITING_CALCULATION: "blue",
  PUBLISHED: "green",
  REOPENED: "purple",
  LOCKED: "default",
};

const PHIEU_TEXT: Record<TrangThaiPhieuDanhGia, string> = {
  WAITING_EMPLOYEE: "Chờ tự đánh giá",
  WAITING_MANAGER: "Chờ quản lý đánh giá",
  WAITING_CALCULATION: "Chờ tính điểm",
  PUBLISHED: "Đã công bố",
  REOPENED: "Đã mở lại",
  LOCKED: "Đã khóa",
};

const FEEDBACK_COLOR: Record<TrangThaiPhanHoi, string> = {
  OPEN: "gold",
  ACCEPTED: "green",
  REJECTED: "red",
};

const FEEDBACK_TEXT: Record<TrangThaiPhanHoi, string> = {
  OPEN: "Chờ xử lý",
  ACCEPTED: "Đã chấp nhận",
  REJECTED: "Đã từ chối",
};

type StatusBadgeProps =
  | { kind: "period"; value: TrangThaiKyDanhGia | string }
  | { kind: "form"; value: TrangThaiPhieuDanhGia | string }
  | { kind: "feedback"; value: TrangThaiPhanHoi | string };

export default function StatusBadge({ kind, value }: StatusBadgeProps) {
  if (kind === "period") {
    const v = value as TrangThaiKyDanhGia;
    return <Tag color={KY_COLOR[v] ?? "default"}>{KY_TEXT[v] ?? v}</Tag>;
  }
  if (kind === "form") {
    const v = value as TrangThaiPhieuDanhGia;
    return <Tag color={PHIEU_COLOR[v] ?? "default"}>{PHIEU_TEXT[v] ?? v}</Tag>;
  }
  const v = value as TrangThaiPhanHoi;
  return <Tag color={FEEDBACK_COLOR[v] ?? "default"}>{FEEDBACK_TEXT[v] ?? v}</Tag>;
}

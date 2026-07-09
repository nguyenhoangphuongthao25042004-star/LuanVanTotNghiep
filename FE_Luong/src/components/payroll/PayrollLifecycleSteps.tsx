import { Steps } from "antd";

// Real ky_luong.trang_thai lifecycle (see docs/backend-gap-payroll.md — there is no
// director-approval/publish stage on the backend). Shown to HR so it's always clear
// which step they're on, what they can do next, and what a click will trigger.
const STAGES = [
  { key: "DRAFT", title: "Đang tạo", description: "Chưa sinh bảng lương" },
  { key: "GENERATED", title: "Đã sinh bảng lương", description: "Kiểm tra rồi gửi phiếu tạm" },
  { key: "SENT", title: "Đã gửi phiếu tạm", description: "Nhân viên đang xem" },
  { key: "EMPLOYEE_REVIEWING", title: "NV đang phản hồi", description: "HR xử lý phản hồi" },
  { key: "ADJUSTED", title: "Đã điều chỉnh", description: "Có thể khóa khi hết phản hồi" },
  { key: "LOCKED", title: "Đã khóa", description: "Không thể chỉnh sửa thêm" },
];

const STAGE_INDEX: Record<string, number> = Object.fromEntries(STAGES.map((s, i) => [s.key, i]));

export default function PayrollLifecycleSteps({ status }: { status?: string }) {
  const current = status ? (STAGE_INDEX[status] ?? 0) : 0;
  return (
    <Steps
      size="small"
      current={current}
      items={STAGES.map((s) => ({ title: s.title, description: s.description }))}
    />
  );
}

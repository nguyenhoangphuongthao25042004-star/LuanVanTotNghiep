import { Alert, Steps } from "antd";
import type { TrangThaiKyDanhGia } from "../../types/evaluation";

const STEPS: { key: TrangThaiKyDanhGia; title: string }[] = [
  { key: "DRAFT", title: "Nháp" },
  { key: "EMPLOYEE_LIST_CREATED", title: "Danh sách NV" },
  { key: "FORM_GENERATED", title: "Tạo phiếu" },
  { key: "OPEN", title: "Đang mở" },
  { key: "CLOSED", title: "Đã đóng" },
  { key: "LOCKED", title: "Đã khóa" },
];

export default function ProgressCard({ status }: { status: TrangThaiKyDanhGia }) {
  if (status === "CANCELLED") {
    return (
      <Alert
        type="error"
        showIcon
        message="Kỳ đánh giá đã bị huỷ"
        description="Trạng thái này không thể thao tác thêm qua hệ thống."
      />
    );
  }

  const currentIndex = STEPS.findIndex((step) => step.key === status);

  return (
    <div style={{ overflowX: "auto" }} aria-label="Tiến trình vòng đời kỳ đánh giá">
      <Steps
        current={currentIndex}
        size="small"
        items={STEPS.map((step) => ({ title: step.title }))}
        style={{ minWidth: 560 }}
      />
    </div>
  );
}

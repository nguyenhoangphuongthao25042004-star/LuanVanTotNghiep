import { Timeline } from "antd";
import dayjs from "dayjs";
import type { PhieuDetailResponse } from "../../types/evaluation";

const formatDateTime = (value?: string | null) => (value ? dayjs(value).format("DD/MM/YYYY HH:mm") : null);

interface Props {
  form: Pick<
    PhieuDetailResponse,
    | "employee_submitted_at"
    | "manager_submitted_at"
    | "calculated_at"
    | "published_at"
    | "reopened_at"
    | "locked_at"
  >;
}

// Renders every step even if not yet reached, greyed out — so the audit trail
// reads as a full timeline rather than a growing/shrinking list.
export default function StatusTimeline({ form }: Props) {
  const steps = [
    { label: "Nhân viên nộp tự đánh giá", at: form.employee_submitted_at },
    { label: "Quản lý nộp đánh giá", at: form.manager_submitted_at },
    { label: "Đã tính điểm", at: form.calculated_at },
    { label: "Đã công bố kết quả", at: form.published_at },
    { label: "Đã mở lại", at: form.reopened_at },
    { label: "Đã khóa", at: form.locked_at },
  ];

  return (
    <Timeline
      items={steps.map((step) => {
        const formatted = formatDateTime(step.at);
        return {
          color: formatted ? "green" : "gray",
          children: (
            <div style={{ opacity: formatted ? 1 : 0.5 }}>
              <div>{step.label}</div>
              <div style={{ fontSize: 12.5 }}>{formatted || "Chưa diễn ra"}</div>
            </div>
          ),
        };
      })}
    />
  );
}

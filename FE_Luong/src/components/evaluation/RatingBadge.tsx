import { Tag } from "antd";
import type { XepLoai } from "../../types/evaluation";

const COLOR: Record<XepLoai, string> = {
  Excellent: "green",
  Good: "cyan",
  Pass: "gold",
  "Need Improvement": "red",
};

const TEXT: Record<XepLoai, string> = {
  Excellent: "Xuất sắc",
  Good: "Tốt",
  Pass: "Đạt",
  "Need Improvement": "Cần cải thiện",
};

export default function RatingBadge({ value }: { value?: XepLoai | string | null }) {
  if (!value) return <Tag>Chưa tính điểm</Tag>;
  const v = value as XepLoai;
  return <Tag color={COLOR[v] ?? "default"}>{TEXT[v] ?? v}</Tag>;
}

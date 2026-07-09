import { Tag } from "antd";

// Generic status badge: each module keeps its own label/color map (data only,
// e.g. src/components/attendance/statusMaps.tsx) and renders through this
// component instead of re-implementing the same Tag + lookup + fallback logic.
// New screens (Phase 2+) should use this; existing per-module *StatusBadge
// components are left as-is for now to avoid touching working screens.
interface Props {
  value?: string | null;
  labelMap: Record<string, string>;
  colorMap: Record<string, string>;
  fallback?: string;
}

export default function StatusBadge({ value, labelMap, colorMap, fallback = "--" }: Props) {
  if (!value) return <Tag>{fallback}</Tag>;
  return <Tag color={colorMap[value] || "default"}>{labelMap[value] || value}</Tag>;
}

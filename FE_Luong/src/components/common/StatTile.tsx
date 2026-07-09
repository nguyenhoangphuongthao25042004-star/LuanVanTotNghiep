import { Card, Statistic } from "antd";
import type { ReactNode } from "react";

interface Props {
  icon: ReactNode;
  title: string;
  value: number | string;
  suffix?: ReactNode;
  precision?: number;
  formatter?: (value: any) => ReactNode;
  color: string;
  isDark: boolean;
}

// Colored icon-tile stat card shared across Attendance/Payroll/Leave — matches
// the dashboard's stat card language instead of the plain antd Statistic.
export default function StatTile({ icon, title, value, suffix, precision, formatter, color, isDark }: Props) {
  return (
    <Card
      style={{
        borderRadius: 18,
        border: `1px solid ${isDark ? "#334155" : "#e5e7eb"}`,
        background: isDark ? "#1e293b" : "#ffffff",
      }}
      styles={{ body: { display: "flex", alignItems: "center", gap: 14 } }}
    >
      <div
        style={{
          width: 46,
          height: 46,
          minWidth: 46,
          borderRadius: 12,
          display: "grid",
          placeItems: "center",
          background: `${color}1a`,
          color,
          fontSize: 20,
        }}
      >
        {icon}
      </div>
      <Statistic
        title={<span style={{ color: isDark ? "#94a3b8" : "#64748b" }}>{title}</span>}
        value={value}
        suffix={suffix}
        precision={precision}
        formatter={formatter as any}
        valueStyle={{ color: isDark ? "#f8fafc" : "#0f172a", fontSize: 22, fontWeight: 600 }}
      />
    </Card>
  );
}

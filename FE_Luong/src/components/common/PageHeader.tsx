import { Breadcrumb, Card, Col, Row, Space, Typography } from "antd";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";

const { Title, Text } = Typography;

export interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface Props {
  icon?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  breadcrumb?: BreadcrumbItem[];
  extra?: ReactNode;
  isDark: boolean;
}

// Generic page-header Card (icon tile + title/subtitle + breadcrumb + action
// slot) shared across modules — originated in the Evaluation module, promoted
// here so Attendance/Leave/Payroll reuse it instead of duplicating it.
export default function PageHeader({ icon, title, subtitle, breadcrumb, extra, isDark }: Props) {
  const navigate = useNavigate();
  const colors = {
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
    text: isDark ? "#f8fafc" : "#0f172a",
    sub: isDark ? "#94a3b8" : "#64748b",
  };

  return (
    <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
      <Space direction="vertical" size={12} style={{ width: "100%" }}>
        {breadcrumb && breadcrumb.length > 0 && (
          <Breadcrumb
            items={breadcrumb.map((item) => ({
              title: item.path ? (
                <span
                  role="link"
                  tabIndex={0}
                  style={{ cursor: "pointer" }}
                  onClick={() => navigate(item.path!)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      navigate(item.path!);
                    }
                  }}
                >
                  {item.label}
                </span>
              ) : (
                item.label
              ),
            }))}
          />
        )}
        <Row justify="space-between" align="middle" gutter={[16, 16]}>
          <Col>
            <Space size={14}>
              {icon && (
                <div
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: 14,
                    display: "grid",
                    placeItems: "center",
                    background: "#0f766e",
                    color: "#fff",
                    fontSize: 22,
                  }}
                >
                  {icon}
                </div>
              )}
              <Space direction="vertical" size={2}>
                <Title level={3} style={{ margin: 0, color: colors.text }}>
                  {title}
                </Title>
                {subtitle && <Text style={{ color: colors.sub }}>{subtitle}</Text>}
              </Space>
            </Space>
          </Col>
          {extra && <Col>{extra}</Col>}
        </Row>
      </Space>
    </Card>
  );
}

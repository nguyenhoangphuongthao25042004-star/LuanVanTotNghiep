import { CalendarOutlined, GiftOutlined, IdcardOutlined, PayCircleOutlined, UserOutlined } from "@ant-design/icons";
import { Card, Col, Row, Space, Typography } from "antd";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/xacthuccontext";
import { useTheme } from "../../context/giaodiencontext";

const { Title, Text } = Typography;

const EmployeeDashboard = () => {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#1e293b" : "#ffffff",
    text: isDark ? "#f8fafc" : "#0f172a",
    sub: isDark ? "#94a3b8" : "#64748b",
    border: isDark ? "#334155" : "#e5e7eb",
  };

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <Card style={{ borderRadius: 22, background: colors.card, border: `1px solid ${colors.border}` }}>
          <Space size={14}>
            <div style={{ width: 54, height: 54, borderRadius: 16, display: "grid", placeItems: "center", background: "#2563eb", color: "#fff", fontSize: 22 }}>
              <UserOutlined />
            </div>
            <Space direction="vertical" size={2}>
              <Title level={3} style={{ margin: 0, color: colors.text }}>{"Khu v\u1ef1c nh\u00e2n vi\u00ean"}</Title>
              <Text style={{ color: colors.sub }}>{user?.ten_tai_khoan} {"\u00b7"} {user?.cccd || "Ch\u01b0a c\u00f3 CCCD"}</Text>
            </Space>
          </Space>
        </Card>

        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}>
            <Link to="/dashboard/emp/profile">
              <Card hoverable style={{ borderRadius: 20, background: colors.card, border: `1px solid ${colors.border}` }}>
                <Space direction="vertical" size={10}>
                  <IdcardOutlined style={{ fontSize: 28, color: "#0f766e" }} />
                  <Title level={4} style={{ margin: 0, color: colors.text }}>{"Th\u00f4ng tin c\u00e1 nh\u00e2n"}</Title>
                  <Text style={{ color: colors.sub }}>{"Xem ph\u00f2ng ban, ch\u1ee9c v\u1ee5, l\u01b0\u01a1ng P1 v\u00e0 ph\u1ee5 c\u1ea5p hi\u1ec7n t\u1ea1i."}</Text>
                </Space>
              </Card>
            </Link>
          </Col>
          <Col xs={24} md={8}>
            <Link to="/dashboard/emp/leave">
              <Card hoverable style={{ borderRadius: 20, background: colors.card, border: `1px solid ${colors.border}` }}>
                <Space direction="vertical" size={10}>
                  <CalendarOutlined style={{ fontSize: 28, color: "#2563eb" }} />
                  <Title level={4} style={{ margin: 0, color: colors.text }}>{"Ngh\u1ec9 ph\u00e9p"}</Title>
                  <Text style={{ color: colors.sub }}>{"T\u1ea1o \u0111\u01a1n v\u00e0 theo d\u00f5i tr\u1ea1ng th\u00e1i duy\u1ec7t."}</Text>
                </Space>
              </Card>
            </Link>
          </Col>
          <Col xs={24} md={8}>
            <Link to="/dashboard/emp/payslips">
              <Card hoverable style={{ borderRadius: 20, background: colors.card, border: `1px solid ${colors.border}` }}>
                <Space direction="vertical" size={10}>
                  <PayCircleOutlined style={{ fontSize: 28, color: "#16a34a" }} />
                  <Title level={4} style={{ margin: 0, color: colors.text }}>{"Phi\u1ebfu l\u01b0\u01a1ng t\u1ea1m"}</Title>
                  <Text style={{ color: colors.sub }}>{"Xem P1, P2, P3, ng\u00e0y c\u00f4ng, OT, thu\u1ebf, b\u1ea3o hi\u1ec3m v\u00e0 th\u1ef1c l\u0129nh."}</Text>
                </Space>
              </Card>
            </Link>
          </Col>
        </Row>

        <Row gutter={[16, 16]}>
          <Col xs={24} md={12}>
            <Link to="/dashboard/emp/attendances">
              <Card hoverable style={{ borderRadius: 20, background: colors.card, border: `1px solid ${colors.border}` }}>
                <Space direction="vertical" size={10}>
                  <CalendarOutlined style={{ fontSize: 28, color: "#2563eb" }} />
                  <Title level={4} style={{ margin: 0, color: colors.text }}>{"B\u1ea3ng c\u00f4ng"}</Title>
                  <Text style={{ color: colors.sub }}>{"Xem ng\u00e0y c\u00f4ng th\u1ef1c t\u1ebf, OT, ngh\u1ec9 ph\u00e9p v\u00e0 x\u00e1c nh\u1eadn b\u1ea3ng c\u00f4ng th\u00e1ng."}</Text>
                </Space>
              </Card>
            </Link>
          </Col>
          <Col xs={24} md={12}>
            <Link to="/dashboard/emp/income-summary">
              <Card hoverable style={{ borderRadius: 20, background: colors.card, border: `1px solid ${colors.border}` }}>
                <Space direction="vertical" size={10}>
                  <GiftOutlined style={{ fontSize: 28, color: "#f97316" }} />
                  <Title level={4} style={{ margin: 0, color: colors.text }}>{"Th\u01b0\u1edfng / ph\u1ea1t / ph\u1ee5 c\u1ea5p"}</Title>
                  <Text style={{ color: colors.sub }}>{"Xem c\u00e1c kho\u1ea3n thu nh\u1eadp kh\u00e1c \u0111\u00e3 \u0111\u01b0\u1ee3c HR c\u00f4ng khai."}</Text>
                </Space>
              </Card>
            </Link>
          </Col>
        </Row>
      </Space>
    </div>
  );
};

export default EmployeeDashboard;

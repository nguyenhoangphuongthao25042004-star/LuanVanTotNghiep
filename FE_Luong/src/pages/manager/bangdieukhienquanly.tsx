import { Button, Card, Col, Empty, Row, Space, Table, Tag, Typography, message } from "antd";
import { AuditOutlined, BarChartOutlined, CalendarOutlined, GiftOutlined, ReloadOutlined, TeamOutlined, UserOutlined, WalletOutlined } from "@ant-design/icons";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { useTheme } from "../../context/giaodiencontext";
import { ThongTinCaNhan } from "../../services/api.service";
import PageHeader from "../../components/common/PageHeader";
import StatTile from "../../components/common/StatTile";

const { Text } = Typography;

const formatMoney = (value?: number) =>
  new Intl.NumberFormat("vi-VN").format(Number(value || 0));

const ManagerDashboard = () => {
  const { isDark } = useTheme();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#1e293b" : "#ffffff",
    text: isDark ? "#f8fafc" : "#0f172a",
    sub: isDark ? "#94a3b8" : "#64748b",
    border: isDark ? "#334155" : "#e5e7eb",
  };

  const employees = profile?.nhan_vien_trong_phong || [];
  const personal = profile?.ca_nhan || {};

  const fetchData = async () => {
    setLoading(true);
    try {
      const profileRes = await ThongTinCaNhan();
      setProfile(profileRes.data?.data || null);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tải được trang chủ trưởng phòng");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, []);

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      {contextHolder}
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <PageHeader
          isDark={isDark}
          icon={<UserOutlined />}
          title={personal.ho_ten || "Trưởng phòng"}
          subtitle={`${personal.chuc_vu?.ten_chuc_vu || "Trưởng phòng"} · ${personal.phong_ban?.ten_pb || "Chưa có phòng ban"}`}
          extra={<Button icon={<ReloadOutlined />} onClick={fetchData} loading={loading}>Tải lại</Button>}
        />

        <Row gutter={[16, 16]}>
          <Col xs={24} md={6}>
            <StatTile isDark={isDark} color="#2563eb" icon={<TeamOutlined />} title="Nhân viên trong phòng" value={employees.length} />
          </Col>
          <Col xs={24} md={6}>
            <StatTile isDark={isDark} color="#0d9488" icon={<WalletOutlined />} title="Lương P1 của bạn" value={personal.luong_p1} suffix=" VND" formatter={formatMoney} />
          </Col>
          <Col xs={24} md={6}>
            <Link to="/dashboard/manager/evaluation/forms">
              <Card hoverable style={{ borderRadius: 18, background: colors.card, border: `1px solid ${colors.border}` }}>
                <Space>
                  <AuditOutlined style={{ fontSize: 24, color: "#7c3aed" }} />
                  <Space direction="vertical" size={0}>
                    <Text strong style={{ color: colors.text }}>Đánh giá P2</Text>
                    <Text style={{ color: colors.sub }}>Chấm điểm nhân viên</Text>
                  </Space>
                </Space>
              </Card>
            </Link>
          </Col>
          <Col xs={24} md={6}>
            <Link to="/dashboard/manager/reward-penalty-proposals">
              <Card hoverable style={{ borderRadius: 18, background: colors.card, border: `1px solid ${colors.border}` }}>
                <Space>
                  <GiftOutlined style={{ fontSize: 24, color: "#f97316" }} />
                  <Space direction="vertical" size={0}>
                    <Text strong style={{ color: colors.text }}>Thưởng / phạt</Text>
                    <Text style={{ color: colors.sub }}>Lập danh sách đề xuất</Text>
                  </Space>
                </Space>
              </Card>
            </Link>
          </Col>
        </Row>

        <Card title="Danh sách nhân viên cùng phòng" style={{ borderRadius: 20, background: colors.card, border: `1px solid ${colors.border}` }}>
          <Space wrap style={{ marginBottom: 16 }}>
            <Link to="/dashboard/manager/attendances">
              <Button type="primary" icon={<CalendarOutlined />}>Xác nhận bảng công</Button>
            </Link>
            <Link to="/dashboard/manager/p3-evaluations">
              <Button icon={<BarChartOutlined />}>Gửi KPI cho nhân viên</Button>
            </Link>
          </Space>
          <Table
            rowKey="cccd"
            loading={loading}
            dataSource={employees}
            locale={{ emptyText: <Empty description="BE chưa trả nhân viên cùng phòng" /> }}
            columns={[
              { title: "Họ tên", dataIndex: "ho_ten" },
              { title: "Chức vụ", render: (_: any, record: any) => record.chuc_vu?.ten_chuc_vu || "--" },
              { title: "Email", dataIndex: "email" },
              { title: "SĐT", dataIndex: "sdt" },
              { title: "Trạng thái", dataIndex: "trang_thai", render: (value) => <Tag color="blue">{value || "Đang làm việc"}</Tag> },
            ]}
          />
        </Card>
      </Space>
    </div>
  );
};

export default ManagerDashboard;

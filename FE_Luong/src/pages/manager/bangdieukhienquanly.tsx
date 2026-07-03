import { Alert, Avatar, Button, Card, Col, Empty, Row, Space, Statistic, Table, Tag, Typography, message } from "antd";
import { AuditOutlined, BarChartOutlined, BellOutlined, CalendarOutlined, GiftOutlined, ReloadOutlined, TeamOutlined, UserOutlined } from "@ant-design/icons";
import { Link } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { useTheme } from "../../context/giaodiencontext";
import { ThongTinCaNhan } from "../../services/api.service";
import { P2API } from "../../services/api.p2";

const { Title, Text } = Typography;

const formatMoney = (value?: number) =>
  new Intl.NumberFormat("vi-VN").format(Number(value || 0));

const formatDate = (value?: string) =>
  value ? new Date(value).toLocaleDateString("vi-VN") : "--";

const getPeriodFromNotice = (notice: any) => notice?.ky_danh_gia || notice;

const ManagerDashboard = () => {
  const { isDark } = useTheme();
  const [profile, setProfile] = useState<any>(null);
  const [notifications, setNotifications] = useState<any[]>([]);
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
  const activePeriod = useMemo(
    () =>
      notifications
        .map(getPeriodFromNotice)
        .find((item) => item?.trang_thai === "DANG_DIEN_RA"),
    [notifications],
  );

  const fetchData = async () => {
    setLoading(true);
    try {
      const [profileRes, noticeRes] = await Promise.all([
        ThongTinCaNhan(),
        P2API.listManagerNotifications(),
      ]);
      setProfile(profileRes.data?.data || null);
      setNotifications(noticeRes.data?.data || []);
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
        {activePeriod && (
          <Alert
            showIcon
            icon={<BellOutlined />}
            type="success"
            message={`${activePeriod.ten_ky || activePeriod.id} · ${activePeriod.trang_thai}`}
            description={`Kỳ đánh giá từ ${formatDate(activePeriod.ngay_bat_dau)} đến ${formatDate(activePeriod.ngay_ket_thuc)}. Khi qua ngày kết thúc, BE sẽ khóa kỳ và không cho lưu/nộp phiếu mới.`}
            action={
              <Link to="/dashboard/manager/p2-evaluations">
                <Button type="primary" size="small">Vào đánh giá</Button>
              </Link>
            }
          />
        )}

        <Card loading={loading} style={{ borderRadius: 20, background: colors.card, border: `1px solid ${colors.border}` }}>
          <Row justify="space-between" align="middle" gutter={[16, 16]}>
            <Col>
              <Space size={14}>
                <Avatar size={64} icon={<UserOutlined />} style={{ background: "#0f766e" }}>
                  {personal.ho_ten?.charAt(0)}
                </Avatar>
                <Space direction="vertical" size={2}>
                  <Title level={3} style={{ margin: 0, color: colors.text }}>{personal.ho_ten || "Trưởng phòng"}</Title>
                  <Text style={{ color: colors.sub }}>
                    {personal.chuc_vu?.ten_chuc_vu || "Trưởng phòng"} · {personal.phong_ban?.ten_pb || "Chưa có phòng ban"}
                  </Text>
                </Space>
              </Space>
            </Col>
            <Col>
              <Button icon={<ReloadOutlined />} onClick={fetchData}>Tải lại</Button>
            </Col>
          </Row>
        </Card>

        <Row gutter={[16, 16]}>
          <Col xs={24} md={6}>
            <Card style={{ borderRadius: 18, background: colors.card, border: `1px solid ${colors.border}` }}>
              <Statistic title="Nhân viên trong phòng" value={employees.length} prefix={<TeamOutlined />} />
            </Card>
          </Col>
          <Col xs={24} md={6}>
            <Card style={{ borderRadius: 18, background: colors.card, border: `1px solid ${colors.border}` }}>
              <Statistic title="Lương P1 của bạn" value={formatMoney(personal.luong_p1)} suffix="VND" />
            </Card>
          </Col>
          <Col xs={24} md={6}>
            <Link to="/dashboard/manager/p2-evaluations">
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

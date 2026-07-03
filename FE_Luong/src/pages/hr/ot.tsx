import { ClockCircleOutlined, ReloadOutlined, SearchOutlined, SyncOutlined } from "@ant-design/icons";
import { Button, Card, Col, Empty, Input, Row, Select, Space, Statistic, Table, Tag, Typography, message } from "antd";
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import { useTheme } from "../../context/giaodiencontext";
import { AttendanceAPI } from "../../services/api.chamcong";

const { Title, Text } = Typography;

const statusColor: Record<string, string> = {
  PENDING: "gold",
  APPROVED: "green",
  REJECTED: "red",
};

const fmtDate = (value?: string) => value ? dayjs(value).format("DD/MM/YYYY") : "--";
const periodLabel = (period?: any) => period ? `tháng ${period.thang}/${period.nam}` : "tháng --/----";

export default function HROTPage() {
  const { isDark } = useTheme();
  const [periods, setPeriods] = useState<any[]>([]);
  const [items, setItems] = useState<any[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState<string>();
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  const colors = {
    bg: isDark ? "#020617" : "#f6f8fb",
    card: isDark ? "#0f172a" : "#ffffff",
    text: isDark ? "#f8fafc" : "#0f172a",
    sub: isDark ? "#94a3b8" : "#64748b",
    border: isDark ? "rgba(148,163,184,0.18)" : "#e2e8f0",
  };

  const currentPeriod = periods.find((item) => item.id_ky_cong === selectedPeriod);

  const filteredItems = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) =>
      [item.id_don_ot, item.cccd_nv, item.nhan_vien?.ho_ten, item.ly_do, item.trang_thai]
        .some((value) => String(value || "").toLowerCase().includes(q)),
    );
  }, [items, keyword]);

  const stats = useMemo(() => ({
    total: items.length,
    pending: items.filter((item) => item.trang_thai === "PENDING").length,
    approved: items.filter((item) => item.trang_thai === "APPROVED").length,
    hours: items
      .filter((item) => item.trang_thai === "APPROVED")
      .reduce((sum, item) => sum + Number(item.so_gio_thuc_te || 0), 0),
  }), [items]);

  const loadPeriods = async () => {
    try {
      const res = await AttendanceAPI.listKyCong();
      const data = res.data?.data || [];
      setPeriods(data);
      setSelectedPeriod((current) => current || data.find((item: any) => item.trang_thai === "OPEN")?.id_ky_cong || data[0]?.id_ky_cong);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tải được kỳ công");
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await AttendanceAPI.getHrDonOt();
      setItems(res.data?.data || []);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tải được đơn OT");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadPeriods();
  }, []);

  useEffect(() => {
    void fetchData();
  }, [selectedPeriod]);

  const recalcPeriod = async () => {
    if (!selectedPeriod) return;
    setSaving(true);
    try {
      await AttendanceAPI.processKyCong(selectedPeriod);
      messageApi.success(`Đã đối chiếu OT và tính lại công ${periodLabel(currentPeriod)}`);
      await fetchData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tính lại được kỳ công");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: colors.bg, padding: 24 }}>
      {contextHolder}
      <Space direction="vertical" size={16} style={{ width: "100%" }}>
        <Card style={{ borderRadius: 8, background: colors.card, borderColor: colors.border }}>
          <Row justify="space-between" align="middle" gutter={[16, 16]}>
            <Col>
              <Space size={16}>
                <div style={{ width: 52, height: 52, borderRadius: 8, display: "grid", placeItems: "center", background: "#2563eb", color: "#fff", fontSize: 22 }}>
                  <ClockCircleOutlined />
                </div>
                <Space direction="vertical" size={2}>
                  <Title level={3} style={{ margin: 0, color: colors.text }}>Quản lý đơn OT</Title>
                  <Text style={{ color: colors.sub }}>Đơn hiển thị ngay khi nhân viên gửi. Chọn kỳ chỉ để đối chiếu log và tính giờ OT thực tế.</Text>
                </Space>
              </Space>
            </Col>
            <Col>
              <Space wrap>
                <Select
                  style={{ width: 230 }}
                  value={selectedPeriod}
                  placeholder="Chọn tháng"
                  onChange={setSelectedPeriod}
                  options={periods.map((item) => ({ value: item.id_ky_cong, label: `Tháng ${item.thang}/${item.nam} - ${item.trang_thai}` }))}
                />
                <Input prefix={<SearchOutlined />} placeholder="Tìm nhân viên/đơn OT" value={keyword} onChange={(event) => setKeyword(event.target.value)} />
                <Button icon={<ReloadOutlined />} onClick={fetchData}>Tải lại</Button>
                <Button type="primary" icon={<SyncOutlined />} loading={saving} disabled={!currentPeriod || currentPeriod.trang_thai === "CLOSED"} onClick={recalcPeriod}>Tính lại công</Button>
              </Space>
            </Col>
          </Row>
        </Card>

        <Row gutter={[16, 16]}>
          <Col xs={24} md={6}><Card style={{ borderRadius: 8 }}><Statistic title="Tổng đơn" value={stats.total} /></Card></Col>
          <Col xs={24} md={6}><Card style={{ borderRadius: 8 }}><Statistic title="Chờ duyệt" value={stats.pending} valueStyle={{ color: "#d97706" }} /></Card></Col>
          <Col xs={24} md={6}><Card style={{ borderRadius: 8 }}><Statistic title="Đã duyệt" value={stats.approved} valueStyle={{ color: "#16a34a" }} /></Card></Col>
          <Col xs={24} md={6}><Card style={{ borderRadius: 8 }}><Statistic title="Giờ OT thực tế" value={stats.hours.toFixed(1)} suffix="h" valueStyle={{ color: "#7c3aed" }} /></Card></Col>
        </Row>

        <Card style={{ borderRadius: 8, background: colors.card, borderColor: colors.border }}>
          <Table
            rowKey="id_don_ot"
            loading={loading}
            dataSource={filteredItems}
            scroll={{ x: 1050 }}
            locale={{ emptyText: <Empty description="Chưa có đơn OT" /> }}
            columns={[
              { title: "Mã đơn", dataIndex: "id_don_ot", fixed: "left", width: 130 },
              { title: "Nhân viên", width: 220, render: (_: any, r: any) => <Space direction="vertical" size={0}><Text strong>{r.nhan_vien?.ho_ten || r.cccd_nv}</Text><Text type="secondary">{r.cccd_nv}</Text></Space> },
              { title: "Ngày OT", dataIndex: "ngay", width: 120, render: fmtDate },
              { title: "Bắt đầu", dataIndex: "gio_bat_dau", width: 100 },
              { title: "Kết thúc", dataIndex: "gio_ket_thuc", width: 100 },
              { title: "Giờ đăng ký", dataIndex: "so_gio_dang_ky", align: "center", width: 120, render: (v) => `${v || 0}h` },
              { title: "Giờ thực tế", dataIndex: "so_gio_thuc_te", align: "center", width: 110, render: (v) => `${v || 0}h` },
              { title: "Kỳ công", dataIndex: "id_ky_cong", width: 110, render: (v) => v || <Tag>Chưa mở kỳ</Tag> },
              { title: "Lý do", dataIndex: "ly_do", ellipsis: true },
              { title: "Trạng thái", dataIndex: "trang_thai", width: 120, render: (v) => <Tag color={statusColor[v]}>{v}</Tag> },
              { title: "Phản hồi", dataIndex: "phan_hoi", ellipsis: true },
              { title: "Ngày duyệt", dataIndex: "ngay_duyet", width: 160, render: (v) => v ? dayjs(v).format("DD/MM/YYYY HH:mm") : "--" },
            ]}
          />
        </Card>
      </Space>
    </div>
  );
}

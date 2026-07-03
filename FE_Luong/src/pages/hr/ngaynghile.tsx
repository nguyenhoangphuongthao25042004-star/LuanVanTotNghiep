import { CalendarOutlined, ReloadOutlined } from "@ant-design/icons";
import { Button, Card, Col, Form, InputNumber, Row, Space, Statistic, Table, Tag, Typography, message } from "antd";
import { useEffect, useState } from "react";
import { useTheme } from "../../context/giaodiencontext";
import { getNgayNghiLeReport } from "../../services/api.baocaonhansu";

const { Title, Text } = Typography;

export default function HRNgayNghiLePage() {
  const { isDark } = useTheme();
  const [form] = Form.useForm();
  const [items, setItems] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  const colors = {
    bg: isDark ? "#020617" : "#f6f8fb",
    card: isDark ? "#0f172a" : "#ffffff",
    text: isDark ? "#f8fafc" : "#0f172a",
    sub: isDark ? "#94a3b8" : "#64748b",
    border: isDark ? "rgba(148,163,184,0.18)" : "#e2e8f0",
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await getNgayNghiLeReport(form.getFieldsValue());
      setItems(res.data?.data?.items || []);
      setSummary(res.data?.data?.summary || {});
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tải được ngày nghỉ lễ");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    form.setFieldsValue({ nam: new Date().getFullYear() });
    void fetchData();
  }, []);

  return (
    <div style={{ minHeight: "100vh", background: colors.bg, padding: 24 }}>
      {contextHolder}
      <Card style={{ borderRadius: 24, background: colors.card, borderColor: colors.border, marginBottom: 20 }}>
        <Row justify="space-between" align="middle" gutter={[16, 16]}>
          <Col>
            <Space size={16}>
              <div style={{ width: 58, height: 58, borderRadius: 18, display: "grid", placeItems: "center", background: "linear-gradient(135deg,#f59e0b,#ef4444)", color: "#fff", fontSize: 24 }}>
                <CalendarOutlined />
              </div>
              <Space direction="vertical" size={2}>
                <Title level={3} style={{ margin: 0, color: colors.text }}>Ngày nghỉ lễ</Title>
                <Text style={{ color: colors.sub }}>Lịch nghỉ lễ theo năm và số ngày nghỉ hưởng lương.</Text>
              </Space>
            </Space>
          </Col>
          <Col>
            <Form form={form} layout="inline">
              <Form.Item name="nam"><InputNumber min={1900} addonBefore="Năm" /></Form.Item>
              <Button icon={<ReloadOutlined />} onClick={fetchData} style={{ borderRadius: 14 }}>Tải dữ liệu</Button>
            </Form>
          </Col>
        </Row>
      </Card>

      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        <Col xs={24} md={8}><Card style={{ borderRadius: 22, background: colors.card, borderColor: colors.border }}><Statistic title="Tổng ngày lễ" value={summary.tong_ngay_le || 0} /></Card></Col>
        <Col xs={24} md={8}><Card style={{ borderRadius: 22, background: colors.card, borderColor: colors.border }}><Statistic title="Tổng số ngày nghỉ" value={summary.tong_so_ngay_nghi || 0} /></Card></Col>
        <Col xs={24} md={8}><Card style={{ borderRadius: 22, background: colors.card, borderColor: colors.border }}><Statistic title="Đang hoạt động" value={summary.dang_hoat_dong || 0} /></Card></Col>
      </Row>

      <Card style={{ borderRadius: 24, background: colors.card, borderColor: colors.border }}>
        <Table rowKey="id_ngay_nghi" loading={loading} dataSource={items} columns={[
          { title: "Ngày nghỉ", dataIndex: "ten_ngay_nghi" },
          { title: "Ngày", dataIndex: "ngay" },
          { title: "Bắt đầu", dataIndex: "ngay_bat_dau" },
          { title: "Kết thúc", dataIndex: "ngay_ket_thuc" },
          { title: "Số ngày", dataIndex: "so_ngay" },
          { title: "Hưởng lương", dataIndex: "huong_luong", render: (v) => <Tag color={v ? "green" : "default"}>{v ? "Có" : "Không"}</Tag> },
          { title: "Trạng thái", dataIndex: "trang_thai", render: (v) => <Tag color={v === "HOAT_DONG" ? "green" : "default"}>{v}</Tag> },
        ]} />
      </Card>
    </div>
  );
}

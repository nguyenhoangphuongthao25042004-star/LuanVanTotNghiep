import { ExclamationCircleOutlined, ReloadOutlined } from "@ant-design/icons";
import { Button, Card, Col, Form, InputNumber, Row, Space, Statistic, Table, Tag, Typography, message } from "antd";
import { useEffect, useState } from "react";
import { useTheme } from "../../context/giaodiencontext";
import { getThuongPhatReport } from "../../services/api.baocaonhansu";

const { Title, Text } = Typography;

const formatMoney = (value: number) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

export default function HRPhatPage() {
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
      const res = await getThuongPhatReport({ ...form.getFieldsValue(), loai: "PHAT" });
      setItems(res.data?.data?.items || []);
      setSummary(res.data?.data?.summary || {});
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tải được dữ liệu phạt");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const now = new Date();
    form.setFieldsValue({ thang: now.getMonth() + 1, nam: now.getFullYear() });
    void fetchData();
  }, []);

  return (
    <div style={{ minHeight: "100vh", background: colors.bg, padding: 24 }}>
      {contextHolder}
      <Card style={{ borderRadius: 24, background: colors.card, borderColor: colors.border, marginBottom: 20 }}>
        <Row justify="space-between" align="middle" gutter={[16, 16]}>
          <Col>
            <Space size={16}>
              <div style={{ width: 58, height: 58, borderRadius: 18, display: "grid", placeItems: "center", background: "linear-gradient(135deg,#ef4444,#f97316)", color: "#fff", fontSize: 24 }}>
                <ExclamationCircleOutlined />
              </div>
              <Space direction="vertical" size={2}>
                <Title level={3} style={{ margin: 0, color: colors.text }}>Phạt nhân viên</Title>
                <Text style={{ color: colors.sub }}>Danh sách quyết định phạt theo tháng.</Text>
              </Space>
            </Space>
          </Col>
          <Col>
            <Form form={form} layout="inline">
              <Form.Item name="thang"><InputNumber min={1} max={12} addonBefore="Tháng" /></Form.Item>
              <Form.Item name="nam"><InputNumber min={1900} addonBefore="Năm" /></Form.Item>
              <Button icon={<ReloadOutlined />} onClick={fetchData} style={{ borderRadius: 14 }}>Tải dữ liệu</Button>
            </Form>
          </Col>
        </Row>
      </Card>

      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        <Col xs={24} md={8}><Card style={{ borderRadius: 22, background: colors.card, borderColor: colors.border }}><Statistic title="Quyết định" value={summary.tong_quyet_dinh || 0} /></Card></Col>
        <Col xs={24} md={8}><Card style={{ borderRadius: 22, background: colors.card, borderColor: colors.border }}><Statistic title="Nhân viên" value={summary.so_nhan_vien || 0} /></Card></Col>
        <Col xs={24} md={8}><Card style={{ borderRadius: 22, background: colors.card, borderColor: colors.border }}><Statistic title="Tổng phạt" value={summary.tong_phat || 0} formatter={(v) => formatMoney(Number(v))} /></Card></Col>
      </Row>

      <Card style={{ borderRadius: 24, background: colors.card, borderColor: colors.border }}>
        <Table rowKey="id_qd_tp" loading={loading} dataSource={items} scroll={{ x: 1000 }} columns={[
          { title: "Số quyết định", dataIndex: "so_quyet_dinh" },
          { title: "Nhân viên", render: (_, record) => record.nhan_vien?.ho_ten || "-" },
          { title: "Mức phạt", render: (_, record) => record.muc_thuong_phat?.ten_muc || "-" },
          { title: "Giá trị", dataIndex: "gia_tri_ap_dung", render: formatMoney },
          { title: "Hình thức", dataIndex: "hinh_thuc_ap_dung" },
          { title: "Hiệu lực", dataIndex: "ngay_hieu_luc" },
          { title: "Trạng thái", dataIndex: "trang_thai", render: (v) => <Tag color={v === "AP_DUNG" || v === "HIEU_LUC" ? "green" : "default"}>{v}</Tag> },
        ]} />
      </Card>
    </div>
  );
}

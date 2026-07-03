import { CalculatorOutlined, ReloadOutlined } from "@ant-design/icons";
import { Button, Card, Col, Form, InputNumber, Row, Space, Statistic, Table, Tabs, Tag, Typography, message } from "antd";
import { useEffect, useState } from "react";
import { useTheme } from "../../context/giaodiencontext";
import { getKhauTruReport } from "../../services/api.baocaonhansu";

const { Title, Text } = Typography;

const formatMoney = (value: number) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

export default function HRKhauTruPage() {
  const { isDark } = useTheme();
  const current = new Date();
  const [form] = Form.useForm();
  const [data, setData] = useState<any>({});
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
    const values = form.getFieldsValue();
    setLoading(true);
    try {
      const res = await getKhauTruReport(values);
      setData(res.data?.data || {});
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tải được dữ liệu khấu trừ");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    form.setFieldsValue({ thang: current.getMonth() + 1, nam: current.getFullYear() });
    void fetchData();
  }, []);

  return (
    <div style={{ minHeight: "100vh", background: colors.bg, padding: 24 }}>
      {contextHolder}
      <Card style={{ borderRadius: 24, borderColor: colors.border, background: colors.card, marginBottom: 20 }}>
        <Row justify="space-between" align="middle" gutter={[16, 16]}>
          <Col>
            <Space size={16}>
              <div style={{ width: 58, height: 58, borderRadius: 18, display: "grid", placeItems: "center", background: "linear-gradient(135deg,#0ea5e9,#2563eb)", color: "#fff", fontSize: 24 }}>
                <CalculatorOutlined />
              </div>
              <Space direction="vertical" size={2}>
                <Title level={3} style={{ margin: 0, color: colors.text }}>Khấu trừ lương</Title>
                <Text style={{ color: colors.sub }}>Tổng hợp bảo hiểm, khấu trừ khác và thuế TNCN theo kỳ.</Text>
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
        <Col xs={24} md={6}><Card style={{ borderRadius: 22, background: colors.card, borderColor: colors.border }}><Statistic title="Bảo hiểm NLĐ" value={data.summary?.tong_tien_bao_hiem_nhan_vien || 0} formatter={(v) => formatMoney(Number(v))} /></Card></Col>
        <Col xs={24} md={6}><Card style={{ borderRadius: 22, background: colors.card, borderColor: colors.border }}><Statistic title="Bảo hiểm công ty" value={data.summary?.tong_tien_bao_hiem_cong_ty || 0} formatter={(v) => formatMoney(Number(v))} /></Card></Col>
        <Col xs={24} md={6}><Card style={{ borderRadius: 22, background: colors.card, borderColor: colors.border }}><Statistic title="Khấu trừ khác" value={data.summary?.tong_tien_khau_tru_khac || 0} formatter={(v) => formatMoney(Number(v))} /></Card></Col>
        <Col xs={24} md={6}><Card style={{ borderRadius: 22, background: colors.card, borderColor: colors.border }}><Statistic title="Thuế TNCN" value={data.summary?.tong_thue_tncn || 0} formatter={(v) => formatMoney(Number(v))} /></Card></Col>
      </Row>

      <Card style={{ borderRadius: 24, background: colors.card, borderColor: colors.border }}>
        <Tabs
          items={[
            {
              key: "bao-hiem",
              label: "Bảo hiểm",
              children: (
                <Table rowKey="id_bao_hiem" loading={loading} dataSource={data.bao_hiem || []} columns={[
                  { title: "Bảo hiểm", dataIndex: "ten_bao_hiem" },
                  { title: "Loại", dataIndex: "loai_khau_tru" },
                  { title: "NLĐ", dataIndex: "phan_tram_nld", render: (v) => `${v}%` },
                  { title: "Công ty", dataIndex: "phan_tram_cong_ty", render: (v) => `${v}%` },
                  { title: "Số NV", dataIndex: "so_nhan_vien_dong" },
                  { title: "Tổng NLĐ", dataIndex: "tong_nhan_vien_dong", render: formatMoney },
                  { title: "Tổng công ty", dataIndex: "tong_cong_ty_dong", render: formatMoney },
                  { title: "Trạng thái", dataIndex: "trang_thai", render: (v) => <Tag color={v === "AP_DUNG" ? "green" : "default"}>{v}</Tag> },
                ]} />
              ),
            },
            {
              key: "khau-tru-khac",
              label: "Khấu trừ khác",
              children: (
                <Table rowKey="id_khau_tru" loading={loading} dataSource={data.khau_tru_khac || []} columns={[
                  { title: "Khoản khấu trừ", dataIndex: "ten_khau_tru" },
                  { title: "Loại", dataIndex: "loai_khau_tru" },
                  { title: "Kiểu tính", dataIndex: "kieu_tinh" },
                  { title: "Giá trị", dataIndex: "gia_tri", render: formatMoney },
                  { title: "Số NV", dataIndex: "so_nhan_vien_bi_khau_tru" },
                  { title: "Tổng tiền", dataIndex: "tong_tien_khau_tru", render: formatMoney },
                ]} />
              ),
            },
            {
              key: "thue",
              label: "Thuế TNCN",
              children: (
                <Row gutter={[16, 16]}>
                  {[
                    ["Có dữ liệu thuế", data.thue_tncn?.so_nhan_vien_co_du_lieu_thue],
                    ["Phải đóng thuế", data.thue_tncn?.so_nhan_vien_phai_dong_thue],
                    ["Không phải đóng", data.thue_tncn?.so_nhan_vien_khong_phai_dong_thue],
                    ["Tổng người phụ thuộc", data.thue_tncn?.tong_than_nhan],
                    ["Thu nhập chịu thuế", formatMoney(data.thue_tncn?.tong_thu_nhap_chiu_thue)],
                    ["Tổng giảm trừ", formatMoney(data.thue_tncn?.tong_giam_tru)],
                  ].map(([label, value]) => (
                    <Col xs={24} md={8} key={String(label)}>
                      <Card style={{ borderRadius: 18, borderColor: colors.border }}>
                        <Statistic title={label} value={value as any} />
                      </Card>
                    </Col>
                  ))}
                </Row>
              ),
            },
          ]}
        />
      </Card>
    </div>
  );
}

import { MinusCircleOutlined, ReloadOutlined, SafetyCertificateOutlined, BankOutlined, FileProtectOutlined, PercentageOutlined } from "@ant-design/icons";
import { Button, Card, Col, Form, InputNumber, Row, Table, Tabs, Tag, message } from "antd";
import { useEffect, useState } from "react";
import { useTheme } from "../../context/giaodiencontext";
import { getKhauTruReport } from "../../services/api.baocaonhansu";
import PageHeader from "../../components/common/PageHeader";
import StatTile from "../../components/common/StatTile";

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
      <div style={{ marginBottom: 20 }}>
        <PageHeader
          isDark={isDark}
          icon={<MinusCircleOutlined />}
          title="Khấu trừ lương"
          subtitle="Tổng hợp bảo hiểm, khấu trừ khác và thuế TNCN theo kỳ."
          extra={
            <Form form={form} layout="inline">
              <Form.Item name="thang"><InputNumber min={1} max={12} addonBefore="Tháng" /></Form.Item>
              <Form.Item name="nam"><InputNumber min={1900} addonBefore="Năm" /></Form.Item>
              <Button icon={<ReloadOutlined />} onClick={fetchData} style={{ borderRadius: 14 }}>Tải dữ liệu</Button>
            </Form>
          }
        />
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        <Col xs={24} md={6}><StatTile isDark={isDark} color="#2563eb" icon={<SafetyCertificateOutlined />} title="Bảo hiểm NLĐ" value={data.summary?.tong_tien_bao_hiem_nhan_vien || 0} formatter={(v) => formatMoney(Number(v))} /></Col>
        <Col xs={24} md={6}><StatTile isDark={isDark} color="#0d9488" icon={<BankOutlined />} title="Bảo hiểm công ty" value={data.summary?.tong_tien_bao_hiem_cong_ty || 0} formatter={(v) => formatMoney(Number(v))} /></Col>
        <Col xs={24} md={6}><StatTile isDark={isDark} color="#d97706" icon={<MinusCircleOutlined />} title="Khấu trừ khác" value={data.summary?.tong_tien_khau_tru_khac || 0} formatter={(v) => formatMoney(Number(v))} /></Col>
        <Col xs={24} md={6}><StatTile isDark={isDark} color="#7c3aed" icon={<FileProtectOutlined />} title="Thuế TNCN" value={data.summary?.tong_thue_tncn || 0} formatter={(v) => formatMoney(Number(v))} /></Col>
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
                    { label: "Có dữ liệu thuế", value: data.thue_tncn?.so_nhan_vien_co_du_lieu_thue || 0, color: "#2563eb", icon: <FileProtectOutlined /> },
                    { label: "Phải đóng thuế", value: data.thue_tncn?.so_nhan_vien_phai_dong_thue || 0, color: "#dc2626", icon: <PercentageOutlined /> },
                    { label: "Không phải đóng", value: data.thue_tncn?.so_nhan_vien_khong_phai_dong_thue || 0, color: "#16a34a", icon: <SafetyCertificateOutlined /> },
                    { label: "Tổng người phụ thuộc", value: data.thue_tncn?.tong_than_nhan || 0, color: "#7c3aed", icon: <BankOutlined /> },
                    { label: "Thu nhập chịu thuế", value: formatMoney(data.thue_tncn?.tong_thu_nhap_chiu_thue), color: "#0d9488", icon: <FileProtectOutlined /> },
                    { label: "Tổng giảm trừ", value: formatMoney(data.thue_tncn?.tong_giam_tru), color: "#d97706", icon: <MinusCircleOutlined /> },
                  ].map((item) => (
                    <Col xs={24} md={8} key={item.label}>
                      <StatTile isDark={isDark} color={item.color} icon={item.icon} title={item.label} value={item.value} />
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

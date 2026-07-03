import { GiftOutlined, ReloadOutlined, SearchOutlined } from "@ant-design/icons";
import { Button, Card, Col, Input, Row, Space, Statistic, Table, Tag, Typography, message } from "antd";
import { useEffect, useMemo, useState } from "react";
import { useTheme } from "../../context/giaodiencontext";
import { getPhuCapReport } from "../../services/api.baocaonhansu";

const { Title, Text } = Typography;

const formatMoney = (value: number) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

export default function HRPhuCapPage() {
  const { isDark } = useTheme();
  const [items, setItems] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [timkiem, setSearch] = useState("");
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
      const res = await getPhuCapReport();
      setItems(res.data?.data?.items || []);
      setSummary(res.data?.data?.summary || {});
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tải được dữ liệu phụ cấp");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, []);

  const filteredItems = useMemo(() => {
    const keyword = timkiem.trim().toLowerCase();
    if (!keyword) return items;
    return items.filter((item) =>
      [item.ten_pc, item.loai_phu_cap?.ten_loai, item.doi_tuong_ap_dung?.ten]
        .join(" ")
        .toLowerCase()
        .includes(keyword),
    );
  }, [items, timkiem]);

  return (
    <div style={{ minHeight: "100vh", background: colors.bg, padding: 24 }}>
      {contextHolder}
      <Card style={{ borderRadius: 24, borderColor: colors.border, background: colors.card, marginBottom: 20 }}>
        <Row justify="space-between" align="middle" gutter={[16, 16]}>
          <Col>
            <Space size={16}>
              <div style={{ width: 58, height: 58, borderRadius: 18, display: "grid", placeItems: "center", background: "linear-gradient(135deg,#2563eb,#4f46e5)", color: "#fff", fontSize: 24 }}>
                <GiftOutlined />
              </div>
              <Space direction="vertical" size={2}>
                <Title level={3} style={{ margin: 0, color: colors.text }}>Phụ cấp / trợ cấp nhân sự</Title>
                <Text style={{ color: colors.sub }}>Theo dõi phụ cấp đang cấu hình và số nhân viên được hưởng.</Text>
              </Space>
            </Space>
          </Col>
          <Col>
            <Button icon={<ReloadOutlined />} onClick={fetchData} style={{ height: 42, borderRadius: 16, fontWeight: 600 }}>
              Tải lại
            </Button>
          </Col>
        </Row>
      </Card>

      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        <Col xs={24} md={8}><Card style={{ borderRadius: 22, background: colors.card, borderColor: colors.border }}><Statistic title="Tổng phụ cấp" value={summary.tong_phu_cap || 0} /></Card></Col>
        <Col xs={24} md={8}><Card style={{ borderRadius: 22, background: colors.card, borderColor: colors.border }}><Statistic title="Đang áp dụng" value={summary.tong_phu_cap_ap_dung || 0} /></Card></Col>
        <Col xs={24} md={8}><Card style={{ borderRadius: 22, background: colors.card, borderColor: colors.border }}><Statistic title="Tổng nhân viên" value={summary.tong_nhan_vien || 0} /></Card></Col>
      </Row>

      <Card style={{ borderRadius: 24, background: colors.card, borderColor: colors.border }}>
        <Space style={{ justifyContent: "space-between", width: "100%", marginBottom: 16 }} wrap>
          <Input allowClear prefix={<SearchOutlined />} placeholder="Tìm phụ cấp, loại phụ cấp, đối tượng" value={timkiem} onChange={(event) => setSearch(event.target.value)} style={{ width: 360, height: 42, borderRadius: 14 }} />
          <Text style={{ color: colors.sub }}>{filteredItems.length} dòng</Text>
        </Space>
        <Table
          rowKey="id_pc"
          loading={loading}
          dataSource={filteredItems}
          scroll={{ x: 1000 }}
          columns={[
            { title: "Phụ cấp", dataIndex: "ten_pc" },
            { title: "Loại", render: (_, record) => record.loai_phu_cap?.ten_loai || "-" },
            { title: "Phạm vi", dataIndex: "pham_vi_ap_dung" },
            { title: "Đối tượng", render: (_, record) => record.doi_tuong_ap_dung?.ten || "Toàn công ty" },
            { title: "Giá trị", dataIndex: "gia_tri", render: formatMoney },
            { title: "Nhân viên hưởng", dataIndex: "so_nhan_vien_huong" },
            { title: "Trạng thái", dataIndex: "trang_thai", render: (value) => <Tag color={value === "AP_DUNG" ? "green" : "default"}>{value === "AP_DUNG" ? "Áp dụng" : "Ngưng"}</Tag> },
          ]}
        />
      </Card>
    </div>
  );
}

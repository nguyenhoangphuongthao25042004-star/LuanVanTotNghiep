import { CheckCircleOutlined, GiftOutlined, ReloadOutlined, SearchOutlined, TeamOutlined } from "@ant-design/icons";
import { Button, Card, Col, Input, Row, Space, Table, Tag, Typography, message } from "antd";
import { useEffect, useMemo, useState } from "react";
import { useTheme } from "../../context/giaodiencontext";
import { getPhuCapReport } from "../../services/api.baocaonhansu";
import PageHeader from "../../components/common/PageHeader";
import StatTile from "../../components/common/StatTile";

const { Text } = Typography;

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
      <div style={{ marginBottom: 20 }}>
        <PageHeader
          isDark={isDark}
          icon={<GiftOutlined />}
          title="Phụ cấp / trợ cấp nhân sự"
          subtitle="Theo dõi phụ cấp đang cấu hình và số nhân viên được hưởng."
          extra={
            <Button icon={<ReloadOutlined />} onClick={fetchData} style={{ height: 42, borderRadius: 16, fontWeight: 600 }}>
              Tải lại
            </Button>
          }
        />
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        <Col xs={24} md={8}><StatTile isDark={isDark} color="#2563eb" icon={<GiftOutlined />} title="Tổng phụ cấp" value={summary.tong_phu_cap || 0} /></Col>
        <Col xs={24} md={8}><StatTile isDark={isDark} color="#16a34a" icon={<CheckCircleOutlined />} title="Đang áp dụng" value={summary.tong_phu_cap_ap_dung || 0} /></Col>
        <Col xs={24} md={8}><StatTile isDark={isDark} color="#7c3aed" icon={<TeamOutlined />} title="Tổng nhân viên" value={summary.tong_nhan_vien || 0} /></Col>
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

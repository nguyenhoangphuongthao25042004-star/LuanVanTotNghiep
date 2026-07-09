import { CalendarOutlined, FileTextOutlined, ReloadOutlined, ScheduleOutlined } from "@ant-design/icons";
import { Button, Card, Col, Form, InputNumber, Row, Table, Tag, message } from "antd";
import { useEffect, useState } from "react";
import { useTheme } from "../../context/giaodiencontext";
import { getNgayNghiLeReport } from "../../services/api.baocaonhansu";
import PageHeader from "../../components/common/PageHeader";
import StatTile from "../../components/common/StatTile";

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
      <div style={{ marginBottom: 20 }}>
        <PageHeader
          isDark={isDark}
          icon={<CalendarOutlined />}
          title="Ngày nghỉ lễ"
          subtitle="Lịch nghỉ lễ theo năm và số ngày nghỉ hưởng lương."
          extra={
            <Form form={form} layout="inline">
              <Form.Item name="nam"><InputNumber min={1900} addonBefore="Năm" /></Form.Item>
              <Button icon={<ReloadOutlined />} onClick={fetchData} style={{ borderRadius: 14 }}>Tải dữ liệu</Button>
            </Form>
          }
        />
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        <Col xs={24} md={8}><StatTile isDark={isDark} color="#2563eb" icon={<CalendarOutlined />} title="Tổng ngày lễ" value={summary.tong_ngay_le || 0} /></Col>
        <Col xs={24} md={8}><StatTile isDark={isDark} color="#0d9488" icon={<ScheduleOutlined />} title="Tổng số ngày nghỉ" value={summary.tong_so_ngay_nghi || 0} /></Col>
        <Col xs={24} md={8}><StatTile isDark={isDark} color="#16a34a" icon={<FileTextOutlined />} title="Đang hoạt động" value={summary.dang_hoat_dong || 0} /></Col>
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

import {
  Button,
  Card,
  Col,
  DatePicker,
  Empty,
  Form,
  Input,
  Popconfirm,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import { CalendarOutlined, DeleteOutlined, PlusOutlined, ReloadOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import { useTheme } from "../../context/giaodiencontext";
import { P2API } from "../../services/api.p2";
import FormModalLayout from "../../components/common/bocucmodalbieumau";

const { Title, Text } = Typography;

const statusColor: Record<string, string> = {
  SAP_DIEN_RA: "blue",
  DANG_DIEN_RA: "green",
  HOAN_THANH: "default",
  DA_XOA: "red",
};

const statusText: Record<string, string> = {
  SAP_DIEN_RA: "Sắp diễn ra",
  DANG_DIEN_RA: "Đang diễn ra",
  HOAN_THANH: "Hoàn thành",
  DA_XOA: "Đã xóa",
};

const formatDate = (value?: string) => (value ? dayjs(value).format("DD/MM/YYYY") : "--");

export default function HRP2EvaluationPeriodsPage() {
  const { isDark } = useTheme();
  const [periodForm] = Form.useForm();
  const [periods, setPeriods] = useState<any[]>([]);
  const [filters, setFilters] = useState<any>({});
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
    text: isDark ? "#f8fafc" : "#0f172a",
    sub: isDark ? "#94a3b8" : "#64748b",
  };

  const stats = useMemo(
    () => ({
      total: periods.length,
      active: periods.filter((item) => item.trang_thai === "DANG_DIEN_RA").length,
      upcoming: periods.filter((item) => item.trang_thai === "SAP_DIEN_RA").length,
      closed: periods.filter((item) => item.trang_thai === "HOAN_THANH").length,
    }),
    [periods],
  );

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await P2API.listEvaluationPeriods(filters.trang_thai ? filters : undefined);
      setPeriods(res.data?.data || []);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tải được kỳ đánh giá P2");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, [filters.trang_thai]);

  const openCreate = () => {
    periodForm.resetFields();
    periodForm.setFieldsValue({
      id: `P2_${dayjs().format("YYYYMMDD")}`,
      ten_ky: `Kỳ đánh giá P2 ${dayjs().format("MM/YYYY")}`,
      ngay_bat_dau: dayjs(),
      ngay_ket_thuc: dayjs().add(7, "day"),
    });
    setOpen(true);
  };

  const submitPeriod = async (values: any) => {
    setSaving(true);
    try {
      await P2API.createEvaluationPeriod({
        ...values,
        ngay_bat_dau: values.ngay_bat_dau.format("YYYY-MM-DD"),
        ngay_ket_thuc: values.ngay_ket_thuc.format("YYYY-MM-DD"),
      });
      messageApi.success("Đã tạo kỳ đánh giá P2");
      setOpen(false);
      await fetchData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tạo được kỳ đánh giá");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (record: any) => {
    try {
      await P2API.deleteEvaluationPeriod(record.id);
      messageApi.success("Đã xóa kỳ đánh giá");
      await fetchData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Chỉ xóa được kỳ chưa bắt đầu");
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      {contextHolder}
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Row justify="space-between" align="middle" gutter={[16, 16]}>
            <Col>
              <Space size={14}>
                <div style={{ width: 54, height: 54, borderRadius: 14, display: "grid", placeItems: "center", background: "#0f766e", color: "#fff", fontSize: 22 }}>
                  <CalendarOutlined />
                </div>
                <Space direction="vertical" size={2}>
                  <Title level={3} style={{ margin: 0, color: colors.text }}>Kỳ đánh giá P2</Title>
                  <Text style={{ color: colors.sub }}>HR tạo kỳ, xem ngày bắt đầu/kết thúc và trạng thái khóa kỳ theo BE.</Text>
                </Space>
              </Space>
            </Col>
            <Col>
              <Space wrap>
                <Button icon={<ReloadOutlined />} onClick={fetchData}>Tải lại</Button>
                <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>Thêm kỳ</Button>
              </Space>
            </Col>
          </Row>
        </Card>

        <Row gutter={[16, 16]}>
          <Col xs={24} md={6}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="Tổng kỳ" value={stats.total} /></Card></Col>
          <Col xs={24} md={6}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="Đang diễn ra" value={stats.active} /></Card></Col>
          <Col xs={24} md={6}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="Sắp diễn ra" value={stats.upcoming} /></Card></Col>
          <Col xs={24} md={6}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="Hoàn thành" value={stats.closed} /></Card></Col>
        </Row>

        <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Space direction="vertical" size={14} style={{ width: "100%" }}>
            <Row gutter={[12, 12]}>
              <Col xs={24} md={8}>
                <Text style={{ color: colors.sub }}>Trạng thái kỳ</Text>
                <Select
                  allowClear
                  placeholder="Tất cả trạng thái"
                  style={{ width: "100%" }}
                  value={filters.trang_thai}
                  onChange={(value) => setFilters({ trang_thai: value })}
                  options={[
                    { value: "SAP_DIEN_RA", label: "Sắp diễn ra" },
                    { value: "DANG_DIEN_RA", label: "Đang diễn ra" },
                    { value: "HOAN_THANH", label: "Hoàn thành" },
                  ]}
                />
              </Col>
            </Row>
            <Table
              rowKey="id"
              loading={loading}
              dataSource={periods}
              locale={{ emptyText: <Empty description="Chưa có kỳ đánh giá P2" /> }}
              columns={[
                { title: "Mã kỳ", dataIndex: "id" },
                { title: "Tên kỳ", dataIndex: "ten_ky" },
                { title: "Ngày bắt đầu", dataIndex: "ngay_bat_dau", render: formatDate },
                { title: "Ngày kết thúc", dataIndex: "ngay_ket_thuc", render: formatDate },
                { title: "Trạng thái", dataIndex: "trang_thai", render: (v) => <Tag color={statusColor[v]}>{statusText[v] || v}</Tag> },
                { title: "Mô tả", dataIndex: "mo_ta", ellipsis: true },
                {
                  title: "Thao tác",
                  render: (_, record) =>
                    record.trang_thai === "SAP_DIEN_RA" ? (
                      <Popconfirm title="Xóa kỳ này?" description="BE chỉ cho xóa kỳ chưa bắt đầu." onConfirm={() => remove(record)}>
                        <Button danger icon={<DeleteOutlined />}>Xóa</Button>
                      </Popconfirm>
                    ) : (
                      <Text style={{ color: colors.sub }}>Đã khóa</Text>
                    ),
                },
              ]}
            />
          </Space>
        </Card>
      </Space>

      <FormModalLayout
        open={open}
        setOpen={setOpen}
        isDark={isDark}
        title="Thêm kỳ đánh giá P2"
        subtitle="Nếu ngày bắt đầu là hôm nay, kỳ sẽ chuyển sang đang diễn ra và trưởng phòng sẽ thấy thông báo."
        width={720}
        loading={saving}
        onSubmit={() => periodForm.submit()}
        submitText="Tạo kỳ"
      >
        <Form form={periodForm} layout="vertical" onFinish={submitPeriod}>
          <Row gutter={14}>
            <Col xs={24} md={12}>
              <Form.Item name="id" label="Mã kỳ" rules={[{ required: true, message: "Nhập mã kỳ" }]}>
                <Input placeholder="VD: P2_202606" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="ten_ky" label="Tên kỳ" rules={[{ required: true, message: "Nhập tên kỳ" }]}>
                <Input placeholder="VD: Kỳ đánh giá P2 tháng 06/2026" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="ngay_bat_dau" label="Ngày bắt đầu" rules={[{ required: true, message: "Chọn ngày bắt đầu" }]}>
                <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="ngay_ket_thuc" label="Ngày kết thúc" rules={[{ required: true, message: "Chọn ngày kết thúc" }]}>
                <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="mo_ta" label="Mô tả">
                <Input.TextArea rows={3} placeholder="Ghi chú nội bộ cho kỳ đánh giá" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </FormModalLayout>
    </div>
  );
}

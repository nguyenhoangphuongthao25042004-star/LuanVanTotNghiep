import {
  Button,
  Card,
  Col,
  Descriptions,
  Empty,
  Form,
  Input,
  InputNumber,
  Row,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import { EyeOutlined, ReloadOutlined, SendOutlined } from "@ant-design/icons";
import { useEffect, useMemo, useState } from "react";
import FormModalLayout from "../../components/common/bocucmodalbieumau";
import { useTheme } from "../../context/giaodiencontext";
import { P3API } from "../../services/api.p3";

const { Title, Text } = Typography;
const money = (v?: number) => new Intl.NumberFormat("vi-VN").format(Number(v || 0));

const statusLabel: Record<string, string> = {
  PUBLICIZED: "Đã công khai",
  DEPARTMENT_LOCKED: "Đã chốt phòng ban",
  SUBMITTED: "Đã gửi BGĐ",
  LOCKED: "Đã khóa",
};

const statusColor: Record<string, string> = {
  PUBLICIZED: "blue",
  DEPARTMENT_LOCKED: "purple",
  SUBMITTED: "gold",
  LOCKED: "green",
};
const visibleStatuses = ["PUBLICIZED", "DEPARTMENT_LOCKED", "SUBMITTED", "LOCKED"];

export default function EmployeeP3KpiPage() {
  const { isDark } = useTheme();
  const [form] = Form.useForm();
  const [items, setItems] = useState<any[]>([]);
  const [detail, setDetail] = useState<any>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [filters, setFilters] = useState<any>({ nam: new Date().getFullYear(), thang: new Date().getMonth() + 1 });
  const [loading, setLoading] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
    text: isDark ? "#f8fafc" : "#0f172a",
    sub: isDark ? "#94a3b8" : "#64748b",
  };

  const current = useMemo(() => items[0], [items]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await P3API.listGanKpi(filters);
      setItems((res.data?.data || []).filter((item: any) => visibleStatuses.includes(item.trang_thai)));
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tải được KPI P3 của bạn");
    } finally {
      setLoading(false);
    }
  };

  const submitFeedback = async (values: any) => {
    if (!detail?.id) return;
    setLoading(true);
    try {
      await P3API.feedbackGanKpi(detail.id, values);
      messageApi.success("Đã gửi phản hồi KPI");
      setFeedbackOpen(false);
      form.resetFields();
      await openDetail(detail);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không gửi được phản hồi KPI");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, [filters.nam, filters.thang]);

  const openDetail = async (record: any) => {
    setLoading(true);
    try {
      const res = await P3API.getGanKpiDetail(record.id);
      setDetail(res.data?.data || record);
      setDetailOpen(true);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tải được chi tiết KPI P3");
    } finally {
      setLoading(false);
    }
  };

  const openFeedback = async (record: any) => {
    if (record.trang_thai !== "PUBLICIZED") {
      messageApi.info("Chỉ phản hồi KPI khi trưởng phòng vừa công khai kết quả");
      return;
    }
    await openDetail(record);
    setFeedbackOpen(true);
  };

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      {contextHolder}
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Row justify="space-between" align="middle" gutter={[16, 16]}>
            <Col>
              <Title level={3} style={{ margin: 0, color: colors.text }}>KPI P3 của tôi</Title>
              <Text style={{ color: colors.sub }}>KPI chỉ hiển thị khi trưởng phòng đã công khai kết quả hoặc các bước sau đó đã chốt/gửi/khóa.</Text>
            </Col>
            <Col>
              <Space wrap>
                <InputNumber min={2000} max={2200} value={filters.nam} onChange={(v) => setFilters((p: any) => ({ ...p, nam: v }))} />
                <InputNumber min={1} max={12} value={filters.thang} onChange={(v) => setFilters((p: any) => ({ ...p, thang: v }))} />
                <Button icon={<ReloadOutlined />} onClick={fetchData}>Tải lại</Button>
              </Space>
            </Col>
          </Row>
        </Card>

        <Row gutter={[16, 16]}>
          <Col xs={24} md={6}><Card style={{ borderRadius: 18, background: colors.card }}><Text>Tháng</Text><Title level={4}>{filters.thang}/{filters.nam}</Title></Card></Col>
          <Col xs={24} md={6}><Card style={{ borderRadius: 18, background: colors.card }}><Text>Trạng thái</Text><Title level={4}>{statusLabel[current?.trang_thai] || "Chưa hiển thị"}</Title></Card></Col>
          <Col xs={24} md={6}><Card style={{ borderRadius: 18, background: colors.card }}><Text>Điểm KPI</Text><Title level={4}>{current?.tong_diem ?? "--"}</Title></Card></Col>
          <Col xs={24} md={6}><Card style={{ borderRadius: 18, background: colors.card }}><Text>P3 thực nhận</Text><Title level={4}>{money(current?.luong_p3_thuc_nhan)} VND</Title></Card></Col>
        </Row>

        <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
          {items.some((item) => item.trang_thai === "PUBLICIZED") ? (
            <Alert
              showIcon
              type="warning"
              message="KPI đang trong thời gian công khai chờ phản hồi"
              description="Bạn có thể xem kết quả KPI của mình và gửi phản hồi trực tiếp cho trưởng phòng trước khi phòng ban chốt KPI."
              style={{ marginBottom: 16 }}
            />
          ) : null}
          <Table
            rowKey="id"
            loading={loading}
            dataSource={items}
            locale={{ emptyText: <Empty description="Chưa có KPI P3 được công khai trong tháng này" /> }}
            scroll={{ x: 900 }}
            columns={[
              { title: "Nhân viên", dataIndex: "ten_nhan_vien" },
              { title: "Phòng ban", dataIndex: "ten_phong_ban" },
              { title: "Chức vụ", dataIndex: "nhan_vien_chuc_vu" },
              { title: "Điểm", dataIndex: "tong_diem", render: (v) => v ?? "--" },
              { title: "P3 thực nhận", dataIndex: "luong_p3_thuc_nhan", render: (v) => `${money(v)} VND` },
              { title: "Trạng thái", dataIndex: "trang_thai", render: (v) => <Tag color={statusColor[v]}>{statusLabel[v] || v}</Tag> },
              {
                title: "Thao tác",
                fixed: "right",
                width: 190,
                render: (_, record) => (
                  <Space>
                    <Button icon={<EyeOutlined />} onClick={() => openDetail(record)}>Xem</Button>
                    <Button type="primary" icon={<SendOutlined />} disabled={record.trang_thai !== "PUBLICIZED"} onClick={() => openFeedback(record)}>
                      Phản hồi
                    </Button>
                  </Space>
                ),
              },
            ]}
          />
        </Card>
      </Space>

      <FormModalLayout
        open={detailOpen}
        setOpen={setDetailOpen}
        isDark={isDark}
        title="Chi tiết KPI P3 của tôi"
        width={900}
        onSubmit={() => detail?.trang_thai === "PUBLICIZED" ? setFeedbackOpen(true) : setDetailOpen(false)}
        submitText={detail?.trang_thai === "PUBLICIZED" ? "Phản hồi" : "Đóng"}
      >
        <Descriptions bordered size="small" column={2} style={{ marginBottom: 16 }}>
          <Descriptions.Item label="Nhân viên">{detail?.ten_nhan_vien}</Descriptions.Item>
          <Descriptions.Item label="Tháng">{filters.thang}/{filters.nam}</Descriptions.Item>
          <Descriptions.Item label="Điểm KPI">{detail?.tong_diem ?? "--"}</Descriptions.Item>
          <Descriptions.Item label="P3 thực nhận">{money(detail?.luong_p3_thuc_nhan)} VND</Descriptions.Item>
        </Descriptions>
        {detail?.trang_thai === "PUBLICIZED" ? (
          <Alert
            showIcon
            type="warning"
            message="KPI đang chờ phản hồi"
            description="Nếu không đồng ý với mức độ hoàn thành, điểm KPI hoặc hệ số KPI, hãy bấm Phản hồi để gửi kiến nghị cho trưởng phòng."
            style={{ marginBottom: 16 }}
          />
        ) : null}
        <Table
          rowKey="id"
          pagination={false}
          dataSource={detail?.chi_tiet || []}
          columns={[
            { title: "KPI", dataIndex: "ten_kpi_snapshot" },
            { title: "Trọng số", dataIndex: "trong_so_snapshot", render: (v) => `${v || 0}%` },
            { title: "Target", dataIndex: "diem_target" },
            { title: "Điểm đạt", dataIndex: "diem_dat", render: (v) => v ?? "--" },
            { title: "Ghi chú", dataIndex: "ghi_chu", render: (v) => v || "--" },
          ]}
        />
        {Array.isArray(detail?.phan_hoi) || Array.isArray(detail?.feedbacks) ? (
          <Card title="Phản hồi KPI của tôi" style={{ marginTop: 16, borderRadius: 8 }}>
            <Table
              rowKey={(row: any) => row.id_phan_hoi || row.id}
              size="small"
              pagination={false}
              dataSource={detail?.phan_hoi || detail?.feedbacks || []}
              locale={{ emptyText: <Empty description="Chưa có phản hồi KPI" /> }}
              columns={[
                { title: "Nội dung", dataIndex: "noi_dung", ellipsis: true },
                { title: "Trạng thái", dataIndex: "trang_thai", render: (value) => <Tag color={statusColor[value]}>{value}</Tag> },
                { title: "Trưởng phòng phản hồi", dataIndex: "phan_hoi_quan_ly", ellipsis: true, render: (value) => value || "--" },
              ]}
            />
          </Card>
        ) : null}
      </FormModalLayout>

      <FormModalLayout open={feedbackOpen} setOpen={setFeedbackOpen} isDark={isDark} title="Phản hồi KPI P3" width={640} loading={loading} onSubmit={() => form.submit()} submitText="Gửi phản hồi">
        <Form form={form} layout="vertical" onFinish={submitFeedback}>
          <Form.Item name="noi_dung" label="Nội dung phản hồi" rules={[{ required: true, message: "Nhập nội dung phản hồi" }]}>
            <Input.TextArea rows={5} placeholder="Ghi rõ tiêu chí hoặc điểm KPI cần trưởng phòng kiểm tra lại..." />
          </Form.Item>
        </Form>
      </FormModalLayout>
    </div>
  );
}

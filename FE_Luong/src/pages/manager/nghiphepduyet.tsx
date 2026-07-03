import {
  Button,
  Card,
  Col,
  Empty,
  Form,
  Input,
  Modal,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  FieldTimeOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../context/xacthuccontext";
import { useTheme } from "../../context/giaodiencontext";
import { LeaveAPI } from "../../services/api.nghiphep";

const { Title, Text } = Typography;

const statusMap: Record<string, { text: string; color: string }> = {
  CHO_DUYET: { text: "Chờ duyệt", color: "gold" },
  DA_DUYET: { text: "Đã duyệt", color: "green" },
  TU_CHOI: { text: "Từ chối", color: "red" },
  HUY: { text: "Đã hủy", color: "default" },
};

const formatDate = (value?: string) =>
  value ? new Date(value).toLocaleDateString("vi-VN") : "--";

export default function ManagerLeaveApprovalPage() {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const [form] = Form.useForm();
  const [items, setItems] = useState<any[]>([]);
  const [status, setStatus] = useState<string>("CHO_DUYET");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selected, setSelected] = useState<any>(null);
  const [action, setAction] = useState<"approve" | "reject">("approve");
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
      pending: items.filter((item) => item.trang_thai === "CHO_DUYET").length,
      approved: items.filter((item) => item.trang_thai === "DA_DUYET").length,
      rejected: items.filter((item) => item.trang_thai === "TU_CHOI").length,
    }),
    [items],
  );

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await LeaveAPI.listLeaveRequests(
        status ? { trang_thai: status as any } : undefined,
      );
      setItems(res.data?.data || []);
    } catch (error: any) {
      messageApi.error(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Không tải được danh sách đơn nghỉ phép. BE hiện cần mở quyền GET /don-nghi-phep cho trưởng phòng.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, [status]);

  const openDecision = (record: any, nextAction: "approve" | "reject") => {
    setSelected(record);
    setAction(nextAction);
    form.resetFields();
    form.setFieldsValue({ nguoi_duyet: user?.cccd });
  };

  const submitDecision = async (values: any) => {
    if (!selected) return;
    setSaving(true);
    try {
      const payload = {
        nguoi_duyet: values.nguoi_duyet || user?.cccd,
        ghi_chu_duyet: values.ghi_chu_duyet,
      };
      if (action === "approve") {
        await LeaveAPI.approveLeaveRequest(selected.id_don_nghi, payload);
        messageApi.success("Đã duyệt đơn nghỉ phép");
      } else {
        await LeaveAPI.rejectLeaveRequest(selected.id_don_nghi, payload);
        messageApi.success("Đã từ chối đơn nghỉ phép");
      }
      setSelected(null);
      await fetchData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không cập nhật được đơn");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      {contextHolder}
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <Card style={{ borderRadius: 22, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Row justify="space-between" align="middle" gutter={[16, 16]}>
            <Col>
              <Space size={14}>
                <div style={{ width: 54, height: 54, borderRadius: 16, display: "grid", placeItems: "center", background: "#0f766e", color: "#fff", fontSize: 22 }}>
                  <FieldTimeOutlined />
                </div>
                <Space direction="vertical" size={2}>
                  <Title level={3} style={{ margin: 0, color: colors.text }}>Duyệt nghỉ phép</Title>
                  <Text style={{ color: colors.sub }}>Xem đơn chờ duyệt, duyệt hoặc từ chối kèm ghi chú cho nhân viên.</Text>
                </Space>
              </Space>
            </Col>
            <Col>
              <Space wrap>
                <Select
                  value={status}
                  onChange={setStatus}
                  style={{ width: 180 }}
                  options={[
                    { value: "CHO_DUYET", label: "Chờ duyệt" },
                    { value: "DA_DUYET", label: "Đã duyệt" },
                    { value: "TU_CHOI", label: "Từ chối" },
                    { value: "", label: "Tất cả" },
                  ]}
                />
                <Button icon={<ReloadOutlined />} onClick={fetchData} style={{ borderRadius: 12 }}>Tải lại</Button>
              </Space>
            </Col>
          </Row>
        </Card>

        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="Chờ duyệt" value={stats.pending} /></Card></Col>
          <Col xs={24} md={8}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="Đã duyệt" value={stats.approved} /></Card></Col>
          <Col xs={24} md={8}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="Từ chối" value={stats.rejected} /></Card></Col>
        </Row>

        <Card style={{ borderRadius: 22, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Table
            rowKey="id_don_nghi"
            loading={loading}
            dataSource={items}
            locale={{ emptyText: <Empty description="Không có đơn nghỉ phép" /> }}
            scroll={{ x: 1100 }}
            columns={[
              { title: "Mã đơn", dataIndex: "id_don_nghi" },
              { title: "Nhân viên", render: (_, r) => r.nhan_vien?.ho_ten || "--" },
              { title: "CCCD", render: (_, r) => r.nhan_vien?.cccd || "--" },
              { title: "Loại nghỉ", render: (_, r) => r.loai_nghi_phep?.ten_loai || "--" },
              { title: "Từ ngày", dataIndex: "tu_ngay", render: formatDate },
              { title: "Đến ngày", dataIndex: "den_ngay", render: formatDate },
              { title: "Số ngày", dataIndex: "so_ngay_yeu_cau" },
              { title: "Lý do", dataIndex: "ly_do", ellipsis: true },
              {
                title: "Trạng thái",
                dataIndex: "trang_thai",
                render: (value: string) => <Tag color={statusMap[value]?.color}>{statusMap[value]?.text || value}</Tag>,
              },
              {
                title: "Thao tác",
                fixed: "right",
                render: (_, record) =>
                  record.trang_thai === "CHO_DUYET" ? (
                    <Space>
                      <Button type="primary" icon={<CheckCircleOutlined />} onClick={() => openDecision(record, "approve")} style={{ borderRadius: 10 }}>Duyệt</Button>
                      <Button danger icon={<CloseCircleOutlined />} onClick={() => openDecision(record, "reject")} style={{ borderRadius: 10 }}>Từ chối</Button>
                    </Space>
                  ) : null,
              },
            ]}
          />
        </Card>
      </Space>

      <Modal
        open={Boolean(selected)}
        title={action === "approve" ? "Duyệt đơn nghỉ phép" : "Từ chối đơn nghỉ phép"}
        onCancel={() => setSelected(null)}
        onOk={() => form.submit()}
        okText={action === "approve" ? "Duyệt" : "Từ chối"}
        okButtonProps={{ danger: action === "reject" }}
        confirmLoading={saving}
        centered
      >
        <Form form={form} layout="vertical" onFinish={submitDecision}>
          <Form.Item name="nguoi_duyet" label="CCCD người duyệt">
            <Input placeholder="Tự lấy từ token nếu bỏ trống" />
          </Form.Item>
          <Form.Item name="ghi_chu_duyet" label="Ghi chú">
            <Input.TextArea rows={4} placeholder="Nhập ghi chú duyệt/từ chối" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

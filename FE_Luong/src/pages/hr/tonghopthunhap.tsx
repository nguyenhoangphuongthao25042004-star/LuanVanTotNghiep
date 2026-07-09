import {
  CheckCircleOutlined,
  FileTextOutlined,
  GiftOutlined,
  LockOutlined,
  PlusOutlined,
  ReloadOutlined,
  SendOutlined,
  StopOutlined,
  TrophyOutlined,
} from "@ant-design/icons";
import { Alert, Button, Card, Col, Empty, Form, Input, InputNumber, Modal, Row, Select, Space, Table, Tag, Typography, message } from "antd";
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import FormModalLayout from "../../components/common/bocucmodalbieumau";
import { useTheme } from "../../context/giaodiencontext";
import { IncomeSummaryAPI } from "../../services/api.tonghopthunhap";
import StatTile from "../../components/common/StatTile";

const { Title, Text } = Typography;

const statusColor: Record<string, string> = {
  DRAFT: "default",
  PUBLICIZED: "gold",
  LOCKED: "purple",
  OPEN: "gold",
  RESOLVED: "green",
  REJECTED: "red",
};
const money = (value?: number) => new Intl.NumberFormat("vi-VN").format(Number(value || 0));
const listOf = (value: any) => (Array.isArray(value) ? value : []);

export default function HRIncomeSummaryPage() {
  const { isDark } = useTheme();
  const [createForm] = Form.useForm();
  const [feedbackForm] = Form.useForm();
  const [items, setItems] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState<string>();
  const [detail, setDetail] = useState<any>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [feedbackTarget, setFeedbackTarget] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#111827" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
    text: isDark ? "#f8fafc" : "#0f172a",
    sub: isDark ? "#94a3b8" : "#64748b",
    soft: isDark ? "#1f2937" : "#f8fafc",
  };

  const current = detail || items.find((item) => item.id_tong_hop === selectedId || item.id === selectedId);
  const details = listOf(detail?.chi_tiet || detail?.details || detail?.dong_chi_tiet);
  const feedbacks = listOf(detail?.phan_hoi || detail?.feedbacks);
  const openFeedbacks = feedbacks.filter((item: any) => item.trang_thai === "OPEN");
  const canLock = current?.trang_thai === "PUBLICIZED" && openFeedbacks.length === 0;

  const stats = useMemo(() => ({
    total: details.length,
    allowance: details.filter((item: any) => item.nhom_du_lieu === "PHU_CAP").reduce((sum: number, item: any) => sum + Number(item.so_tien || 0), 0),
    bonus: details.filter((item: any) => item.nhom_du_lieu === "THUONG").reduce((sum: number, item: any) => sum + Number(item.so_tien || 0), 0),
    penalty: details.filter((item: any) => item.nhom_du_lieu === "PHAT").reduce((sum: number, item: any) => sum + Number(item.so_tien || 0), 0),
  }), [details]);

  const loadList = async () => {
    setLoading(true);
    try {
      const res = await IncomeSummaryAPI.list();
      const data = res.data?.data || [];
      setItems(data);
      const first = selectedId ? data.find((item: any) => [item.id_tong_hop, item.id].includes(selectedId)) : data[0];
      if (!selectedId && first) setSelectedId(first.id_tong_hop || first.id);
      if (!first) setDetail(null);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tải được tổng hợp thu nhập");
    } finally {
      setLoading(false);
    }
  };

  const loadDetail = async (id?: string) => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await IncomeSummaryAPI.detail(id);
      const data = res.data?.data;
      setDetail(data);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tải được chi tiết tổng hợp");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadList();
  }, []);

  useEffect(() => {
    void loadDetail(selectedId);
  }, [selectedId]);

  const createSummary = async (values: any) => {
    setSaving(true);
    try {
      const res = await IncomeSummaryAPI.create({
        ...values,
        thang: Number(values.thang),
        nam: Number(values.nam),
      });
      messageApi.success("Đã tổng hợp thu nhập từ dữ liệu tháng");
      setCreateOpen(false);
      createForm.resetFields();
      setSelectedId(res.data?.data?.id_tong_hop || res.data?.data?.id);
      await loadList();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tổng hợp được dữ liệu tháng");
    } finally {
      setSaving(false);
    }
  };

  const runAction = (type: "publicize" | "lock") => {
    if (!selectedId) return;
    const title = type === "publicize" ? "Công khai tổng hợp thu nhập?" : "Khóa tổng hợp thu nhập?";
    Modal.confirm({
      title,
      content: type === "publicize"
        ? "Sau khi công khai, HR chỉ xử lý phản hồi, không sửa chi tiết tự do."
        : "Sau khi khóa, bảng này là đầu vào chính thức để sinh lương.",
      okText: type === "publicize" ? "Công khai" : "Khóa",
      cancelText: "Hủy",
      onOk: async () => {
        setSaving(true);
        try {
          if (type === "publicize") await IncomeSummaryAPI.publicize(selectedId);
          if (type === "lock") await IncomeSummaryAPI.lock(selectedId);
          messageApi.success(type === "publicize" ? "Đã công khai tổng hợp" : "Đã khóa tổng hợp");
          await loadList();
          await loadDetail(selectedId);
        } catch (error: any) {
          messageApi.error(error.response?.data?.message || "Không cập nhật được trạng thái");
        } finally {
          setSaving(false);
        }
      },
    });
  };

  const resolveFeedback = async (values: any) => {
    if (!feedbackTarget?.id_phan_hoi && !feedbackTarget?.id) return;
    setSaving(true);
    try {
      await IncomeSummaryAPI.resolveFeedback(feedbackTarget.id_phan_hoi || feedbackTarget.id, values);
      messageApi.success("Đã xử lý phản hồi");
      setFeedbackTarget(null);
      feedbackForm.resetFields();
      await loadDetail(selectedId);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không xử lý được phản hồi");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      {contextHolder}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={6}>
          <Card style={{ borderRadius: 18, borderColor: colors.border, background: colors.card }}>
            <Row justify="space-between" align="middle" style={{ marginBottom: 12 }}>
              <Text strong style={{ color: colors.text }}>Tổng hợp thu nhập</Text>
              <Button type="primary" icon={<PlusOutlined />} onClick={() => {
                createForm.setFieldsValue({ thang: dayjs().month() + 1, nam: dayjs().year(), id_tong_hop: `THTN${dayjs().format("YYYYMM")}` });
                setCreateOpen(true);
              }} />
            </Row>
            <Space direction="vertical" size={8} style={{ width: "100%" }}>
              {items.map((item) => {
                const id = item.id_tong_hop || item.id;
                const active = id === selectedId;
                return (
                  <button key={id} type="button" onClick={() => setSelectedId(id)} style={{ width: "100%", textAlign: "left", padding: "12px 14px", borderRadius: 8, border: `1px solid ${active ? "#2563eb" : colors.border}`, background: active ? (isDark ? "#1e3a8a" : "#eff6ff") : colors.soft, cursor: "pointer" }}>
                    <Text strong style={{ display: "block", color: colors.text }}>{item.ten_tong_hop || id}</Text>
                    <Space wrap>
                      <Tag color={statusColor[item.trang_thai]}>{item.trang_thai}</Tag>
                      <Text style={{ color: colors.sub, fontSize: 12 }}>{item.thang}/{item.nam}</Text>
                    </Space>
                  </button>
                );
              })}
              {items.length === 0 && <Empty description="Chưa có tổng hợp thu nhập" />}
            </Space>
          </Card>
        </Col>

        <Col xs={24} lg={18}>
          <Space direction="vertical" size={16} style={{ width: "100%" }}>
            <Card style={{ borderRadius: 18, borderColor: colors.border, background: colors.card }}>
              <Row justify="space-between" align="middle" gutter={[16, 16]}>
                <Col>
                  <Space wrap>
                    <Title level={3} style={{ margin: 0, color: colors.text }}>{current?.ten_tong_hop || current?.id_tong_hop || "Tổng hợp thu nhập"}</Title>
                    {current && <Tag color={statusColor[current.trang_thai]}>{current.trang_thai}</Tag>}
                  </Space>
                  <Text style={{ color: colors.sub }}>HR tổng hợp theo tháng từ dữ liệu đã có trong DB; không nhập tay từng khoản ở màn này.</Text>
                </Col>
                <Col>
                  <Space wrap>
                    <Button icon={<ReloadOutlined />} onClick={() => selectedId ? loadDetail(selectedId) : loadList()}>Tải lại</Button>
                    <Button icon={<SendOutlined />} disabled={current?.trang_thai !== "DRAFT"} loading={saving} onClick={() => runAction("publicize")}>Công khai</Button>
                    <Button type="primary" danger icon={<LockOutlined />} disabled={!canLock} loading={saving} onClick={() => runAction("lock")}>Khóa</Button>
                  </Space>
                </Col>
              </Row>
            </Card>

            {current?.trang_thai === "PUBLICIZED" && openFeedbacks.length > 0 && (
              <Alert showIcon type="warning" message={`Còn ${openFeedbacks.length} phản hồi OPEN`} description="Phải xử lý hết phản hồi trước khi khóa tổng hợp thu nhập." />
            )}

            <Row gutter={[16, 16]}>
              <Col xs={12} lg={6}><StatTile isDark={isDark} color="#2563eb" icon={<FileTextOutlined />} title="Dòng" value={stats.total} /></Col>
              <Col xs={12} lg={6}><StatTile isDark={isDark} color="#0d9488" icon={<GiftOutlined />} title="Phụ cấp" value={stats.allowance} formatter={(v) => money(Number(v))} /></Col>
              <Col xs={12} lg={6}><StatTile isDark={isDark} color="#16a34a" icon={<TrophyOutlined />} title="Thưởng" value={stats.bonus} formatter={(v) => money(Number(v))} /></Col>
              <Col xs={12} lg={6}><StatTile isDark={isDark} color="#dc2626" icon={<StopOutlined />} title="Phạt" value={stats.penalty} formatter={(v) => money(Number(v))} /></Col>
            </Row>

            <Card title="Chi tiết khoản thu nhập đã tổng hợp từ DB" style={{ borderRadius: 18, borderColor: colors.border, background: colors.card }}>
              <Alert showIcon type="info" message="Dữ liệu chi tiết là kết quả tổng hợp tháng từ DB" description="Nếu số liệu sai, xử lý ở nguồn phát sinh hoặc phản hồi, sau đó tạo/tổng hợp lại kỳ DRAFT." style={{ marginBottom: 12 }} />
              <Table
                rowKey={(row: any, index?: number) => row.id_chi_tiet || row.id || index}
                loading={loading}
                dataSource={details}
                scroll={{ x: 1100 }}
                locale={{ emptyText: <Empty description="Chưa có dòng tổng hợp" /> }}
                columns={[
                  { title: "CCCD NV", dataIndex: "cccd_nv", width: 150 },
                  { title: "Nhân viên", dataIndex: "ten_nhan_vien", width: 190, render: (value, row: any) => value || row.cccd_nv || "--" },
                  { title: "Nhóm", dataIndex: "nhom_du_lieu", width: 130, render: (value) => <Tag color={value === "PHAT" ? "red" : value === "THUONG" ? "green" : "blue"}>{value}</Tag> },
                  { title: "Tên khoản", dataIndex: "ten_khoan", width: 220 },
                  { title: "Số tiền", dataIndex: "so_tien", align: "right", width: 150, render: money },
                  { title: "Thuế", dataIndex: "co_tinh_thue", align: "center", width: 100, render: (value) => <Tag color={value ? "orange" : "green"}>{value ? "Có" : "Không"}</Tag> },
                  { title: "BHXH", dataIndex: "co_tinh_bhxh", align: "center", width: 100, render: (value) => <Tag color={value ? "blue" : "default"}>{value ? "Có" : "Không"}</Tag> },
                  { title: "Ghi chú", dataIndex: "ghi_chu", ellipsis: true, render: (value) => value || "--" },
                ]}
              />
            </Card>

            <Card title="Phản hồi nhân viên" style={{ borderRadius: 18, borderColor: colors.border, background: colors.card }}>
              <Table
                rowKey={(row: any) => row.id_phan_hoi || row.id}
                dataSource={feedbacks}
                locale={{ emptyText: <Empty description="Chưa có phản hồi" /> }}
                columns={[
                  { title: "Nhân viên", render: (_: any, row: any) => row.ten_nhan_vien || row.cccd_nv || "--" },
                  { title: "Nội dung", dataIndex: "noi_dung", ellipsis: true },
                  { title: "Trạng thái", dataIndex: "trang_thai", render: (value) => <Tag color={statusColor[value]}>{value}</Tag> },
                  { title: "HR phản hồi", dataIndex: "phan_hoi_hr", ellipsis: true, render: (value) => value || "--" },
                  { title: "Xử lý", width: 110, render: (_: any, row: any) => <Button icon={<CheckCircleOutlined />} disabled={row.trang_thai !== "OPEN"} onClick={() => setFeedbackTarget(row)}>Xử lý</Button> },
                ]}
              />
            </Card>
          </Space>
        </Col>
      </Row>

      <FormModalLayout open={createOpen} setOpen={setCreateOpen} isDark={isDark} title="Tổng hợp thu nhập theo tháng" width={640} loading={saving} onSubmit={() => createForm.submit()} submitText="Tổng hợp từ DB">
        <Form form={createForm} layout="vertical" onFinish={createSummary}>
          <Row gutter={12}>
            <Col xs={24} md={12}><Form.Item name="id_tong_hop" label="Mã tổng hợp"><Input placeholder="THTN202606" /></Form.Item></Col>
            <Col xs={24} md={12}><Form.Item name="ten_tong_hop" label="Tên tổng hợp"><Input placeholder="Tổng hợp thu nhập tháng 6/2026" /></Form.Item></Col>
            <Col xs={12}><Form.Item name="thang" label="Tháng" rules={[{ required: true }]}><InputNumber min={1} max={12} style={{ width: "100%" }} /></Form.Item></Col>
            <Col xs={12}><Form.Item name="nam" label="Năm" rules={[{ required: true }]}><InputNumber min={2000} max={2200} style={{ width: "100%" }} /></Form.Item></Col>
            <Col span={24}>
              <Alert showIcon type="info" message="BE sẽ lấy dữ liệu trong DB của tháng/năm này để sinh chi tiết" style={{ marginBottom: 12 }} />
              <Form.Item name="ghi_chu" label="Ghi chú"><Input.TextArea rows={3} /></Form.Item>
            </Col>
          </Row>
        </Form>
      </FormModalLayout>

      <FormModalLayout open={Boolean(feedbackTarget)} setOpen={(next) => !next && setFeedbackTarget(null)} isDark={isDark} title="Xử lý phản hồi tổng hợp thu nhập" width={640} loading={saving} onSubmit={() => feedbackForm.submit()} submitText="Lưu xử lý">
        <Form form={feedbackForm} layout="vertical" onFinish={resolveFeedback} initialValues={{ trang_thai: "RESOLVED" }}>
          <Form.Item name="trang_thai" label="Kết quả" rules={[{ required: true }]}><Select options={[{ value: "RESOLVED", label: "RESOLVED" }, { value: "REJECTED", label: "REJECTED" }]} /></Form.Item>
          <Form.Item name="phan_hoi_hr" label="Phản hồi HR" rules={[{ required: true, message: "Nhập phản hồi" }]}><Input.TextArea rows={4} /></Form.Item>
        </Form>
      </FormModalLayout>
    </div>
  );
}

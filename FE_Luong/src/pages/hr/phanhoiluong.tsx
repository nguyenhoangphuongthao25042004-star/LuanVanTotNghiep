import {
  Alert,
  Button,
  Card,
  Col,
  Empty,
  Form,
  Input,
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
  EyeOutlined,
  FileTextOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import FormModalLayout from "../../components/common/bocucmodalbieumau";
import PayslipDrawer from "../../components/payroll/PayslipDrawer";
import { useTheme } from "../../context/giaodiencontext";
import { PayrollAPI } from "../../services/api.bangluong";

const { Title, Text } = Typography;

const unwrap = (response: any) => response?.data?.data ?? response?.data ?? response;
const listOf = (value: any) => {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.items)) return value.items;
  if (Array.isArray(value?.rows)) return value.rows;
  if (Array.isArray(value?.phan_hoi_luong)) return value.phan_hoi_luong;
  if (Array.isArray(value?.feedbacks)) return value.feedbacks;
  return [];
};

const statusColor: Record<string, string> = {
  OPEN: "orange",
  RESOLVED: "green",
  REJECTED: "red",
};

const feedbackId = (item: any) => item.id_phan_hoi_luong || item.id_phan_hoi || item.id;
const payslipId = (item: any) => item.id_phieu_luong || item.phieu_luong?.id_phieu_luong || item.phieu_luong?.id;
const periodLabel = (item?: any) => item ? `Tháng ${item.thang}/${item.nam}` : "Kỳ lương";

export default function HRPayrollFeedbackPage() {
  const { isDark } = useTheme();
  const [messageApi, contextHolder] = message.useMessage();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusFilter, setStatusFilter] = useState("OPEN");
  const [feedbacks, setFeedbacks] = useState<any[]>([]);
  const [periods, setPeriods] = useState<any[]>([]);
  const [payslipMap, setPayslipMap] = useState<Record<string, any>>({});
  const [periodMap, setPeriodMap] = useState<Record<string, any>>({});
  const [selectedPayslip, setSelectedPayslip] = useState<any>(null);
  const [resolveTarget, setResolveTarget] = useState<any>(null);

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#111827" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
    text: isDark ? "#f8fafc" : "#0f172a",
    sub: isDark ? "#94a3b8" : "#64748b",
  };

  const filteredFeedbacks = useMemo(
    () => feedbacks.filter((item) => statusFilter === "ALL" || item.trang_thai === statusFilter),
    [feedbacks, statusFilter],
  );
  const openCount = feedbacks.filter((item) => item.trang_thai === "OPEN").length;

  const mergePeriodData = (periodDetail: any, feedbackRows: any[]) => {
    const nextPayslips: Record<string, any> = {};
    const nextPeriods: Record<string, any> = {};
    listOf(periodDetail?.phieu_luong).forEach((item: any) => {
      const id = item.id_phieu_luong || item.id;
      if (id) {
        nextPayslips[id] = item;
        nextPeriods[id] = periodDetail;
      }
    });
    feedbackRows.forEach((item: any) => {
      const slip = item.phieu_luong || item.payslip;
      const id = payslipId(item);
      if (id && slip) {
        nextPayslips[id] = slip;
        nextPeriods[id] = slip.ky_luong || periodDetail || item.ky_luong;
      }
    });
    return { nextPayslips, nextPeriods };
  };

  const loadFromPeriods = async () => {
    const periodRes = await PayrollAPI.listPeriods();
    const periodRows = listOf(unwrap(periodRes));
    const detailRows = await Promise.all(
      periodRows
        .slice(0, 12)
        .map((period: any) => PayrollAPI.getPeriodDetail(period.id_ky_luong || period.id)),
    );
    const allFeedbacks: any[] = [];
    const allPayslips: Record<string, any> = {};
    const allPeriodMap: Record<string, any> = {};

    detailRows.forEach((response) => {
      const detail = unwrap(response);
      const feedbackRows = listOf(detail?.phan_hoi_luong || detail?.feedbacks);
      feedbackRows.forEach((item) => allFeedbacks.push({ ...item, ky_luong: detail }));
      const merged = mergePeriodData(detail, feedbackRows);
      Object.assign(allPayslips, merged.nextPayslips);
      Object.assign(allPeriodMap, merged.nextPeriods);
    });

    setPeriods(periodRows);
    setFeedbacks(allFeedbacks);
    setPayslipMap(allPayslips);
    setPeriodMap(allPeriodMap);
  };

  const loadFeedbacks = async () => {
    setLoading(true);
    try {
      const response = await PayrollAPI.listSalaryFeedbacks({ trang_thai: statusFilter === "ALL" ? undefined : statusFilter });
      const data = unwrap(response);
      const rows = listOf(data);
      setFeedbacks(rows);
      setPeriods(listOf(data?.ky_luong || data?.periods));
      const merged = mergePeriodData(data, rows);
      setPayslipMap(merged.nextPayslips);
      setPeriodMap(merged.nextPeriods);
    } catch {
      await loadFromPeriods();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadFeedbacks();
  }, []);

  const openPayslip = async (feedback: any) => {
    const id = payslipId(feedback);
    if (id && payslipMap[id]) {
      setSelectedPayslip(payslipMap[id]);
      return;
    }
    const periodId = feedback.id_ky_luong || feedback.ky_luong?.id_ky_luong || feedback.phieu_luong?.id_ky_luong;
    if (!periodId) {
      messageApi.warning("Phản hồi này chưa có dữ liệu phiếu lương đi kèm");
      return;
    }
    setLoading(true);
    try {
      const response = await PayrollAPI.getPeriodDetail(periodId);
      const detail = unwrap(response);
      const payslip = listOf(detail?.phieu_luong).find((item: any) => (item.id_phieu_luong || item.id) === id);
      if (payslip) {
        setPayslipMap((current) => ({ ...current, [id]: payslip }));
        setPeriodMap((current) => ({ ...current, [id]: detail }));
        setSelectedPayslip(payslip);
      } else {
        messageApi.warning("Không tìm thấy phiếu lương liên quan trong kỳ");
      }
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tải được phiếu lương liên quan");
    } finally {
      setLoading(false);
    }
  };

  const resolveFeedback = async (values: any) => {
    const id = feedbackId(resolveTarget);
    if (!id) return;
    setSaving(true);
    try {
      await PayrollAPI.resolveSalaryFeedback(id, values);
      messageApi.success("Đã xử lý phản hồi phiếu lương");
      setResolveTarget(null);
      form.resetFields();
      await loadFeedbacks();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không xử lý được phản hồi phiếu lương");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", padding: 24, background: colors.page }}>
      {contextHolder}
      <Space direction="vertical" size={16} style={{ width: "100%" }}>
        <Card style={{ borderRadius: 8, background: colors.card, borderColor: colors.border }}>
          <Row justify="space-between" align="middle" gutter={[16, 16]}>
            <Col>
              <Title level={4} style={{ margin: 0, color: colors.text }}>
                <FileTextOutlined style={{ marginRight: 8, color: "#1890ff" }} />
                Phản hồi phiếu lương
              </Title>
              <Text style={{ color: colors.sub }}>
                HR xử lý phản hồi OPEN trước khi gửi kỳ lương lên BGĐ duyệt.
              </Text>
            </Col>
            <Col>
              <Space wrap>
                <Select
                  value={statusFilter}
                  onChange={setStatusFilter}
                  style={{ width: 160 }}
                  options={[
                    { value: "OPEN", label: "OPEN" },
                    { value: "RESOLVED", label: "RESOLVED" },
                    { value: "REJECTED", label: "REJECTED" },
                    { value: "ALL", label: "Tất cả" },
                  ]}
                />
                <Button icon={<ReloadOutlined />} loading={loading} onClick={loadFeedbacks}>Làm mới</Button>
              </Space>
            </Col>
          </Row>
        </Card>

        {openCount > 0 ? (
          <Alert
            showIcon
            type="warning"
            message={`Còn ${openCount} phản hồi lương OPEN`}
            description="Phải điều chỉnh dữ liệu sai và xử lý hết phản hồi OPEN trước khi gửi kỳ lương lên giám đốc duyệt."
          />
        ) : (
          <Alert showIcon type="success" message="Không còn phản hồi OPEN" description="Kỳ lương có thể gửi BGĐ duyệt nếu các điều kiện còn lại đã đạt." />
        )}

        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}><Card><Statistic title="OPEN" value={openCount} prefix={<FileTextOutlined />} /></Card></Col>
          <Col xs={24} md={8}><Card><Statistic title="Đã xử lý" value={feedbacks.filter((item) => item.trang_thai === "RESOLVED").length} prefix={<CheckCircleOutlined />} /></Card></Col>
          <Col xs={24} md={8}><Card><Statistic title="Từ chối" value={feedbacks.filter((item) => item.trang_thai === "REJECTED").length} prefix={<CloseCircleOutlined />} /></Card></Col>
        </Row>

        <Card
          title="Danh sách phản hồi"
          style={{ borderRadius: 8, background: colors.card, borderColor: colors.border }}
          extra={<Link to="/dashboard/hr/salary">Mở bảng lương</Link>}
        >
          <Table
            rowKey={(row) => feedbackId(row)}
            loading={loading}
            dataSource={filteredFeedbacks}
            locale={{ emptyText: <Empty description="Không có phản hồi phiếu lương" /> }}
            scroll={{ x: 1100 }}
            columns={[
              { title: "Nhân viên", width: 180, render: (_: any, row: any) => row.ten_nhan_vien || row.phieu_luong?.ten_nhan_vien || row.cccd_nv || row.phieu_luong?.cccd_nv || "--" },
              { title: "Kỳ lương", width: 130, render: (_: any, row: any) => periodLabel(row.ky_luong || row.phieu_luong?.ky_luong || periodMap[payslipId(row)]) },
              { title: "Nội dung phản hồi", dataIndex: "noi_dung", ellipsis: true },
              { title: "Trạng thái", dataIndex: "trang_thai", width: 120, render: (value: string) => <Tag color={statusColor[value] || "default"}>{value || "--"}</Tag> },
              { title: "Hướng xử lý", dataIndex: "huong_xu_ly", width: 160, render: (value: any) => value || "--" },
              { title: "Phản hồi HR", dataIndex: "phan_hoi_hr", ellipsis: true, render: (value: any) => value || "--" },
              {
                title: "Phiếu",
                width: 90,
                render: (_: any, row: any) => <Button icon={<EyeOutlined />} onClick={() => openPayslip(row)} />,
              },
              {
                title: "Xử lý",
                fixed: "right",
                width: 120,
                render: (_: any, row: any) => (
                  <Button type="primary" disabled={row.trang_thai !== "OPEN"} onClick={() => setResolveTarget(row)}>
                    Xử lý
                  </Button>
                ),
              },
            ]}
          />
        </Card>

        <Card title="Lối tắt điều chỉnh" style={{ borderRadius: 8, background: colors.card, borderColor: colors.border }}>
          <Space wrap>
            <Button><Link to="/dashboard/hr/attendances">Sửa/chốt bảng công</Link></Button>
            <Button><Link to="/dashboard/hr/allowances">Phụ cấp / trợ cấp</Link></Button>
            <Button><Link to="/dashboard/hr/bonuses">Thưởng</Link></Button>
            <Button><Link to="/dashboard/hr/punishments">Phạt</Link></Button>
            <Button><Link to="/dashboard/hr/deductions">Khấu trừ</Link></Button>
            <Button type="primary"><Link to="/dashboard/hr/salary">Sinh lại bảng lương / điều chỉnh kỳ trước</Link></Button>
          </Space>
        </Card>
      </Space>

      <PayslipDrawer
        open={Boolean(selectedPayslip)}
        payslip={selectedPayslip}
        periodLabel={periodLabel(periodMap[selectedPayslip?.id_phieu_luong || selectedPayslip?.id] || selectedPayslip?.ky_luong)}
        isDark={isDark}
        onClose={() => setSelectedPayslip(null)}
      />

      <FormModalLayout
        open={Boolean(resolveTarget)}
        setOpen={(next) => !next && setResolveTarget(null)}
        isDark={isDark}
        title="Xử lý phản hồi phiếu lương"
        width={680}
        loading={saving}
        onSubmit={() => form.submit()}
        submitText="Lưu xử lý"
      >
        <Form form={form} layout="vertical" onFinish={resolveFeedback} initialValues={{ trang_thai: "RESOLVED" }}>
          <Form.Item name="trang_thai" label="Kết quả" rules={[{ required: true }]}>
            <Select options={[{ value: "RESOLVED", label: "RESOLVED" }, { value: "REJECTED", label: "REJECTED" }]} />
          </Form.Item>
          <Form.Item name="huong_xu_ly" label="Hướng xử lý">
            <Select
              allowClear
              options={[
                { value: "TINH_LAI_NGAY", label: "Tính lại ngay" },
                { value: "BU_TRU_KY_SAU", label: "Bù trừ kỳ sau" },
              ]}
            />
          </Form.Item>
          <Form.Item name="phan_hoi_hr" label="Phản hồi HR" rules={[{ required: true, message: "Nhập phản hồi HR" }]}>
            <Input.TextArea rows={4} />
          </Form.Item>
        </Form>
      </FormModalLayout>
    </div>
  );
}

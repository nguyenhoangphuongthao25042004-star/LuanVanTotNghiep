import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  DatePicker,
  Drawer,
  Empty,
  Form,
  Input,
  Modal,
  Row,
  Select,
  Space,
  Table,
  Tabs,
  Tag,
  Timeline,
  Typography,
  message,
} from "antd";
import {
  CalendarOutlined,
  CheckCircleOutlined,
  EditOutlined,
  EyeOutlined,
  FallOutlined,
  GiftOutlined,
  ReloadOutlined,
  RiseOutlined,
  SendOutlined,
  WalletOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { IncomeSummaryAPI } from "../../services/api.tonghopthunhap";
import { useTheme } from "../../context/giaodiencontext";
import PageHeader from "../../components/common/PageHeader";
import StatTile from "../../components/common/StatTile";

const { Text } = Typography;
const { TextArea } = Input;

const unwrap = (response: any) => response?.data?.data ?? response?.data ?? response;
const toArray = (response: any, keys: string[] = []) => {
  const data = unwrap(response);
  if (Array.isArray(data)) return data;
  for (const key of keys) if (Array.isArray(data?.[key])) return data[key];
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.rows)) return data.rows;
  return [];
};

const money = (value: any) => `${Number(value || 0).toLocaleString("vi-VN")} VNĐ`;
const statusLabel: Record<string, string> = {
  DRAFT: "Danh sách tạm",
  PUBLICIZED: "Đã gửi công khai",
  PUBLIC: "Đã gửi công khai",
  PUBLISHED: "Đã gửi công khai",
  WAITING_FEEDBACK: "Chờ phản hồi",
  LOCKED: "Đã chốt",
  CLOSED: "Đã chốt",
};

const statusColor: Record<string, string> = {
  DRAFT: "gold",
  PUBLICIZED: "blue",
  PUBLIC: "blue",
  PUBLISHED: "blue",
  WAITING_FEEDBACK: "orange",
  LOCKED: "green",
  CLOSED: "green",
};

export default function EmployeeAllowanceHistoryPage() {
  const { isDark } = useTheme();
  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
  };
  const [month, setMonth] = useState(dayjs());
  const [periods, setPeriods] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [detail, setDetail] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [form] = Form.useForm();

  const entries = detail?.chi_tiet || detail?.details || detail?.items || [];
  const entryType = (item: any) => String(item.nhom_du_lieu || item.loai || item.type || "").toUpperCase();
  const bonuses = entries.filter((item: any) => ["THUONG", "BONUS"].includes(entryType(item)));
  const penalties = entries.filter((item: any) => ["PHAT", "PENALTY"].includes(entryType(item)));
  const allowances = entries.filter((item: any) => ["PHU_CAP", "ALLOWANCE"].includes(entryType(item)));
  const status = detail?.trang_thai || detail?.status || selected?.trang_thai || selected?.status;
  const isLocked = ["LOCKED", "CLOSED"].includes(status);

  const summary = useMemo(() => {
    const plus = (rows: any[]) => rows.reduce((sum, item) => sum + Number(item.so_tien ?? item.amount ?? item.gia_tri ?? 0), 0);
    return {
      bonus: Number(detail?.tong_thuong ?? detail?.totalBonus ?? plus(bonuses)),
      penalty: Number(detail?.tong_phat ?? detail?.totalPenalty ?? plus(penalties)),
      allowance: Number(detail?.tong_phu_cap ?? detail?.totalAllowance ?? plus(allowances)),
    };
  }, [detail, bonuses, penalties, allowances]);

  const loadPeriods = async () => {
    setLoading(true);
    try {
      const response = await IncomeSummaryAPI.listMine({ thang: month.month() + 1, nam: month.year() });
      const rows = toArray(response, ["summaries", "periods", "items"]);
      setPeriods(rows);
      if (rows.length) await openDetail(rows[0], false);
      else {
        setSelected(null);
        setDetail(null);
      }
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Không tải được danh sách thu nhập khác");
      setPeriods([]);
      setDetail(null);
    } finally {
      setLoading(false);
    }
  };

  const openDetail = async (record: any, openDrawer = true) => {
    setSelected(record);
    setLoading(true);
    try {
      const id = record.id_tong_hop || record.id;
      const response = await IncomeSummaryAPI.mine(id);
      setDetail(unwrap(response));
      setDrawerOpen(openDrawer);
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Không tải được chi tiết của bạn");
      setDetail(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPeriods();
  }, [month]);

  const sendFeedback = async (values: any) => {
    const id = selected?.id_tong_hop || selected?.id || detail?.id_tong_hop || detail?.id;
    if (!id) return message.error("Không tìm thấy danh sách để phản hồi");
    setLoading(true);
    try {
      await IncomeSummaryAPI.feedback(id, values);
      message.success("Đã gửi khiếu nại/phản hồi cho HR");
      setFeedbackOpen(false);
      form.resetFields();
      await openDetail(selected, false);
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Không gửi được phản hồi");
    } finally {
      setLoading(false);
    }
  };

  const commonColumns = [
    { title: "Khoản", dataIndex: "ten_khoan", render: (value: any, record: any) => value || record.name || record.ten || "--" },
    { title: "Lý do", dataIndex: "ly_do", ellipsis: true, render: (value: any, record: any) => value || record.reason || record.ghi_chu || "--" },
    {
      title: "Số tiền",
      dataIndex: "so_tien",
      align: "right" as const,
      render: (value: any, record: any) => <Text strong>{money(value ?? record.amount ?? record.gia_tri)}</Text>,
    },
  ];

  const renderTable = (rows: any[]) => (
    <Table rowKey={(record) => record.id_chi_tiet || record.id} columns={commonColumns} dataSource={rows} pagination={false} />
  );

  return (
    <div style={{ padding: 24, background: colors.page, minHeight: "100vh" }}>
      <div style={{ marginBottom: 16 }}>
        <PageHeader
          isDark={isDark}
          icon={<GiftOutlined />}
          title="Thưởng / Phạt / Phụ cấp của tôi"
          subtitle="Nhân viên chỉ xem khoản của mình sau khi HR gửi công khai và phản hồi trực tiếp cho HR."
          extra={
            <Space>
              <DatePicker picker="month" value={month} format="MM/YYYY" onChange={(value) => value && setMonth(value)} />
              <Button icon={<ReloadOutlined />} onClick={loadPeriods} loading={loading}>Làm mới</Button>
            </Space>
          }
        />
      </div>

      <Alert
        type={isLocked ? "success" : "info"}
        showIcon
        style={{ marginBottom: 16 }}
        message={<Space>Trạng thái danh sách: <Tag color={statusColor[status] || "default"}>{statusLabel[status] || status || "--"}</Tag></Space>}
      />

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} md={6}><StatTile isDark={isDark} color="#16a34a" icon={<RiseOutlined />} title="Thưởng" value={summary.bonus} formatter={money} /></Col>
        <Col xs={24} md={6}><StatTile isDark={isDark} color="#dc2626" icon={<FallOutlined />} title="Phạt" value={summary.penalty} formatter={money} /></Col>
        <Col xs={24} md={6}><StatTile isDark={isDark} color="#2563eb" icon={<WalletOutlined />} title="Phụ cấp" value={summary.allowance} formatter={money} /></Col>
        <Col xs={24} md={6}><StatTile isDark={isDark} color="#7c3aed" icon={<CheckCircleOutlined />} title="Tổng cộng" value={summary.bonus + summary.allowance - summary.penalty} formatter={money} /></Col>
      </Row>

      <Card style={{ borderRadius: 18, border: `1px solid ${colors.border}`, background: colors.card }} title={<Space><CalendarOutlined /> Danh sách tháng</Space>}>
        <Table
          rowKey={(record) => record.id_tong_hop || record.id}
          loading={loading}
          dataSource={periods}
          columns={[
            { title: "Kỳ", render: (_: any, record: any) => `Tháng ${record.thang || month.month() + 1}/${record.nam || month.year()}` },
            { title: "Trạng thái", render: (_: any, record: any) => <Tag color={statusColor[record.trang_thai || record.status] || "default"}>{statusLabel[record.trang_thai || record.status] || record.trang_thai || record.status}</Tag> },
            { title: "Thao tác", width: 120, render: (_: any, record: any) => <Button icon={<EyeOutlined />} onClick={() => openDetail(record)}>Xem</Button> },
          ]}
          locale={{ emptyText: <Empty description="Chưa có danh sách được công khai" /> }}
        />
      </Card>

      <Drawer title="Chi tiết thưởng/phạt/phụ cấp" open={drawerOpen} onClose={() => setDrawerOpen(false)} width={860}>
        {detail ? (
          <Space direction="vertical" size={16} style={{ width: "100%" }}>
            <Tabs
              items={[
                { key: "bonus", label: <Space><RiseOutlined /> Thưởng ({bonuses.length})</Space>, children: renderTable(bonuses) },
                { key: "penalty", label: <Space><FallOutlined /> Phạt ({penalties.length})</Space>, children: renderTable(penalties) },
                { key: "allowance", label: <Space><WalletOutlined /> Phụ cấp ({allowances.length})</Space>, children: renderTable(allowances) },
              ]}
            />
            <Timeline
              items={(detail.lich_su || detail.history || []).map((item: any) => ({
                color: "blue",
                children: `${item.hanh_dong || item.action} · ${item.thoi_gian || item.date || ""}`,
              }))}
            />
            <Space style={{ width: "100%", justifyContent: "flex-end" }}>
              <Button icon={<EditOutlined />} disabled={isLocked} onClick={() => setFeedbackOpen(true)}>
                Khiếu nại / phản hồi
              </Button>
            </Space>
          </Space>
        ) : <Empty />}
      </Drawer>

      <Modal title="Gửi phản hồi cho HR" open={feedbackOpen} onCancel={() => setFeedbackOpen(false)} footer={null}>
        <Form form={form} layout="vertical" onFinish={sendFeedback}>
          <Form.Item name="loai" label="Loại khoản" rules={[{ required: true }]}>
            <Select options={[
              { value: "THUONG", label: "Thưởng" },
              { value: "PHAT", label: "Phạt" },
              { value: "PHU_CAP", label: "Phụ cấp" },
            ]} />
          </Form.Item>
          <Form.Item name="noi_dung" label="Nội dung" rules={[{ required: true }]}>
            <TextArea rows={4} maxLength={500} showCount />
          </Form.Item>
          <Space style={{ width: "100%", justifyContent: "flex-end" }}>
            <Button onClick={() => setFeedbackOpen(false)}>Hủy</Button>
            <Button type="primary" htmlType="submit" icon={<SendOutlined />} loading={loading}>Gửi phản hồi</Button>
          </Space>
        </Form>
      </Modal>
    </div>
  );
}

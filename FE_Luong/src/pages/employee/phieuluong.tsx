import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  DatePicker,
  Descriptions,
  Drawer,
  Empty,
  Form,
  Input,
  Modal,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tabs,
  Tag,
  Timeline,
  Typography,
  message,
} from "antd";
import {
  CalendarOutlined,
  ClockCircleOutlined,
  DownloadOutlined,
  EditOutlined,
  EyeOutlined,
  FileTextOutlined,
  ReloadOutlined,
  SearchOutlined,
  SendOutlined,
  WalletOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { PayrollAPI } from "../../services/api.bangluong";
import {
  payrollDetailAmount,
  payrollDetailKey,
  payrollDetailName,
  payrollDetailNote,
  payrollDetailRows,
} from "../../utils/payrollDetails";
import Employee3PPayslipBreakdown from "../../components/payroll/Employee3PPayslipBreakdown";

const { Title, Text } = Typography;
const { TextArea } = Input;

const unwrap = (response: any) => response?.data?.data ?? response?.data ?? response;
const toArray = (response: any, keys: string[] = []) => {
  const data = unwrap(response);
  if (Array.isArray(data)) return data;
  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.rows)) return data.rows;
  return [];
};

const money = (value: any) => `${Number(value || 0).toLocaleString("vi-VN")} VNĐ`;
const dateText = (value: any) => (value ? dayjs(value).format("DD/MM/YYYY") : "--");

const statusLabel: Record<string, string> = {
  DRAFT: "Nháp",
  SENT_TEMP: "Phiếu tạm",
  TEMP_SENT: "Phiếu tạm",
  GUI_PHIEU_TAM: "Phiếu tạm",
  WAITING_FEEDBACK: "Chờ phản hồi",
  WAITING_BOARD: "Chờ BGĐ duyệt",
  APPROVED: "Đã duyệt",
  PUBLISHED: "Đã phát hành",
  OFFICIAL: "Chính thức",
  LOCKED: "Đã khóa",
};

const statusColor: Record<string, string> = {
  DRAFT: "gold",
  SENT_TEMP: "blue",
  TEMP_SENT: "blue",
  GUI_PHIEU_TAM: "blue",
  WAITING_FEEDBACK: "orange",
  WAITING_BOARD: "orange",
  APPROVED: "green",
  PUBLISHED: "green",
  OFFICIAL: "green",
  LOCKED: "green",
};

const isTemporaryStatus = (status: string) =>
  ["SENT_TEMP", "TEMP_SENT", "GUI_PHIEU_TAM", "WAITING_FEEDBACK"].includes(status || "");

const leaveSummary = (item: any) => {
  const details = item?.chi_tiet_nghi ?? item?.chi_tiet_nghi_phep ?? item?.chi_tiet_ngay_nghi ?? item?.nghi_phep;
  if (Array.isArray(details) && details.length) {
    return details
      .map((detail: any) => {
        const name = detail.ten_loai_nghi || detail.loai_nghi || detail.loai || detail.ten || detail.name || "Nghỉ";
        const days = detail.so_ngay ?? detail.so_ngay_nghi ?? detail.ngay_nghi ?? detail.so_ngay_huong_luong ?? detail.days;
        return days ? `${name}: ${days} ngày` : name;
      })
      .join(", ");
  }
  if (Number(item?.so_ngay_nghi_huong_luong || item?.ngay_nghi_huong_luong || 0) > 0) {
    return `${item.so_ngay_nghi_huong_luong ?? item.ngay_nghi_huong_luong} ngày`;
  }
  if (Number(item?.so_ngay_nghi_thai_san || 0) > 0) return `Thai sản: ${item.so_ngay_nghi_thai_san} ngày`;
  return "0 ngày";
};

const normalizePayslip = (item: any) => ({
  ...item,
  id: item.id_phieu_luong || item.id,
  thang: item.thang ?? item.ky_luong?.thang,
  nam: item.nam ?? item.ky_luong?.nam,
  trang_thai: item.trang_thai_ky_luong || item.ky_luong?.trang_thai || item.trang_thai || item.status,
  trang_thai_phieu: item.trang_thai || item.status,
  p1: item.p1 ?? item.luong_p1,
  p2: item.p2 ?? item.luong_p2,
  p3: item.p3 ?? item.luong_p3,
  tong_thu_nhap: item.tong_thu_nhap ?? item.tong_luong ?? item.grossSalary,
  tong_khau_tru: item.tong_khau_tru ?? item.totalDeductions,
  luong_thuc_nhan: item.luong_thuc_nhan ?? item.luong_thuc_linh ?? item.netSalary,
});

const AmountTable = ({ rows }: { rows: any[] }) => (
  <Table
    rowKey={(record, index) => payrollDetailKey(record, index)}
    size="small"
    pagination={false}
    dataSource={payrollDetailRows(rows)}
    columns={[
      { title: "Khoản", dataIndex: "ten", render: payrollDetailName },
      { title: "Ghi chú", dataIndex: "ghi_chu", render: payrollDetailNote },
      {
        title: "Số tiền",
        dataIndex: "so_tien",
        align: "right" as const,
        render: (value: any, record: any) => <Text strong>{payrollDetailAmount(value, record)}</Text>,
      },
    ]}
  />
);

export default function EmployeeTemporaryPayslipPage() {
  const [month, setMonth] = useState(dayjs());
  const [payslips, setPayslips] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [form] = Form.useForm();

  const temporaryPayslips = useMemo(
    () => payslips.filter((item) => isTemporaryStatus(item.trang_thai)),
    [payslips]
  );

  const filteredPayslips = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return temporaryPayslips.filter((item) => {
      const matchSearch = !q || [item.id, item.thang, item.nam].some((value) => String(value || "").toLowerCase().includes(q));
      const matchStatus = statusFilter === "ALL" || item.trang_thai === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [temporaryPayslips, searchText, statusFilter]);

  const stats = useMemo(() => ({
    count: temporaryPayslips.length,
    net: temporaryPayslips.reduce((sum, item) => sum + Number(item.luong_thuc_nhan || 0), 0),
    waitingFeedback: temporaryPayslips.filter((item) => ["SENT_TEMP", "TEMP_SENT", "GUI_PHIEU_TAM", "WAITING_FEEDBACK"].includes(item.trang_thai)).length,
    draft: temporaryPayslips.filter((item) => item.trang_thai === "DRAFT").length,
  }), [temporaryPayslips]);

  const loadPayslips = async () => {
    setLoading(true);
    try {
      const response = await PayrollAPI.listMyPayslips({ thang: month.month() + 1, nam: month.year() });
      setPayslips(toArray(response, ["phieu_luong", "payslips", "items"]).map(normalizePayslip));
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Không tải được phiếu lương tạm");
      setPayslips([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayslips();
  }, [month]);

  const openPayslip = (record: any) => {
    setSelected(record);
    setDrawerOpen(true);
  };

  const sendFeedback = async (values: any) => {
    if (!selected?.id) {
      message.error("Không tìm thấy phiếu lương để phản hồi");
      return;
    }
    setLoading(true);
    try {
      await PayrollAPI.feedbackPayslip(selected.id, values);
      message.success("Đã gửi phản hồi phiếu lương cho HR");
      setFeedbackOpen(false);
      form.resetFields();
      await loadPayslips();
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Không gửi được phản hồi");
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: "Mã phiếu",
      dataIndex: "id",
      width: 170,
      render: (value: string) => (
        <Space>
          <FileTextOutlined style={{ color: "#1890ff" }} />
          <Text strong>{value}</Text>
        </Space>
      ),
    },
    {
      title: "Kỳ lương",
      width: 140,
      render: (_: any, record: any) => (
        <Tag color="blue">Tháng {record.thang || month.month() + 1}/{record.nam || month.year()}</Tag>
      ),
    },
    { title: "Tổng thu nhập", dataIndex: "tong_thu_nhap", align: "right" as const, render: money },
    { title: "Khấu trừ", dataIndex: "tong_khau_tru", align: "right" as const, render: money },
    {
      title: "Thực nhận",
      dataIndex: "luong_thuc_nhan",
      align: "right" as const,
      render: (value: any) => <Text strong style={{ color: "#1890ff" }}>{money(value)}</Text>,
    },
    {
      title: "Trạng thái",
      dataIndex: "trang_thai",
      width: 160,
      render: (value: string) => <Tag color={statusColor[value] || "default"}>{statusLabel[value] || value || "--"}</Tag>,
    },
    { title: "Ngày gửi", dataIndex: "ngay_gui_phieu_tam", width: 130, render: dateText },
    {
      title: "Thao tác",
      width: 130,
      render: (_: any, record: any) => (
        <Button type="primary" size="small" icon={<EyeOutlined />} onClick={() => openPayslip(record)}>
          Xem
        </Button>
      ),
    },
  ];

  return (
    <div style={{ padding: 24, background: "#f5f7fb", minHeight: "100vh" }}>
      <Card style={{ borderRadius: 8, marginBottom: 16 }}>
        <Row justify="space-between" align="middle" gutter={[16, 16]}>
          <Col>
            <Title level={4} style={{ margin: 0 }}>
              <FileTextOutlined style={{ color: "#1890ff", marginRight: 8 }} />
              Phiếu lương tạm 3P
            </Title>
            <Text type="secondary">Xem phiếu tạm HR gửi để kiểm tra. Nếu sai, gửi phản hồi cho HR trước khi trình BGĐ duyệt.</Text>
          </Col>
          <Col>
            <Space wrap>
              <DatePicker picker="month" value={month} format="MM/YYYY" onChange={(value) => value && setMonth(value)} />
              <Button icon={<ReloadOutlined />} onClick={loadPayslips} loading={loading}>Làm mới</Button>
            </Space>
          </Col>
        </Row>
      </Card>

      <Alert
        type="info"
        showIcon
        style={{ marginBottom: 16 }}
        message="Màn này không dùng dữ liệu mẫu nữa: chỉ hiển thị các phiếu từ /bang-luong/me đang ở trạng thái phiếu tạm/chờ phản hồi."
      />

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} md={6}><Card><Statistic title="Phiếu tạm" value={stats.count} prefix={<FileTextOutlined />} /></Card></Col>
        <Col xs={24} md={6}><Card><Statistic title="Chờ phản hồi" value={stats.waitingFeedback} prefix={<ClockCircleOutlined />} /></Card></Col>
        <Col xs={24} md={6}><Card><Statistic title="Nháp" value={stats.draft} prefix={<EditOutlined />} /></Card></Col>
        <Col xs={24} md={6}><Card><Statistic title="Tổng thực nhận" value={stats.net} formatter={money} prefix={<WalletOutlined />} /></Card></Col>
      </Row>

      <Card style={{ borderRadius: 8, marginBottom: 16 }}>
        <Row gutter={[12, 12]} align="middle">
          <Col xs={24} md={10}>
            <Input
              allowClear
              prefix={<SearchOutlined />}
              placeholder="Tìm theo mã phiếu hoặc kỳ lương"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
            />
          </Col>
          <Col xs={24} md={6}>
            <Select
              value={statusFilter}
              onChange={setStatusFilter}
              style={{ width: "100%" }}
              options={[
                { value: "ALL", label: "Tất cả trạng thái" },
                { value: "DRAFT", label: "Nháp" },
                { value: "SENT_TEMP", label: "Phiếu tạm" },
                { value: "TEMP_SENT", label: "Phiếu tạm" },
                { value: "GUI_PHIEU_TAM", label: "Phiếu tạm" },
                { value: "WAITING_FEEDBACK", label: "Chờ phản hồi" },
              ]}
            />
          </Col>
        </Row>
      </Card>

      <Card style={{ borderRadius: 8 }} title={<Space><CalendarOutlined /> Danh sách phiếu lương tạm 3P</Space>}>
        <Table
          rowKey="id"
          loading={loading}
          dataSource={filteredPayslips}
          columns={columns}
          locale={{ emptyText: <Empty description="Không có phiếu lương tạm trong tháng đã chọn" /> }}
          pagination={{ pageSize: 10, showSizeChanger: true }}
          scroll={{ x: 1100 }}
        />
      </Card>

      <Drawer
        title={<Space><FileTextOutlined /> Chi tiết phiếu lương tạm 3P {selected && <Tag>Tháng {selected.thang}/{selected.nam}</Tag>}</Space>}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width={920}
        extra={<Button icon={<DownloadOutlined />}>Tải xuống</Button>}
      >
        {selected ? (
          <Space direction="vertical" size={16} style={{ width: "100%" }}>
            <Alert
              type="warning"
              showIcon
              message={<Space>Trạng thái: <Tag color={statusColor[selected.trang_thai] || "default"}>{statusLabel[selected.trang_thai] || selected.trang_thai}</Tag></Space>}
            />
            <Descriptions bordered size="small" column={3}>
              <Descriptions.Item label="Tổng thu nhập">{money(selected.tong_thu_nhap)}</Descriptions.Item>
              <Descriptions.Item label="Tổng khấu trừ">{money(selected.tong_khau_tru)}</Descriptions.Item>
              <Descriptions.Item label="Thực nhận"><Text strong style={{ color: "#1890ff" }}>{money(selected.luong_thuc_nhan)}</Text></Descriptions.Item>
              <Descriptions.Item label="Ngày công tính lương">{selected.ngay_duoc_tinh_luong ?? selected.so_ngay_cong_thuc_te ?? "--"}</Descriptions.Item>
              <Descriptions.Item label="Nghỉ hưởng lương/đặc biệt">{leaveSummary(selected)}</Descriptions.Item>
              <Descriptions.Item label="Lương đóng BH">{money(selected.luong_dong_bao_hiem)}</Descriptions.Item>
            </Descriptions>
            <Employee3PPayslipBreakdown payslip={selected} />
            <Tabs
              items={[
                { key: "allowance", label: "Phụ cấp", children: <AmountTable rows={selected.chi_tiet_phu_cap} /> },
                { key: "bonus", label: "Thưởng", children: <AmountTable rows={selected.chi_tiet_thuong} /> },
                { key: "deduction", label: "Khấu trừ", children: <AmountTable rows={[...payrollDetailRows(selected.chi_tiet_khau_tru), ...payrollDetailRows(selected.chi_tiet_bao_hiem), ...payrollDetailRows(selected.chi_tiet_thue)]} /> },
              ]}
            />
            <Timeline
              items={(selected.lich_su || selected.history || []).map((item: any) => ({
                color: "blue",
                children: `${item.hanh_dong || item.action} · ${item.thoi_gian || item.date || ""}`,
              }))}
            />
            <Space style={{ width: "100%", justifyContent: "flex-end" }}>
              <Button type="primary" icon={<EditOutlined />} onClick={() => setFeedbackOpen(true)}>
                Gửi phản hồi cho HR
              </Button>
            </Space>
          </Space>
        ) : <Empty />}
      </Drawer>

      <Modal title="Phản hồi phiếu lương tạm" open={feedbackOpen} onCancel={() => setFeedbackOpen(false)} footer={null}>
        <Form form={form} layout="vertical" onFinish={sendFeedback}>
          <Form.Item name="noi_dung" label="Nội dung phản hồi" rules={[{ required: true }]}>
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

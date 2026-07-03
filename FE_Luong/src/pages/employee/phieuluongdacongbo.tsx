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
  Row,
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
  EyeOutlined,
  FileTextOutlined,
  ReloadOutlined,
  SafetyCertificateOutlined,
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
const dateText = (value: any) => (value ? dayjs(value).format("DD/MM/YYYY") : "--");

const statusLabel: Record<string, string> = {
  DRAFT: "Phiếu tạm",
  TEMP_SENT: "Phiếu tạm",
  WAITING_BOARD: "Chờ BGĐ duyệt",
  APPROVED: "Đã duyệt",
  PUBLISHED: "Phiếu chính thức",
  OFFICIAL: "Phiếu chính thức",
  LOCKED: "Đã khóa",
};

const statusColor: Record<string, string> = {
  DRAFT: "gold",
  TEMP_SENT: "blue",
  WAITING_BOARD: "orange",
  APPROVED: "green",
  PUBLISHED: "green",
  OFFICIAL: "green",
  LOCKED: "green",
};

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
  trang_thai: item.trang_thai || item.status || item.ky_luong?.trang_thai,
  p1: item.p1 ?? item.luong_p1,
  p2: item.p2 ?? item.luong_p2,
  p3: item.p3 ?? item.luong_p3,
  tong_thu_nhap: item.tong_thu_nhap ?? item.tong_luong ?? item.grossSalary,
  tong_khau_tru: item.tong_khau_tru ?? item.totalDeductions,
  luong_thuc_nhan: item.luong_thuc_nhan ?? item.luong_thuc_linh ?? item.netSalary,
});

export default function EmployeePayslipHistoryPage() {
  const [month, setMonth] = useState(dayjs());
  const [payslips, setPayslips] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const stats = useMemo(() => ({
    count: payslips.length,
    net: payslips.reduce((sum, item) => sum + Number(item.luong_thuc_nhan || 0), 0),
    temporary: payslips.filter((item) => ["DRAFT", "TEMP_SENT"].includes(item.trang_thai)).length,
    official: payslips.filter((item) => ["PUBLISHED", "OFFICIAL", "LOCKED", "APPROVED"].includes(item.trang_thai)).length,
  }), [payslips]);

  const loadPayslips = async () => {
    setLoading(true);
    try {
      const response = await PayrollAPI.listMyPayslips({ thang: month.month() + 1, nam: month.year() });
      setPayslips(toArray(response, ["phieu_luong", "payslips", "items"]).map(normalizePayslip));
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Không tải được phiếu lương của bạn");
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

  const amountColumns = [
    { title: "Khoản", dataIndex: "ten", render: payrollDetailName },
    { title: "Ghi chú", dataIndex: "ghi_chu", render: payrollDetailNote },
    { title: "Số tiền", dataIndex: "so_tien", align: "right" as const, render: (value: any, record: any) => <Text strong>{payrollDetailAmount(value, record)}</Text> },
  ];

  const rows = payrollDetailRows;

  return (
    <div style={{ padding: 24, background: "#f5f7fb", minHeight: "100vh" }}>
      <Card style={{ borderRadius: 8, marginBottom: 16 }}>
        <Row justify="space-between" align="middle" gutter={[16, 16]}>
          <Col>
            <Title level={4} style={{ margin: 0 }}>
              <FileTextOutlined style={{ color: "#1890ff", marginRight: 8 }} />
              Phiếu lương 3P của tôi
            </Title>
            <Text type="secondary">Xem phiếu lương 3P chính thức sau khi BGĐ duyệt và HR phát hành.</Text>
          </Col>
          <Col>
            <Space>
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
        message="Khi HR tạo kỳ lương, backend phải kiểm tra công, thưởng/phạt/phụ cấp và KPI đã chốt trước khi sinh phiếu."
      />

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} md={6}><Card><Statistic title="Số phiếu" value={stats.count} prefix={<FileTextOutlined />} /></Card></Col>
        <Col xs={24} md={6}><Card><Statistic title="Tổng thực nhận" value={stats.net} formatter={money} prefix={<WalletOutlined />} /></Card></Col>
        <Col xs={24} md={6}><Card><Statistic title="Phiếu tạm" value={stats.temporary} prefix={<ClockCircleOutlined />} /></Card></Col>
        <Col xs={24} md={6}><Card><Statistic title="Chính thức" value={stats.official} prefix={<SafetyCertificateOutlined />} /></Card></Col>
      </Row>

      <Card style={{ borderRadius: 8 }} title={<Space><CalendarOutlined /> Danh sách phiếu lương 3P</Space>}>
        <Table
          rowKey="id"
          loading={loading}
          dataSource={payslips}
          locale={{ emptyText: <Empty description="Chưa có phiếu lương trong tháng đã chọn" /> }}
          columns={[
            { title: "Kỳ lương", render: (_: any, record: any) => `Tháng ${record.thang || month.month() + 1}/${record.nam || month.year()}` },
            { title: "Tổng thu nhập", dataIndex: "tong_thu_nhap", align: "right" as const, render: money },
            { title: "Khấu trừ", dataIndex: "tong_khau_tru", align: "right" as const, render: money },
            { title: "Thực nhận", dataIndex: "luong_thuc_nhan", align: "right" as const, render: (value: any) => <Text strong style={{ color: "#1890ff" }}>{money(value)}</Text> },
            { title: "Trạng thái", dataIndex: "trang_thai", render: (value: string) => <Tag color={statusColor[value] || "default"}>{statusLabel[value] || value || "--"}</Tag> },
            { title: "Ngày phát hành", dataIndex: "ngay_cong_bo", render: dateText },
            {
              title: "Thao tác",
              width: 180,
              render: (_: any, record: any) => (
                <Space>
                  <Button icon={<EyeOutlined />} onClick={() => openPayslip(record)}>Xem</Button>
                  <Button icon={<DownloadOutlined />}>Tải</Button>
                </Space>
              ),
            },
          ]}
          scroll={{ x: 1100 }}
        />
      </Card>

      <Drawer
        title={<Space><FileTextOutlined /> Chi tiết phiếu lương 3P {selected && <Tag>Tháng {selected.thang}/{selected.nam}</Tag>}</Space>}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width={920}
      >
        {selected ? (
          <Space direction="vertical" size={16} style={{ width: "100%" }}>
            <Alert
              type={["PUBLISHED", "OFFICIAL", "LOCKED", "APPROVED"].includes(selected.trang_thai) ? "success" : "warning"}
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
                { key: "allowance", label: "Phụ cấp", children: <Table rowKey={(record, index) => payrollDetailKey(record, index)} columns={amountColumns} dataSource={rows(selected.chi_tiet_phu_cap)} pagination={false} /> },
                { key: "bonus", label: "Thưởng", children: <Table rowKey={(record, index) => payrollDetailKey(record, index)} columns={amountColumns} dataSource={rows(selected.chi_tiet_thuong)} pagination={false} /> },
                { key: "deduction", label: "Khấu trừ", children: <Table rowKey={(record, index) => payrollDetailKey(record, index)} columns={amountColumns} dataSource={[...rows(selected.chi_tiet_khau_tru), ...rows(selected.chi_tiet_bao_hiem), ...rows(selected.chi_tiet_thue)]} pagination={false} /> },
              ]}
            />
            <Timeline
              items={(selected.lich_su || selected.history || []).map((item: any) => ({
                color: "blue",
                children: `${item.hanh_dong || item.action} · ${item.thoi_gian || item.date || ""}`,
              }))}
            />
          </Space>
        ) : <Empty />}
      </Drawer>
    </div>
  );
}

import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Badge,
  Button,
  Card,
  Col,
  DatePicker,
  Drawer,
  Empty,
  Form,
  Input,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Timeline,
  Typography,
  message,
  Modal,
} from "antd";
import {
  CalendarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  EditOutlined,
  EyeOutlined,
  FileTextOutlined,
  ReloadOutlined,
  SendOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { AttendanceAPI } from "../../services/api.chamcong";

const { Title, Text } = Typography;
const { TextArea } = Input;

const unwrap = (response: any) => response?.data?.data ?? response?.data ?? response;
const toArray = (value: any, keys: string[] = []) => {
  const data = unwrap(value);
  if (Array.isArray(data)) return data;
  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.rows)) return data.rows;
  return [];
};

const statusLabel: Record<string, string> = {
  DI_LAM: "Đi làm",
  DI_MUON: "Đi muộn",
  VE_SOM: "Về sớm",
  THIEU_CHECK_IN: "Thiếu check-in",
  THIEU_CHECK_OUT: "Thiếu check-out",
  NGHI_HUONG_LUONG: "Nghỉ hưởng lương",
  NGHI_KHONG_LUONG: "Nghỉ không lương",
  THAI_SAN: "Thai sản",
  CONG_TAC: "Công tác",
  CHO_XAC_NHAN: "Chờ xác nhận",
  DA_XAC_NHAN: "Đã xác nhận",
  CHO_TRUONG_PHONG_XAC_NHAN: "Chờ trưởng phòng xác nhận",
  LOCKED: "Đã chốt",
};

const statusColor: Record<string, string> = {
  DI_LAM: "green",
  DI_MUON: "orange",
  VE_SOM: "orange",
  THIEU_CHECK_IN: "red",
  THIEU_CHECK_OUT: "red",
  NGHI_HUONG_LUONG: "blue",
  NGHI_KHONG_LUONG: "volcano",
  THAI_SAN: "purple",
  CONG_TAC: "cyan",
  CHO_XAC_NHAN: "gold",
  DA_XAC_NHAN: "green",
  CHO_TRUONG_PHONG_XAC_NHAN: "blue",
  LOCKED: "green",
};

const StatusTag = ({ value }: { value?: string }) => (
  <Tag color={statusColor[value || ""] || "default"}>{statusLabel[value || ""] || value || "--"}</Tag>
);

const dateText = (value: any) => (value ? dayjs(value).format("DD/MM/YYYY") : "--");

const normalizeMonthly = (monthlyResponse: any, daysResponse: any) => {
  const monthlyRows = toArray(monthlyResponse, ["bang_cong_thang", "bangCongThang", "items"]);
  const summary = monthlyRows[0] || unwrap(monthlyResponse) || {};
  const days = toArray(daysResponse, ["ngay_cong", "ngayCong", "days", "items"]);
  return {
    period: summary?.ky_cong ?? summary?.kyCong ?? summary?.period ?? summary,
    summary,
    days,
    requests: [],
  };
};

export default function EmployeeAttendancePage(_props: { initialTab?: string }) {
  const [month, setMonth] = useState(dayjs());
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [requestOpen, setRequestOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState<any>(null);
  const [form] = Form.useForm();

  const period = data?.period || {};
  const summary = data?.summary || {};
  const days = data?.days || [];
  const requests = data?.requests || [];
  const isLocked = ["LOCKED", "CLOSED", "DA_CHOT"].includes(period.trang_thai || period.status || summary.trang_thai);
  const isConfirmed = summary.xac_nhan_nhan_vien === "DA_XAC_NHAN" || summary.trang_thai_xac_nhan === "DA_XAC_NHAN";

  const stats = useMemo(() => ({
    work: Number(summary.so_ngay_cong_thuc_te || 0),
    paidLeave: Number(summary.so_ngay_nghi_huong_luong || 0),
    maternity: Number(summary.so_ngay_nghi_thai_san || 0),
    ot: Number(summary.so_gio_ot_thuc_te || 0),
    pendingRequests: requests.filter((item: any) => item.trang_thai === "CHO_PHE_DUYET").length,
  }), [summary, requests]);

  const loadData = async () => {
    setLoading(true);
    try {
      const params = {
        thang: month.month() + 1,
        nam: month.year(),
      };
      const [monthlyResponse, daysResponse] = await Promise.all([
        AttendanceAPI.getMyMonthlyAttendance(params),
        AttendanceAPI.getMyAttendance(params),
      ]);
      setData(normalizeMonthly(monthlyResponse, daysResponse));
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Không tải được bảng công cá nhân");
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [month]);

  const submitRequest = async (values: any) => {
    setLoading(true);
    try {
      await AttendanceAPI.createNgoaiLe({
        ngay: dayjs(values.ngay).format("YYYY-MM-DD"),
        loai: values.loai,
        ly_do: values.ly_do,
        gio_vao: values.gio_vao,
        gio_ra: values.gio_ra,
        minh_chung: values.minh_chung,
      });
      message.success("Đã gửi đơn bổ sung công cho trưởng phòng");
      setRequestOpen(false);
      form.resetFields();
      await loadData();
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Không gửi được đơn bổ sung công");
    } finally {
      setLoading(false);
    }
  };

  const confirmAttendance = () => {
    const id = summary.id_bang_cong_thang || summary.id || period.id_bang_cong_thang;
    if (!id) {
      message.error("Không tìm thấy mã bảng công để xác nhận");
      return;
    }
    Modal.confirm({
      title: "Xác nhận ngày công tháng này?",
      content: "Sau khi xác nhận, nếu có sai sót bạn cần tạo đơn bổ sung trước khi HR chốt kỳ.",
      okText: "Xác nhận",
      onOk: async () => {
        setLoading(true);
        try {
          await AttendanceAPI.confirmEmployee(id);
          message.success("Đã xác nhận bảng công");
          await loadData();
        } catch (error: any) {
          message.error(error?.response?.data?.message || "Không xác nhận được bảng công");
        } finally {
          setLoading(false);
        }
      },
    });
  };

  const columns = [
    { title: "Ngày", dataIndex: "ngay", width: 130, render: dateText },
    { title: "Giờ vào", dataIndex: "gio_vao_dau_tien", width: 110 },
    { title: "Giờ ra", dataIndex: "gio_ra_cuoi_cung", width: 110 },
    { title: "Giờ làm", dataIndex: "so_gio_thuc_te", width: 110, align: "center" as const },
    { title: "Công", dataIndex: "gia_tri_ngay_cong", width: 90, align: "center" as const },
    { title: "OT", dataIndex: "so_gio_ot_thuc_te", width: 90, align: "center" as const },
    { title: "Trạng thái", dataIndex: "trang_thai", width: 160, render: (value: string) => <StatusTag value={value} /> },
    {
      title: "Chi tiết",
      width: 100,
      render: (_: any, record: any) => (
        <Button
          size="small"
          icon={<EyeOutlined />}
          onClick={() => {
            setSelectedDay(record);
            setDrawerOpen(true);
          }}
        />
      ),
    },
  ];

  return (
    <div style={{ padding: 24, background: "#f5f7fb", minHeight: "100vh" }}>
      <Card style={{ borderRadius: 8, marginBottom: 16 }}>
        <Row justify="space-between" align="middle" gutter={[16, 16]}>
          <Col>
            <Title level={4} style={{ margin: 0 }}>
              <CalendarOutlined style={{ color: "#1890ff", marginRight: 8 }} />
              Bảng công cá nhân
            </Title>
            <Text type="secondary">Chỉ xem bảng công của chính bạn, gửi đơn bổ sung nếu log/đơn từ chưa đúng.</Text>
          </Col>
          <Col>
            <Space wrap>
              <DatePicker picker="month" value={month} format="MM/YYYY" onChange={(value) => value && setMonth(value)} />
              <Button icon={<ReloadOutlined />} onClick={loadData} loading={loading}>Làm mới</Button>
            </Space>
          </Col>
        </Row>
      </Card>

      <Alert
        type={isLocked ? "success" : "info"}
        showIcon
        style={{ marginBottom: 16 }}
        message={
          <Space wrap>
            <span>Trạng thái kỳ công:</span>
            <StatusTag value={period.trang_thai || period.status || summary.trang_thai} />
            <span>Trạng thái xác nhận:</span>
            <StatusTag value={summary.xac_nhan_nhan_vien || summary.trang_thai_xac_nhan} />
          </Space>
        }
      />

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} md={6}><Card><Statistic title="Công thực tế" value={stats.work} precision={1} prefix={<CheckCircleOutlined />} /></Card></Col>
        <Col xs={24} md={6}><Card><Statistic title="Nghỉ hưởng lương" value={stats.paidLeave} precision={1} prefix={<FileTextOutlined />} /></Card></Col>
        <Col xs={24} md={6}><Card><Statistic title="Thai sản" value={stats.maternity} precision={1} prefix={<CalendarOutlined />} /></Card></Col>
        <Col xs={24} md={6}><Card><Statistic title="OT" value={stats.ot} precision={1} suffix="h" prefix={<ClockCircleOutlined />} /></Card></Col>
      </Row>

      <Card
        style={{ borderRadius: 8 }}
        title={<Space><FileTextOutlined /> Chi tiết ngày công <Badge count={days.length} showZero /></Space>}
        extra={
          <Space wrap>
            <Badge count={stats.pendingRequests} offset={[4, -4]}>
              <Button icon={<EditOutlined />} onClick={() => setRequestOpen(true)} disabled={isLocked}>
                Đơn bổ sung công
              </Button>
            </Badge>
            <Button type="primary" icon={<CheckCircleOutlined />} onClick={confirmAttendance} disabled={isLocked || isConfirmed}>
              {isConfirmed ? "Đã xác nhận" : "Xác nhận ngày công"}
            </Button>
          </Space>
        }
      >
        <Table
          rowKey={(record) => record.id_ngay_cong || record.ngay}
          loading={loading}
          dataSource={days}
          columns={columns}
          locale={{ emptyText: <Empty description="Chưa có bảng công tháng này" /> }}
          scroll={{ x: 1000 }}
        />
      </Card>

      <Modal title="Tạo đơn bổ sung công" open={requestOpen} onCancel={() => setRequestOpen(false)} footer={null} width={620}>
        <Form form={form} layout="vertical" onFinish={submitRequest}>
          <Alert
            type="info"
            showIcon
            message="Đơn bổ sung dùng cho quên chấm công, công tác/làm việc bên ngoài hoặc OT phát sinh trước khi HR chốt kỳ."
            style={{ marginBottom: 16 }}
          />
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="ngay" label="Ngày" rules={[{ required: true }]}>
                <DatePicker format="DD/MM/YYYY" style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="loai" label="Loại đơn" rules={[{ required: true }]} initialValue="QUEN_CHAM_CONG">
                <Select
                  options={[
                    { value: "QUEN_CHAM_CONG", label: "Quên chấm công" },
                    { value: "CONG_TAC", label: "Công tác" },
                    { value: "LAM_VIEC_BEN_NGOAI", label: "Làm việc bên ngoài" },
                    { value: "OT_BO_SUNG", label: "OT bổ sung" },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={12}><Form.Item name="gio_vao" label="Giờ vào"><Input placeholder="08:00" /></Form.Item></Col>
            <Col span={12}><Form.Item name="gio_ra" label="Giờ ra"><Input placeholder="17:00" /></Form.Item></Col>
            <Col span={24}><Form.Item name="ly_do" label="Lý do" rules={[{ required: true }]}><TextArea rows={3} /></Form.Item></Col>
            <Col span={24}><Form.Item name="minh_chung" label="Minh chứng"><Input placeholder="Link/file/mô tả minh chứng nếu có" /></Form.Item></Col>
          </Row>
          <Space style={{ width: "100%", justifyContent: "flex-end" }}>
            <Button onClick={() => setRequestOpen(false)}>Hủy</Button>
            <Button type="primary" htmlType="submit" icon={<SendOutlined />} loading={loading}>Gửi đơn</Button>
          </Space>
        </Form>
      </Modal>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width={520}
        title={<Space><CalendarOutlined /> Chi tiết ngày {dateText(selectedDay?.ngay)}</Space>}
      >
        {selectedDay ? (
          <Space direction="vertical" size={16} style={{ width: "100%" }}>
            <Alert type="info" showIcon message={<StatusTag value={selectedDay.trang_thai} />} />
            <Row gutter={[12, 12]}>
              <Col span={12}><Text type="secondary">Giờ vào</Text><div><Text strong>{selectedDay.gio_vao_dau_tien || "--"}</Text></div></Col>
              <Col span={12}><Text type="secondary">Giờ ra</Text><div><Text strong>{selectedDay.gio_ra_cuoi_cung || "--"}</Text></div></Col>
              <Col span={12}><Text type="secondary">Giờ làm</Text><div><Text strong>{selectedDay.so_gio_thuc_te || 0}h</Text></div></Col>
              <Col span={12}><Text type="secondary">Ngày công</Text><div><Text strong>{selectedDay.gia_tri_ngay_cong || 0}</Text></div></Col>
            </Row>
            <Timeline
              items={(selectedDay.logs || selectedDay.log_cham_cong || []).map((log: any) => ({
                color: "blue",
                children: `${dayjs(log.thoi_gian || log.created_at).format("HH:mm:ss")} · ${log.loai_log || log.action || "FACE_SCAN"}`,
              }))}
            />
          </Space>
        ) : <Empty />}
      </Drawer>
    </div>
  );
}

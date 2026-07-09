import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Badge,
  Button,
  Card,
  Col,
  DatePicker,
  Descriptions,
  Drawer,
  Empty,
  Form,
  Input,
  InputNumber,
  Modal,
  Progress,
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
  ClockCircleOutlined,
  EditOutlined,
  EyeOutlined,
  FileTextOutlined,
  HistoryOutlined,
  LockOutlined,
  PlusOutlined,
  SaveOutlined,
  SearchOutlined,
  SyncOutlined,
  TeamOutlined,
  UserOutlined,
  WarningOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { AttendanceAPI } from "../../../services/api.chamcong";
import { toArray, unwrap } from "../../../utils/apiNormalize";
import { getApiErrorMessage } from "../../../utils/apiError";
import { AttendanceStatusBadge, NGAY_CONG_LABEL } from "../../../components/attendance/statusMaps";
import { useTheme } from "../../../context/giaodiencontext";
import StatTile from "../../../components/common/StatTile";
import type { KyCong } from "./AttendanceManagementPage";

const { Title, Text } = Typography;
const { TextArea } = Input;

const dateText = (value: any) => (value ? dayjs(value).format("DD/MM/YYYY") : "--");
const dateTimeText = (value: any) => (value ? dayjs(value).format("DD/MM/YYYY HH:mm:ss") : "--");

interface Props {
  period?: KyCong;
  onPeriodsChanged: (preferId?: string) => void;
  onGoToAdjustment: () => void;
}

export default function AttendanceSheetTab({ period, onPeriodsChanged, onGoToAdjustment }: Props) {
  const { isDark } = useTheme();
  const colors = {
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
  };
  const [messageApi, contextHolder] = message.useMessage();
  const [monthlyRows, setMonthlyRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  const [selectedDay, setSelectedDay] = useState<any>(null);
  const [employeeDays, setEmployeeDays] = useState<any[]>([]);
  const [employeeRequests, setEmployeeRequests] = useState<any[]>([]);
  const [employeeHistory, setEmployeeHistory] = useState<any[]>([]);
  const [drawerLoading, setDrawerLoading] = useState(false);
  const [pendingAdjustments, setPendingAdjustments] = useState(0);
  const [form] = Form.useForm();
  const [adjustForm] = Form.useForm();

  const isOpen = period?.trang_thai === "OPEN";
  const isClosed = period?.trang_thai === "CLOSED";
  const isOverdue = period?.ngay_chot_cong ? dayjs().date() > Number(period.ngay_chot_cong) : false;

  const stats = useMemo(() => {
    const employees = monthlyRows.length;
    const employeeConfirmed = monthlyRows.filter((item) => item.xac_nhan_nhan_vien === "DA_XAC_NHAN").length;
    const managerConfirmed = monthlyRows.filter(
      (item) => item.xac_nhan_truong_phong === "TRUONG_PHONG_DA_XAC_NHAN",
    ).length;
    return {
      employees,
      totalWork: monthlyRows.reduce((sum, item) => sum + Number(item.so_ngay_cong_thuc_te || 0), 0),
      ot: monthlyRows.reduce((sum, item) => sum + Number(item.so_gio_ot_thuc_te || 0), 0),
      late: monthlyRows.reduce((sum, item) => sum + Number(item.so_lan_di_muon || 0), 0),
      employeeConfirmed,
      managerConfirmed,
    };
  }, [monthlyRows]);

  const filteredRows = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return monthlyRows;
    return monthlyRows.filter((item) =>
      [item.ten_nhan_vien, item.cccd_nv, item.ten_phong_ban, item.ten_chuc_vu].some((value) =>
        String(value || "").toLowerCase().includes(q),
      ),
    );
  }, [keyword, monthlyRows]);

  const loadDetail = async () => {
    if (!period?.id_ky_cong) {
      setMonthlyRows([]);
      return;
    }
    setLoading(true);
    try {
      const response = await AttendanceAPI.getKyCongDetail(period.id_ky_cong);
      const data = unwrap(response);
      setMonthlyRows(toArray(data?.bang_cong_thang, ["bang_cong_thang"]));
    } catch (error) {
      messageApi.error(getApiErrorMessage(error, "Không tải được bảng công tháng"));
      setMonthlyRows([]);
    } finally {
      setLoading(false);
    }
  };

  const loadPendingAdjustments = async () => {
    if (!period?.id_ky_cong) {
      setPendingAdjustments(0);
      return;
    }
    try {
      const response = await AttendanceAPI.getHrDonBoSungCong({ id_ky_cong: period.id_ky_cong });
      const rows = toArray(response);
      setPendingAdjustments(rows.filter((item: any) => item.trang_thai === "PENDING").length);
    } catch {
      setPendingAdjustments(0);
    }
  };

  useEffect(() => {
    void loadDetail();
    void loadPendingAdjustments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period?.id_ky_cong]);

  const handleCreatePeriod = async (values: any) => {
    setSaving(true);
    try {
      const month = dayjs(values.month);
      const res = await AttendanceAPI.createKyCong({
        thang: month.month() + 1,
        nam: month.year(),
        so_ngay_cong_chuan: values.so_ngay_cong_chuan,
        ngay_chot_cong: values.ngay_chot_cong,
        ngay_bat_dau: values.ngay_bat_dau ? dayjs(values.ngay_bat_dau).format("YYYY-MM-DD") : undefined,
        ghi_chu: values.ghi_chu,
      });
      messageApi.success("Đã tạo kỳ công và quét log chấm công");
      setCreateOpen(false);
      form.resetFields();
      const created = unwrap(res);
      onPeriodsChanged(created?.id_ky_cong);
    } catch (error) {
      messageApi.error(getApiErrorMessage(error, "Không tạo được kỳ công"));
    } finally {
      setSaving(false);
    }
  };

  const handleProcessPeriod = async () => {
    if (!period?.id_ky_cong) return;
    setSaving(true);
    try {
      await AttendanceAPI.processKyCong(period.id_ky_cong);
      messageApi.success("Đã tính lại ngày công cho kỳ này");
      await loadDetail();
      onPeriodsChanged(period.id_ky_cong);
    } catch (error) {
      messageApi.error(getApiErrorMessage(error, "Không xử lý được kỳ công"));
    } finally {
      setSaving(false);
    }
  };

  const handleClosePeriod = () => {
    if (!period?.id_ky_cong) return;
    Modal.confirm({
      title: `Chốt bảng công tháng ${period.thang}/${period.nam}?`,
      content: (
        <Space direction="vertical" style={{ width: "100%" }}>
          <Alert
            type="warning"
            showIcon
            message="Sau khi chốt, kỳ công chuyển sang Đã chốt và không thể mở lại qua giao diện này."
          />
          <Text>
            Nhân viên xác nhận: {stats.employeeConfirmed}/{stats.employees}
          </Text>
          <Text>
            Trưởng phòng xác nhận: {stats.managerConfirmed}/{stats.employees}
          </Text>
          {pendingAdjustments > 0 && (
            <Text type="warning">Còn {pendingAdjustments} đơn bổ sung công chờ trưởng phòng xử lý.</Text>
          )}
          {isOverdue && (
            <Tag color="red" icon={<WarningOutlined />}>
              Đã quá hạn chốt công
            </Tag>
          )}
        </Space>
      ),
      okText: "Chốt bảng công",
      okButtonProps: { danger: true },
      onOk: async () => {
        setSaving(true);
        try {
          await AttendanceAPI.closeKyCong(period.id_ky_cong);
          messageApi.success("Đã chốt bảng công");
          await loadDetail();
          onPeriodsChanged(period.id_ky_cong);
        } catch (error) {
          messageApi.error(getApiErrorMessage(error, "Không chốt được bảng công"));
        } finally {
          setSaving(false);
        }
      },
    });
  };

  const openAdjustDay = (record: any) => {
    setSelectedDay(record);
    adjustForm.setFieldsValue({
      trang_thai: record.trang_thai,
      gio_vao: record.gio_vao_dau_tien,
      gio_ra: record.gio_ra_cuoi_cung,
      so_gio: record.so_gio_thuc_te,
      cong: record.gia_tri_ngay_cong,
      di_muon: record.so_phut_di_muon || 0,
      ve_som: record.so_phut_ve_som || 0,
      ot: record.so_gio_ot_thuc_te || 0,
      ghi_chu: record.ghi_chu,
    });
    setAdjustOpen(true);
  };

  const handleAdjustDay = async (values: any) => {
    if (!selectedDay) return;
    setSaving(true);
    try {
      await AttendanceAPI.adjustNgayCong(selectedDay.id_ngay_cong || selectedDay.id, {
        trang_thai: values.trang_thai,
        gio_vao_dau_tien: values.gio_vao,
        gio_ra_cuoi_cung: values.gio_ra,
        so_gio_thuc_te: values.so_gio,
        gia_tri_ngay_cong: values.cong,
        so_phut_di_muon: values.di_muon,
        so_phut_ve_som: values.ve_som,
        so_gio_ot_thuc_te: values.ot,
        ghi_chu: values.ghi_chu,
        ly_do: values.ly_do,
      });
      messageApi.success("Đã lưu điều chỉnh và ghi audit trail");
      setAdjustOpen(false);
      adjustForm.resetFields();
      await openEmployeeDetail(selectedEmployee, true);
      await loadDetail();
    } catch (error) {
      messageApi.error(getApiErrorMessage(error, "Không điều chỉnh được ngày công"));
    } finally {
      setSaving(false);
    }
  };

  const openEmployeeDetail = async (record: any, keepOpen = false) => {
    if (!record || !period?.id_ky_cong) return;
    setSelectedEmployee(record);
    if (!keepOpen) setDrawerOpen(true);
    setDrawerLoading(true);
    try {
      const [daysRes, requestsRes, historyRes] = await Promise.all([
        AttendanceAPI.getHrNgayCong({ id_ky_cong: period.id_ky_cong, cccd_nv: record.cccd_nv }),
        AttendanceAPI.getHrDonBoSungCong({ id_ky_cong: period.id_ky_cong, cccd_nv: record.cccd_nv }),
        AttendanceAPI.getAdjustmentHistory({ cccd_nv: record.cccd_nv }),
      ]);
      setEmployeeDays(toArray(daysRes));
      setEmployeeRequests(toArray(requestsRes));
      setEmployeeHistory(toArray(historyRes));
    } catch (error) {
      messageApi.error(getApiErrorMessage(error, "Không tải được chi tiết công của nhân viên"));
    } finally {
      setDrawerLoading(false);
    }
  };

  const employeeColumns = [
    {
      title: "Nhân viên",
      fixed: "left" as const,
      width: 240,
      render: (_: any, record: any) => (
        <Space direction="vertical" size={0}>
          <Button type="link" style={{ padding: 0 }} onClick={() => openEmployeeDetail(record)}>
            <UserOutlined /> {record.ten_nhan_vien || record.cccd_nv}
          </Button>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.ten_chuc_vu || "--"} · {record.ten_phong_ban || "--"}
          </Text>
        </Space>
      ),
    },
    {
      title: "Công thực tế",
      dataIndex: "so_ngay_cong_thuc_te",
      width: 150,
      align: "center" as const,
      render: (value: any, record: any) => (
        <Space direction="vertical" size={0} style={{ width: "100%" }}>
          <Text strong>{Number(value || 0).toFixed(1)}</Text>
          <Progress
            percent={Math.min(
              100,
              Math.round((Number(value || 0) / Math.max(1, Number(record.so_ngay_cong_chuan || period?.so_ngay_cong_chuan || 1))) * 100),
            )}
            size="small"
            showInfo={false}
          />
        </Space>
      ),
    },
    { title: "Nghỉ hưởng lương", dataIndex: "so_ngay_nghi_huong_luong", width: 140, align: "center" as const },
    { title: "Nghỉ không lương", dataIndex: "so_ngay_nghi_khong_luong", width: 150, align: "center" as const },
    { title: "Thai sản", dataIndex: "so_ngay_nghi_thai_san", width: 110, align: "center" as const },
    {
      title: "OT",
      dataIndex: "so_gio_ot_thuc_te",
      width: 90,
      align: "center" as const,
      render: (value: any) => <Text style={{ color: "#722ed1" }}>{Number(value || 0).toFixed(1)}h</Text>,
    },
    {
      title: "NV xác nhận",
      dataIndex: "xac_nhan_nhan_vien",
      width: 150,
      render: (value: string) => <AttendanceStatusBadge kind="xac-nhan" value={value} />,
    },
    {
      title: "TP xác nhận",
      dataIndex: "xac_nhan_truong_phong",
      width: 170,
      render: (value: string) => <AttendanceStatusBadge kind="xac-nhan" value={value} />,
    },
    {
      title: "Thao tác",
      fixed: "right" as const,
      width: 120,
      render: (_: any, record: any) => (
        <Button size="small" icon={<EyeOutlined />} onClick={() => openEmployeeDetail(record)}>
          Chi tiết
        </Button>
      ),
    },
  ];

  const dayColumns = [
    { title: "Ngày", dataIndex: "ngay", width: 120, render: dateText },
    { title: "Giờ vào", dataIndex: "gio_vao_dau_tien", width: 100, render: (v: any) => v || "--" },
    { title: "Giờ ra", dataIndex: "gio_ra_cuoi_cung", width: 100, render: (v: any) => v || "--" },
    { title: "Giờ làm", dataIndex: "so_gio_thuc_te", width: 90, align: "center" as const },
    { title: "Công", dataIndex: "gia_tri_ngay_cong", width: 90, align: "center" as const },
    { title: "Muộn (phút)", dataIndex: "so_phut_di_muon", width: 100, align: "center" as const },
    { title: "Sớm (phút)", dataIndex: "so_phut_ve_som", width: 100, align: "center" as const },
    { title: "OT", dataIndex: "so_gio_ot_thuc_te", width: 90, align: "center" as const },
    {
      title: "Trạng thái",
      dataIndex: "trang_thai",
      width: 160,
      render: (value: string) => <AttendanceStatusBadge kind="ngay-cong" value={value} />,
    },
    {
      title: "HR",
      width: 90,
      fixed: "right" as const,
      render: (_: any, record: any) => (
        <Button size="small" icon={<EditOutlined />} disabled={isClosed} onClick={() => openAdjustDay(record)}>
          Sửa
        </Button>
      ),
    },
  ];

  const requestColumns = [
    { title: "Ngày", dataIndex: "ngay", width: 120, render: dateText },
    { title: "Loại lỗi", dataIndex: "loai_loi", width: 160 },
    { title: "Lý do", dataIndex: "ly_do", ellipsis: true },
    {
      title: "Trạng thái",
      dataIndex: "trang_thai",
      width: 160,
      render: (value: string) => <AttendanceStatusBadge kind="don-bo-sung" value={value} />,
    },
  ];

  return (
    <div>
      {contextHolder}
      <Space direction="vertical" size={16} style={{ width: "100%" }}>
        <Row justify="space-between" align="middle" gutter={[16, 16]}>
          <Col>
            {period ? (
              <Space direction="vertical" size={4}>
                <Space wrap>
                  <Title level={5} style={{ margin: 0 }}>
                    Bảng công tháng {period.thang}/{period.nam}
                  </Title>
                  <AttendanceStatusBadge kind="ky-cong" value={period.trang_thai} />
                  {isOverdue && !isClosed && (
                    <Tag color="red" icon={<WarningOutlined />}>
                      Quá hạn
                    </Tag>
                  )}
                </Space>
                <Space wrap>
                  <Text type="secondary">Ngày công chuẩn: {period.so_ngay_cong_chuan ?? "--"}</Text>
                  <Text type="secondary">Ngày chốt: {period.ngay_chot_cong ?? "--"}</Text>
                  {pendingAdjustments > 0 && (
                    <a onClick={onGoToAdjustment}>
                      <Badge count={pendingAdjustments} /> đơn bổ sung công chờ xử lý
                    </a>
                  )}
                </Space>
              </Space>
            ) : (
              <Text type="secondary">Chưa có kỳ công nào — tạo kỳ công để bắt đầu.</Text>
            )}
          </Col>
          <Col>
            <Space wrap>
              <Input
                allowClear
                prefix={<SearchOutlined />}
                placeholder="Tìm nhân viên"
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                style={{ width: 200 }}
              />
              <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateOpen(true)}>
                Generate Attendance Sheet
              </Button>
              {isOpen && (
                <Button icon={<SyncOutlined />} loading={saving} onClick={handleProcessPeriod}>
                  Tính lại công
                </Button>
              )}
              {isOpen && (
                <Button
                  type="primary"
                  danger
                  icon={<LockOutlined />}
                  loading={saving}
                  onClick={handleClosePeriod}
                >
                  Lock Attendance
                </Button>
              )}
            </Space>
          </Col>
        </Row>

        {period && (
          <Row gutter={[16, 16]}>
            <Col xs={24} md={6}>
              <StatTile isDark={isDark} color="#2563eb" icon={<UserOutlined />} title="Nhân viên" value={stats.employees} />
            </Col>
            <Col xs={24} md={6}>
              <StatTile isDark={isDark} color="#0d9488" icon={<CheckCircleOutlined />} title="Tổng công" value={stats.totalWork} precision={1} />
            </Col>
            <Col xs={24} md={6}>
              <StatTile isDark={isDark} color="#d97706" icon={<ClockCircleOutlined />} title="OT" value={stats.ot} precision={1} suffix="h" />
            </Col>
            <Col xs={24} md={6}>
              <StatTile isDark={isDark} color="#dc2626" icon={<WarningOutlined />} title="Đi muộn" value={stats.late} suffix="lần" />
            </Col>
          </Row>
        )}

        <Card
          size="small"
          style={{ borderRadius: 18, border: `1px solid ${colors.border}`, background: colors.card }}
          title={
            <Space>
              <TeamOutlined /> Employee Confirmation <Badge count={filteredRows.length} showZero />
            </Space>
          }
        >
          <Table
            rowKey={(record) => record.id_bang_cong_thang || record.cccd_nv}
            loading={loading}
            dataSource={filteredRows}
            columns={employeeColumns}
            scroll={{ x: 1400 }}
            pagination={{ pageSize: 10, showSizeChanger: true }}
            locale={{ emptyText: <Empty description="Chưa có dữ liệu bảng công" /> }}
          />
        </Card>
      </Space>

      <Modal title="Generate Attendance Sheet" open={createOpen} onCancel={() => setCreateOpen(false)} footer={null} width={620}>
        <Form form={form} layout="vertical" onFinish={handleCreatePeriod}>
          <Alert
            type="info"
            showIcon
            message="Khi tạo kỳ công, hệ thống quét log ra/vào và tổng hợp các đơn đã duyệt để sinh bảng công tạm."
            style={{ marginBottom: 16 }}
          />
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="month" label="Tháng/Năm" rules={[{ required: true }]}>
                <DatePicker picker="month" format="MM/YYYY" style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="so_ngay_cong_chuan" label="Ngày công chuẩn" initialValue={22} rules={[{ required: true }]}>
                <InputNumber min={1} max={31} style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="ngay_chot_cong" label="Ngày chốt công" initialValue={25} rules={[{ required: true }]}>
                <InputNumber min={1} max={31} style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="ngay_bat_dau" label="Ngày bắt đầu">
                <DatePicker format="DD/MM/YYYY" style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="ghi_chu" label="Ghi chú">
                <TextArea rows={3} />
              </Form.Item>
            </Col>
          </Row>
          <Space style={{ width: "100%", justifyContent: "flex-end" }}>
            <Button onClick={() => setCreateOpen(false)}>Hủy</Button>
            <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={saving}>
              Tạo kỳ công
            </Button>
          </Space>
        </Form>
      </Modal>

      <Modal title="HR điều chỉnh ngày công" open={adjustOpen} onCancel={() => setAdjustOpen(false)} footer={null} width={720}>
        <Form form={adjustForm} layout="vertical" onFinish={handleAdjustDay}>
          <Alert type="warning" showIcon message="Mọi điều chỉnh phải có lý do để hệ thống lưu audit trail." style={{ marginBottom: 16 }} />
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="trang_thai" label="Trạng thái">
                <Select options={Object.entries(NGAY_CONG_LABEL).map(([value, label]) => ({ value, label }))} showSearch />
              </Form.Item>
            </Col>
            <Col span={6}><Form.Item name="gio_vao" label="Giờ vào"><Input placeholder="08:00" /></Form.Item></Col>
            <Col span={6}><Form.Item name="gio_ra" label="Giờ ra"><Input placeholder="17:00" /></Form.Item></Col>
            <Col span={6}><Form.Item name="so_gio" label="Giờ làm"><InputNumber min={0} step={0.5} style={{ width: "100%" }} /></Form.Item></Col>
            <Col span={6}><Form.Item name="cong" label="Ngày công"><InputNumber min={0} max={1} step={0.5} style={{ width: "100%" }} /></Form.Item></Col>
            <Col span={6}><Form.Item name="di_muon" label="Phút muộn"><InputNumber min={0} style={{ width: "100%" }} /></Form.Item></Col>
            <Col span={6}><Form.Item name="ve_som" label="Phút sớm"><InputNumber min={0} style={{ width: "100%" }} /></Form.Item></Col>
            <Col span={6}><Form.Item name="ot" label="Giờ OT"><InputNumber min={0} step={0.5} style={{ width: "100%" }} /></Form.Item></Col>
            <Col span={24}><Form.Item name="ghi_chu" label="Ghi chú"><TextArea rows={2} /></Form.Item></Col>
            <Col span={24}><Form.Item name="ly_do" label="Lý do điều chỉnh" rules={[{ required: true }]}><TextArea rows={3} /></Form.Item></Col>
          </Row>
          <Space style={{ width: "100%", justifyContent: "flex-end" }}>
            <Button onClick={() => setAdjustOpen(false)}>Hủy</Button>
            <Button type="primary" htmlType="submit" loading={saving}>Lưu điều chỉnh</Button>
          </Space>
        </Form>
      </Modal>

      <Drawer
        open={drawerOpen}
        width={920}
        title={
          <Space>
            <UserOutlined /> Chi tiết công{" "}
            {selectedEmployee && <Tag>{selectedEmployee.ten_nhan_vien || selectedEmployee.cccd_nv}</Tag>}
          </Space>
        }
        onClose={() => setDrawerOpen(false)}
      >
        {selectedEmployee && (
          <Space direction="vertical" size={16} style={{ width: "100%" }}>
            <Descriptions bordered size="small" column={2}>
              <Descriptions.Item label="Nhân viên">{selectedEmployee.ten_nhan_vien || selectedEmployee.cccd_nv}</Descriptions.Item>
              <Descriptions.Item label="Phòng ban">{selectedEmployee.ten_phong_ban || "--"}</Descriptions.Item>
              <Descriptions.Item label="Công thực tế">{selectedEmployee.so_ngay_cong_thuc_te || 0}</Descriptions.Item>
              <Descriptions.Item label="OT">{selectedEmployee.so_gio_ot_thuc_te || 0}h</Descriptions.Item>
            </Descriptions>
            <Tabs
              items={[
                {
                  key: "days",
                  label: (
                    <Space>
                      <CalendarOutlined /> Ngày công
                    </Space>
                  ),
                  children: (
                    <Table
                      rowKey={(record) => record.id_ngay_cong || record.ngay}
                      size="small"
                      loading={drawerLoading}
                      dataSource={employeeDays}
                      columns={dayColumns}
                      scroll={{ x: 1100 }}
                      pagination={{ pageSize: 10 }}
                    />
                  ),
                },
                {
                  key: "requests",
                  label: (
                    <Space>
                      <FileTextOutlined /> Đơn bổ sung
                    </Space>
                  ),
                  children: (
                    <Table
                      rowKey={(record) => record.id_don_bo_sung_cong || record.id}
                      size="small"
                      loading={drawerLoading}
                      dataSource={employeeRequests}
                      columns={requestColumns}
                      locale={{ emptyText: <Empty description="Chưa có đơn bổ sung công" /> }}
                    />
                  ),
                },
                {
                  key: "history",
                  label: (
                    <Space>
                      <HistoryOutlined /> Audit trail
                    </Space>
                  ),
                  children: employeeHistory.length ? (
                    <Timeline
                      items={employeeHistory.map((item) => ({
                        color: "blue",
                        children: (
                          <div>
                            <Text strong>{item.loai_dieu_chinh || "Điều chỉnh"}</Text>
                            <br />
                            <Text type="secondary">
                              {dateTimeText(item.thoi_gian_dieu_chinh)} · {item.cccd_nguoi_dieu_chinh || "--"}
                            </Text>
                            <div>{item.ly_do}</div>
                          </div>
                        ),
                      }))}
                    />
                  ) : (
                    <Empty description="Chưa có lịch sử điều chỉnh" />
                  ),
                },
              ]}
            />
          </Space>
        )}
      </Drawer>
    </div>
  );
}

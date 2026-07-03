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
  CheckCircleOutlined,
  ClockCircleOutlined,
  EditOutlined,
  EyeOutlined,
  FileTextOutlined,
  HistoryOutlined,
  LockOutlined,
  PlusOutlined,
  ReloadOutlined,
  SaveOutlined,
  SearchOutlined,
  SendOutlined,
  SyncOutlined,
  TeamOutlined,
  UserOutlined,
  WarningOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { AttendanceAPI } from "../../services/api.chamcong";

const { Title, Text } = Typography;
const { TextArea } = Input;

const PERIOD_LABEL: Record<string, string> = {
  DRAFT: "Nháp",
  WAITING_EMPLOYEE: "Chờ NV duyệt",
  WAITING_MANAGER: "Chờ TP duyệt",
  LOCKED: "Đã chốt",
};

const STATUS_LABEL: Record<string, string> = {
  DI_LAM: "Đi làm",
  DI_MUON: "Đi muộn",
  VE_SOM: "Về sớm",
  THIEU_CHECK_IN: "Thiếu check-in",
  THIEU_CHECK_OUT: "Thiếu check-out",
  CAN_XAC_NHAN: "Cần xác nhận",
  KHONG_XAC_NHAN_DUNG_HAN: "Quá hạn xác nhận",
  NGHI_HUONG_LUONG: "Nghỉ hưởng lương",
  NGHI_KHONG_LUONG: "Nghỉ không lương",
  NGHI_OM: "Nghỉ ốm",
  THAI_SAN: "Thai sản",
  CONG_TAC: "Công tác",
  KHONG_TINH_CONG: "Không tính công",
  CHO_XAC_NHAN: "Chờ xác nhận",
  DA_XAC_NHAN: "Đã xác nhận",
  CHO_TRUONG_PHONG_XAC_NHAN: "Chờ TP xác nhận",
  TRUONG_PHONG_DA_XAC_NHAN: "TP đã xác nhận",
  CHO_PHE_DUYET: "Chờ duyệt",
  DA_PHE_DUYET: "Đã duyệt",
  TU_CHOI: "Từ chối",
};

const STATUS_COLOR: Record<string, string> = {
  DRAFT: "gold",
  WAITING_EMPLOYEE: "orange",
  WAITING_MANAGER: "blue",
  LOCKED: "green",
  DI_LAM: "green",
  DI_MUON: "orange",
  VE_SOM: "orange",
  THIEU_CHECK_IN: "red",
  THIEU_CHECK_OUT: "red",
  CAN_XAC_NHAN: "gold",
  KHONG_XAC_NHAN_DUNG_HAN: "red",
  NGHI_HUONG_LUONG: "blue",
  NGHI_KHONG_LUONG: "volcano",
  NGHI_OM: "cyan",
  THAI_SAN: "purple",
  CONG_TAC: "purple",
  KHONG_TINH_CONG: "default",
  CHO_XAC_NHAN: "gold",
  DA_XAC_NHAN: "green",
  CHO_TRUONG_PHONG_XAC_NHAN: "gold",
  TRUONG_PHONG_DA_XAC_NHAN: "green",
  CHO_PHE_DUYET: "gold",
  DA_PHE_DUYET: "green",
  TU_CHOI: "red",
};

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

const normalizePeriodStatus = (status: string) => {
  const map: Record<string, string> = {
    OPEN: "DRAFT",
    DANG_MO: "DRAFT",
    CHO_NHAN_VIEN_XAC_NHAN: "WAITING_EMPLOYEE",
    CHO_XAC_NHAN: "WAITING_EMPLOYEE",
    CHO_TRUONG_PHONG_XAC_NHAN: "WAITING_MANAGER",
    CLOSED: "LOCKED",
    DA_CHOT: "LOCKED",
  };
  return map[status] || status || "DRAFT";
};

const normalizePeriod = (item: any) => ({
  ...item,
  id_ky_cong: item?.id_ky_cong ?? item?.id ?? item?.ma_ky_cong,
  thang: item?.thang ?? item?.month,
  nam: item?.nam ?? item?.year,
  trang_thai: normalizePeriodStatus(item?.trang_thai ?? item?.status),
  ngay_chot_cong: item?.ngay_chot_cong ?? item?.ngay_chot ?? item?.deadline_day,
  so_ngay_cong_chuan: item?.so_ngay_cong_chuan ?? item?.ngay_cong_chuan ?? item?.standard_days,
});

const normalizeDetail = (response: any, fallback?: any) => {
  const data = unwrap(response);
  const period = normalizePeriod(data?.ky_cong ?? data?.kyCong ?? data?.period ?? fallback ?? data ?? {});
  return {
    ...data,
    ...period,
    bang_cong_thang: toArray(data?.bang_cong_thang ?? data?.bangCongThang ?? data, [
      "bang_cong_thang",
      "bangCongThang",
      "monthlyRows",
    ]),
    ngay_cong: toArray(data?.ngay_cong ?? data?.ngayCong ?? data, ["ngay_cong", "ngayCong", "dailyRows"]),
    don_bo_sung: toArray(data?.don_bo_sung ?? data?.donBoSung ?? data, ["don_bo_sung", "donBoSung", "requests"]),
    lich_su_dieu_chinh: toArray(data?.lich_su_dieu_chinh ?? data?.lichSuDieuChinh ?? data, [
      "lich_su_dieu_chinh",
      "lichSuDieuChinh",
      "histories",
    ]),
  };
};

const dateText = (value: any) => (value ? dayjs(value).format("DD/MM/YYYY") : "--");
const dateTimeText = (value: any) => (value ? dayjs(value).format("DD/MM/YYYY HH:mm:ss") : "--");

const StatusTag = ({ value }: { value: string }) => (
  <Tag color={STATUS_COLOR[value] || "default"}>{PERIOD_LABEL[value] || STATUS_LABEL[value] || value || "--"}</Tag>
);

export default function BangChamCongHR() {
  const [periods, setPeriods] = useState<any[]>([]);
  const [detail, setDetail] = useState<any>(null);
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  const [selectedDay, setSelectedDay] = useState<any>(null);
  const [form] = Form.useForm();
  const [adjustForm] = Form.useForm();

  const currentPeriod = detail || periods.find((item) => item.id_ky_cong === selectedId);
  const monthlyRows = detail?.bang_cong_thang || [];
  const dayRows = detail?.ngay_cong || [];
  const requests = detail?.don_bo_sung || [];
  const histories = detail?.lich_su_dieu_chinh || [];

  const isDraft = currentPeriod?.trang_thai === "DRAFT";
  const isWaitingEmployee = currentPeriod?.trang_thai === "WAITING_EMPLOYEE";
  const isWaitingManager = currentPeriod?.trang_thai === "WAITING_MANAGER";
  const isLocked = currentPeriod?.trang_thai === "LOCKED";
  const isOverdue = currentPeriod?.ngay_chot_cong ? dayjs().date() > Number(currentPeriod.ngay_chot_cong) : false;
  const canEdit = isDraft || isWaitingEmployee;
  const canClose = isWaitingManager || isOverdue;

  const stats = useMemo(() => {
    const employees = monthlyRows.length;
    const employeeConfirmed = monthlyRows.filter((item: any) => item.xac_nhan_nhan_vien === "DA_XAC_NHAN").length;
    const managerConfirmed = monthlyRows.filter((item: any) => item.xac_nhan_truong_phong === "TRUONG_PHONG_DA_XAC_NHAN").length;
    return {
      employees,
      totalWork: monthlyRows.reduce((sum: number, item: any) => sum + Number(item.so_ngay_cong_thuc_te || 0), 0),
      ot: monthlyRows.reduce((sum: number, item: any) => sum + Number(item.so_gio_ot_thuc_te || 0), 0),
      late: monthlyRows.reduce((sum: number, item: any) => sum + Number(item.so_lan_di_muon || 0), 0),
      employeeConfirmed,
      managerConfirmed,
      pendingRequests: requests.filter((item: any) => item.trang_thai === "CHO_PHE_DUYET").length,
    };
  }, [monthlyRows, requests]);

  const filteredRows = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return monthlyRows;
    return monthlyRows.filter((item: any) =>
      [item.ten_nhan_vien, item.cccd_nv, item.ten_phong_ban, item.ten_chuc_vu].some((value) =>
        String(value || "").toLowerCase().includes(q)
      )
    );
  }, [keyword, monthlyRows]);

  const loadPeriods = async () => {
    setLoading(true);
    try {
      const response = await AttendanceAPI.listKyCong();
      const rows = toArray(response, ["ky_cong", "kyCong", "periods"]).map(normalizePeriod);
      setPeriods(rows);
      const nextId = rows.some((item: any) => item.id_ky_cong === selectedId) ? selectedId : rows[0]?.id_ky_cong || "";
      setSelectedId(nextId);
      if (!nextId) setDetail(null);
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Không tải được danh sách kỳ công");
      setPeriods([]);
      setDetail(null);
    } finally {
      setLoading(false);
    }
  };

  const loadDetail = async (id = selectedId) => {
    if (!id) return;
    setLoading(true);
    try {
      const fallback = periods.find((item) => item.id_ky_cong === id);
      const response = await AttendanceAPI.getKyCongDetail(id);
      setDetail(normalizeDetail(response, fallback));
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Không tải được chi tiết bảng công");
      setDetail(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPeriods();
  }, []);

  useEffect(() => {
    loadDetail(selectedId);
  }, [selectedId]);

  const handleCreatePeriod = async (values: any) => {
    setSaving(true);
    try {
      const month = dayjs(values.month);
      await AttendanceAPI.createKyCong({
        thang: month.month() + 1,
        nam: month.year(),
        so_ngay_cong_chuan: values.so_ngay_cong_chuan,
        ngay_chot_cong: values.ngay_chot_cong,
        ngay_bat_dau: values.ngay_bat_dau ? dayjs(values.ngay_bat_dau).format("YYYY-MM-DD") : undefined,
        ghi_chu: values.ghi_chu,
      });
      message.success("Đã tạo kỳ công và quét log chấm công");
      setCreateOpen(false);
      form.resetFields();
      await loadPeriods();
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Không tạo được kỳ công");
    } finally {
      setSaving(false);
    }
  };

  const handleProcessPeriod = async () => {
    if (!selectedId) return;
    setSaving(true);
    try {
      await AttendanceAPI.processKyCong(selectedId);
      message.success(isDraft ? "Đã gửi bảng công công khai" : "Đã tính lại ngày công");
      await loadDetail(selectedId);
      await loadPeriods();
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Không xử lý được kỳ công");
    } finally {
      setSaving(false);
    }
  };

  const handleClosePeriod = () => {
    Modal.confirm({
      title: `Chốt bảng công tháng ${currentPeriod?.thang}/${currentPeriod?.nam}?`,
      content: (
        <Space direction="vertical" style={{ width: "100%" }}>
          <Alert
            type="warning"
            showIcon
            message="Sau khi chốt, bảng công chuyển sang Locked và nhân viên không được khiếu nại thêm."
          />
          <Text>Nhân viên xác nhận: {stats.employeeConfirmed}/{stats.employees}</Text>
          <Text>Trưởng phòng xác nhận: {stats.managerConfirmed}/{stats.employees}</Text>
          {stats.pendingRequests > 0 && <Text type="warning">Còn {stats.pendingRequests} đơn bổ sung chờ xử lý.</Text>}
          {isOverdue && <Tag color="red">Đã quá hạn, HR được quyền chốt theo dữ liệu hiện tại</Tag>}
        </Space>
      ),
      okText: "Chốt bảng công",
      okButtonProps: { danger: true },
      onOk: async () => {
        setSaving(true);
        try {
          await AttendanceAPI.closeKyCong(selectedId);
          message.success("Đã chốt bảng công");
          await loadDetail(selectedId);
          await loadPeriods();
        } catch (error: any) {
          message.error(error?.response?.data?.message || "Không chốt được bảng công");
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
        gio_vao: values.gio_vao,
        gio_ra: values.gio_ra,
        so_gio: values.so_gio,
        cong: values.cong,
        di_muon: values.di_muon,
        ve_som: values.ve_som,
        ot: values.ot,
        ghi_chu: values.ghi_chu,
        ly_do: values.ly_do,
      });
      message.success("Đã lưu điều chỉnh và ghi audit trail");
      setAdjustOpen(false);
      adjustForm.resetFields();
      await loadDetail(selectedId);
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Không điều chỉnh được ngày công");
    } finally {
      setSaving(false);
    }
  };

  const openEmployeeDetail = (record: any) => {
    setSelectedEmployee(record);
    setDrawerOpen(true);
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
      width: 130,
      align: "center" as const,
      render: (value: any, record: any) => (
        <Space direction="vertical" size={0}>
          <Text strong>{Number(value || 0).toFixed(1)}</Text>
          <Progress
            percent={Math.min(100, Math.round((Number(value || 0) / Math.max(1, Number(record.so_ngay_cong_chuan || currentPeriod?.so_ngay_cong_chuan || 1))) * 100))}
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
      render: (value: string) => <StatusTag value={value} />,
    },
    {
      title: "TP xác nhận",
      dataIndex: "xac_nhan_truong_phong",
      width: 170,
      render: (value: string) => <StatusTag value={value} />,
    },
    {
      title: "Trạng thái",
      dataIndex: "trang_thai",
      width: 150,
      render: (value: string) => <StatusTag value={value} />,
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
    { title: "Giờ vào", dataIndex: "gio_vao_dau_tien", width: 100 },
    { title: "Giờ ra", dataIndex: "gio_ra_cuoi_cung", width: 100 },
    { title: "Giờ làm", dataIndex: "so_gio_thuc_te", width: 90, align: "center" as const },
    { title: "Công", dataIndex: "gia_tri_ngay_cong", width: 90, align: "center" as const },
    { title: "Muộn", dataIndex: "so_phut_di_muon", width: 90, align: "center" as const },
    { title: "Sớm", dataIndex: "so_phut_ve_som", width: 90, align: "center" as const },
    { title: "OT", dataIndex: "so_gio_ot_thuc_te", width: 90, align: "center" as const },
    { title: "Trạng thái", dataIndex: "trang_thai", width: 160, render: (value: string) => <StatusTag value={value} /> },
    {
      title: "HR",
      width: 100,
      fixed: "right" as const,
      render: (_: any, record: any) => (
        <Button size="small" icon={<EditOutlined />} disabled={!canEdit} onClick={() => openAdjustDay(record)}>
          Sửa
        </Button>
      ),
    },
  ];

  const requestColumns = [
    { title: "Nhân viên", dataIndex: "ten_nhan_vien", width: 180 },
    { title: "Ngày", dataIndex: "ngay", width: 120, render: dateText },
    { title: "Loại đơn", dataIndex: "loai", width: 180 },
    { title: "Lý do", dataIndex: "ly_do", ellipsis: true },
    { title: "Trạng thái", dataIndex: "trang_thai", width: 140, render: (value: string) => <StatusTag value={value} /> },
  ];

  return (
    <div style={{ padding: 24, background: "#f5f7fb", minHeight: "100vh" }}>
      <Card style={{ borderRadius: 8, marginBottom: 16 }}>
        <Row justify="space-between" align="middle" gutter={[16, 16]}>
          <Col>
            <Title level={4} style={{ margin: 0 }}>
              <FileTextOutlined style={{ color: "#1890ff", marginRight: 8 }} />
              Quản lý bảng công
            </Title>
            <Text type="secondary">Log chấm công + đơn đã duyệt + quyết định nhân sự = bảng công cuối tháng</Text>
          </Col>
          <Col>
            <Space wrap>
              <Button icon={<ReloadOutlined />} onClick={() => loadDetail(selectedId)} loading={loading}>
                Làm mới
              </Button>
              <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateOpen(true)}>
                Tạo kỳ công
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      <Card style={{ borderRadius: 8, marginBottom: 16 }}>
        <Space wrap>
          {periods.map((item) => (
            <Button
              key={item.id_ky_cong}
              type={item.id_ky_cong === selectedId ? "primary" : "default"}
              onClick={() => setSelectedId(item.id_ky_cong)}
            >
              Tháng {item.thang}/{item.nam} <StatusTag value={item.trang_thai} />
            </Button>
          ))}
          {periods.length === 0 && <Empty description="Chưa có kỳ công" image={Empty.PRESENTED_IMAGE_SIMPLE} />}
        </Space>
      </Card>

      {currentPeriod && (
        <Card style={{ borderRadius: 8, marginBottom: 16 }}>
          <Row justify="space-between" align="middle" gutter={[16, 16]}>
            <Col xs={24} lg={14}>
              <Space direction="vertical" size={8}>
                <Space wrap>
                  <Title level={5} style={{ margin: 0 }}>
                    Bảng công tháng {currentPeriod.thang}/{currentPeriod.nam}
                  </Title>
                  <StatusTag value={currentPeriod.trang_thai} />
                  {isOverdue && !isLocked && <Tag color="red" icon={<WarningOutlined />}>Quá hạn</Tag>}
                </Space>
                <Space wrap>
                  <Text>Ngày công chuẩn: {currentPeriod.so_ngay_cong_chuan || "--"}</Text>
                  <Text>Ngày chốt: {currentPeriod.ngay_chot_cong || "--"}</Text>
                  <Text>Đơn bổ sung chờ xử lý: {stats.pendingRequests}</Text>
                </Space>
              </Space>
            </Col>
            <Col xs={24} lg={10} style={{ textAlign: "right" }}>
              <Space wrap>
                <Input
                  allowClear
                  prefix={<SearchOutlined />}
                  placeholder="Tìm nhân viên"
                  value={keyword}
                  onChange={(event) => setKeyword(event.target.value)}
                  style={{ width: 220 }}
                />
                {canEdit && (
                  <Button icon={<SyncOutlined />} loading={saving} onClick={handleProcessPeriod}>
                    Tính lại công
                  </Button>
                )}
                {isDraft && (
                  <Button type="primary" icon={<SendOutlined />} loading={saving} onClick={handleProcessPeriod}>
                    Gửi bảng công
                  </Button>
                )}
                {canClose && !isLocked && (
                  <Button type="primary" danger icon={<LockOutlined />} loading={saving} onClick={handleClosePeriod}>
                    Chốt bảng công
                  </Button>
                )}
              </Space>
            </Col>
          </Row>
        </Card>
      )}

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} md={6}><Card><Statistic title="Nhân viên" value={stats.employees} prefix={<UserOutlined />} /></Card></Col>
        <Col xs={24} md={6}><Card><Statistic title="Tổng công" value={stats.totalWork} precision={1} prefix={<CheckCircleOutlined />} /></Card></Col>
        <Col xs={24} md={6}><Card><Statistic title="OT" value={stats.ot} precision={1} suffix="h" prefix={<ClockCircleOutlined />} /></Card></Col>
        <Col xs={24} md={6}><Card><Statistic title="Đi muộn" value={stats.late} suffix="lần" prefix={<WarningOutlined />} /></Card></Col>
      </Row>

      <Card
        title={<Space><TeamOutlined /> Danh sách nhân viên <Badge count={filteredRows.length} showZero /></Space>}
        style={{ borderRadius: 8 }}
      >
        <Table
          rowKey={(record) => record.id_bang_cong_thang || record.cccd_nv}
          loading={loading}
          dataSource={filteredRows}
          columns={employeeColumns}
          scroll={{ x: 1500 }}
          pagination={{ pageSize: 10, showSizeChanger: true }}
        />
      </Card>

      <Modal
        title="Tạo kỳ công mới"
        open={createOpen}
        onCancel={() => setCreateOpen(false)}
        footer={null}
        width={620}
      >
        <Form form={form} layout="vertical" onFinish={handleCreatePeriod}>
          <Alert
            type="info"
            showIcon
            message="Khi tạo kỳ công, backend quét log ra/vào và tổng hợp các đơn đã duyệt để sinh bảng công tạm."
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
            <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={saving}>Tạo kỳ công</Button>
          </Space>
        </Form>
      </Modal>

      <Modal title="HR điều chỉnh ngày công" open={adjustOpen} onCancel={() => setAdjustOpen(false)} footer={null} width={720}>
        <Form form={adjustForm} layout="vertical" onFinish={handleAdjustDay}>
          <Alert
            type="warning"
            showIcon
            message="Mọi điều chỉnh phải có lý do để backend lưu audit trail."
            style={{ marginBottom: 16 }}
          />
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="trang_thai" label="Trạng thái">
                <Select
                  options={Object.entries(STATUS_LABEL).map(([value, label]) => ({ value, label }))}
                  showSearch
                />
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
        title={<Space><UserOutlined /> Chi tiết công {selectedEmployee && <Tag>{selectedEmployee.ten_nhan_vien || selectedEmployee.cccd_nv}</Tag>}</Space>}
        onClose={() => setDrawerOpen(false)}
      >
        {selectedEmployee && (
          <Space direction="vertical" size={16} style={{ width: "100%" }}>
            <Descriptions bordered size="small" column={3}>
              <Descriptions.Item label="Nhân viên">{selectedEmployee.ten_nhan_vien || selectedEmployee.cccd_nv}</Descriptions.Item>
              <Descriptions.Item label="Phòng ban">{selectedEmployee.ten_phong_ban || "--"}</Descriptions.Item>
              <Descriptions.Item label="Chức vụ">{selectedEmployee.ten_chuc_vu || "--"}</Descriptions.Item>
              <Descriptions.Item label="Công thực tế">{selectedEmployee.so_ngay_cong_thuc_te || 0}</Descriptions.Item>
              <Descriptions.Item label="OT">{selectedEmployee.so_gio_ot_thuc_te || 0}h</Descriptions.Item>
              <Descriptions.Item label="Trạng thái"><StatusTag value={selectedEmployee.trang_thai} /></Descriptions.Item>
            </Descriptions>
            <Tabs
              items={[
                {
                  key: "days",
                  label: <Space><CalendarOutlined /> Ngày công</Space>,
                  children: (
                    <Table
                      rowKey={(record) => record.id_ngay_cong || record.ngay}
                      size="small"
                      dataSource={dayRows.filter((item: any) => item.cccd_nv === selectedEmployee.cccd_nv)}
                      columns={dayColumns}
                      scroll={{ x: 1100 }}
                    />
                  ),
                },
                {
                  key: "requests",
                  label: <Space><FileTextOutlined /> Đơn bổ sung</Space>,
                  children: (
                    <Table
                      rowKey={(record) => record.id_don || record.id}
                      size="small"
                      dataSource={requests.filter((item: any) => item.cccd_nv === selectedEmployee.cccd_nv)}
                      columns={requestColumns}
                    />
                  ),
                },
                {
                  key: "history",
                  label: <Space><HistoryOutlined /> Audit trail</Space>,
                  children: histories.length ? (
                    <Timeline
                      items={histories.map((item: any) => ({
                        color: "blue",
                        children: (
                          <div>
                            <Text strong>{item.hanh_dong || item.action}</Text>
                            <br />
                            <Text type="secondary">{dateTimeText(item.thoi_gian || item.created_at)} · {item.nguoi_thuc_hien || item.actor || "--"}</Text>
                            <div>{item.chi_tiet || item.ly_do || item.note}</div>
                          </div>
                        ),
                      }))}
                    />
                  ) : (
                    <Empty description="Chưa có lịch sử" />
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

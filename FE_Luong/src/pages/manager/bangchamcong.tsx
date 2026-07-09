import { CheckOutlined, ClockCircleOutlined, CloseOutlined, ExclamationCircleOutlined, FileTextOutlined, PlusOutlined, ReloadOutlined, SearchOutlined, TeamOutlined } from "@ant-design/icons";
import { Alert, Button, Card, Col, DatePicker, Descriptions, Drawer, Empty, Form, Input, Modal, Row, Select, Space, Table, Tabs, Tag, Typography, notification } from "antd";
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import FormModalLayout from "../../components/common/bocucmodalbieumau";
import PageHeader from "../../components/common/PageHeader";
import StatTile from "../../components/common/StatTile";
import EmptyState from "../../components/common/EmptyState";
import { useTheme } from "../../context/giaodiencontext";
import { AttendanceAPI } from "../../services/api.chamcong";
import { AttendanceStatusBadge } from "../../components/attendance/statusMaps";

const { Text } = Typography;

const statusColor: Record<string, string> = {
  DI_LAM: "green",
  DI_MUON: "orange",
  VE_SOM: "orange",
  THIEU_CHECK_IN: "red",
  THIEU_CHECK_OUT: "red",
  NGHI_HUONG_LUONG: "blue",
  NGHI_KHONG_LUONG: "volcano",
  NGHI_OM: "cyan",
  NGHI_THAI_SAN: "purple",
  WFH: "geekblue",
  CONG_TAC: "purple",
  CONG_TAC_NUA_NGAY: "purple",
  NGHI_THAI_SAN_NUA_NGAY_CO_LAM: "purple",
  NGHI_THAI_SAN_NUA_NGAY: "purple",
  NGHI_OM_NUA_NGAY_CO_LAM: "cyan",
  NGHI_OM_NUA_NGAY: "cyan",
  NGHI_KHONG_LUONG_NUA_NGAY_CO_LAM: "volcano",
  NGHI_KHONG_LUONG_NUA_NGAY: "volcano",
  NGHI_LE_CO_OT: "blue",
  NGHI_LE_CO_MAT_KHONG_OT: "blue",
  NGHI_CO_OT: "green",
  NGHI_CO_MAT_KHONG_OT: "green",
  NGHI_CUOI_TUAN: "default",
  NGHI_LE: "default",
  CAN_XAC_NHAN: "gold",
  KHONG_XAC_NHAN_DUNG_HAN: "red",
  NGHI_NUA_NGAY_CO_LAM: "cyan",
  NGHI_NUA_NGAY_CAN_XAC_NHAN: "gold",
  KHONG_TINH_CONG: "default",
  PENDING: "gold",
  APPROVED: "green",
  HR_ADJUSTED: "purple",
  REJECTED: "red",
  CHO_XAC_NHAN: "gold",
  DA_XAC_NHAN: "green",
  CO_YEU_CAU_BO_SUNG: "red",
  CHO_TRUONG_PHONG_XAC_NHAN: "gold",
  TRUONG_PHONG_DA_XAC_NHAN: "green",
};

const fmtDate = (value?: string) => value ? dayjs(value).format("DD/MM/YYYY") : "--";
const monthTitle = (filters: { thang: number; nam: number }) => `tháng ${filters.thang}/${filters.nam}`;
const normalizeCccd = (value?: string | number) => String(value || "").trim();

export default function ManagerAttendancePage() {
  const { isDark } = useTheme();
  const [form] = Form.useForm();
  const [otForm] = Form.useForm();
  const [details, setDetails] = useState<any[]>([]);
  const [monthlyRows, setMonthlyRows] = useState<any[]>([]);
  const [periods, setPeriods] = useState<any[]>([]);
  const [amendments, setAmendments] = useState<any[]>([]);
  const [otItems, setOtItems] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("monthly");
  const [detailOpen, setDetailOpen] = useState(false);
  const [resolveOpen, setResolveOpen] = useState(false);
  const [otOpen, setOtOpen] = useState(false);
  const [filters, setFilters] = useState({ thang: new Date().getMonth() + 1, nam: new Date().getFullYear(), q: "" });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notificationApi, contextHolder] = notification.useNotification();

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
  };

  const idKyCong = `${filters.nam}-${String(filters.thang).padStart(2, "0")}`;
  const currentPeriod = periods.find((item) => item.id_ky_cong === idKyCong);
  const filteredDetails = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    if (!q) return details;
    return details.filter((item) => [item.ten_nhan_vien, item.cccd_nv, item.ten_phong_ban, item.trang_thai].some((v) => String(v || "").toLowerCase().includes(q)));
  }, [details, filters.q]);

  const filteredAmendments = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    if (!q) return amendments;
    return amendments.filter((item) => [item.nhan_vien?.ho_ten, item.cccd_nv, item.loai_loi, item.trang_thai, item.ly_do].some((v) => String(v || "").toLowerCase().includes(q)));
  }, [amendments, filters.q]);

  const filteredOtItems = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    if (!q) return otItems;
    return otItems.filter((item) => [item.nhan_vien?.ho_ten, item.cccd_nv, item.ly_do, item.trang_thai, item.phan_hoi].some((v) => String(v || "").toLowerCase().includes(q)));
  }, [otItems, filters.q]);

  const selectedDay = useMemo(() => {
    if (!selected?.ngay || !selected?.cccd_nv) return null;
    const dayKey = dayjs(selected.ngay).format("YYYY-MM-DD");
    return details.find((item) => normalizeCccd(item.cccd_nv) === normalizeCccd(selected.cccd_nv) && dayjs(item.ngay).format("YYYY-MM-DD") === dayKey);
  }, [selected, details]);

  const stats = useMemo(() => ({
    employees: monthlyRows.length,
    missing: details.filter((item) => ["THIEU_CHECK_IN", "THIEU_CHECK_OUT"].includes(item.trang_thai)).length,
    pending: amendments.filter((item) => item.trang_thai === "PENDING").length,
    pendingOt: otItems.filter((item) => item.trang_thai === "PENDING").length,
    late: details.filter((item) => Number(item.so_phut_di_muon || 0) > 0).length,
    employeeConfirmed: monthlyRows.filter((item) => item.xac_nhan_nhan_vien === "DA_XAC_NHAN").length,
    managerConfirmed: monthlyRows.filter((item) => item.xac_nhan_truong_phong === "TRUONG_PHONG_DA_XAC_NHAN").length,
  }), [details, monthlyRows, amendments, otItems]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [periodRes, detailRes, amendmentRes, otRes] = await Promise.all([
        AttendanceAPI.listKyCong(),
        AttendanceAPI.getManagerAttendance({ id_ky_cong: idKyCong }),
        AttendanceAPI.getManagerNgoaiLe({ id_ky_cong: idKyCong }),
        AttendanceAPI.getManagerDonOt(),
      ]);
      setPeriods(periodRes.data?.data || []);
      setMonthlyRows(detailRes.data?.data?.bang_cong_thang || []);
      setDetails(detailRes.data?.data?.ngay_cong || []);
      setAmendments(amendmentRes.data?.data || []);
      setOtItems(otRes.data?.data || []);
    } catch (error: any) {
      notificationApi.error({ message: "Không tải được dữ liệu chấm công", description: error.response?.data?.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, [filters.thang, filters.nam]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      void fetchData();
    }, 5000);
    return () => window.clearInterval(timer);
  }, [filters.thang, filters.nam]);

  const openRequestDetail = (record: any) => {
    setSelected(record);
    setDetailOpen(true);
  };

  const openResolve = (record: any, status: "RESOLVED" | "REJECTED") => {
    setSelected(record);
    form.resetFields();
    form.setFieldsValue({ trang_thai: status });
    setResolveOpen(true);
  };

  const confirmDepartment = () => {
    Modal.confirm({
      title: `Xác nhận bảng công phòng ban ${monthTitle(filters)}?`,
      content: "Trước ngày chốt, tất cả nhân viên phải xác nhận. Vào hoặc sau ngày chốt, nhân viên chưa xác nhận sẽ được ghi nhận KHÔNG XÁC NHẬN ĐÚNG HẠN.",
      okText: "Xác nhận phòng ban",
      cancelText: "Kiểm tra lại",
      onOk: async () => {
        setSaving(true);
        try {
          await AttendanceAPI.managerConfirmDepartment(idKyCong);
          notificationApi.success({ message: "Đã xác nhận bảng công phòng ban" });
          await fetchData();
        } catch (error: any) {
          notificationApi.error({ message: "Không xác nhận được bảng công phòng ban", description: error.response?.data?.message });
        } finally {
          setSaving(false);
        }
      },
    });
  };

  const openResolveOt = (record: any, status: "APPROVED" | "REJECTED") => {
    setSelected({ ...record, requestType: "OT" });
    form.resetFields();
    form.setFieldsValue({ trang_thai: status });
    setResolveOpen(true);
  };

  const submitResolve = async (values: any) => {
    if (!selected) return;
    setSaving(true);
    try {
      if (selected.requestType === "OT") {
        await AttendanceAPI.resolveOt(selected.id_don_ot, values);
      } else {
        await AttendanceAPI.resolveNgoaiLe(selected.id_don_bo_sung_cong, values);
      }
      notificationApi.success({
        message: selected.requestType === "OT" ? "Đã xử lý đơn OT" : "Đã xử lý yêu cầu bổ sung công",
        description: selected.requestType === "OT" ? "Hệ thống sẽ đối chiếu OT với log thực tế khi tổng hợp công." : "Nếu duyệt, đơn sẽ chuyển sang HR để điều chỉnh ngày công và lưu lịch sử.",
      });
      setResolveOpen(false);
      setDetailOpen(false);
      await fetchData();
    } catch (error: any) {
      notificationApi.error({ message: "Không xử lý được yêu cầu", description: error.response?.data?.message });
    } finally {
      setSaving(false);
    }
  };

  const submitCreateOt = async (values: any) => {
    setSaving(true);
    try {
      await AttendanceAPI.createOt({
        ngay: dayjs(values.ngay).format("YYYY-MM-DD"),
        gio_bat_dau: values.gio_bat_dau,
        gio_ket_thuc: values.gio_ket_thuc,
        ly_do: values.ly_do,
      });
      notificationApi.success({
        message: "Đã gửi đơn OT lên Ban giám đốc",
        description: "Vì tài khoản là trưởng phòng, đơn OT sẽ chờ Ban giám đốc duyệt trước khi tính vào công.",
      });
      setOtOpen(false);
      otForm.resetFields();
    } catch (error: any) {
      notificationApi.error({ message: "Không tạo được đơn OT", description: error.response?.data?.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      {contextHolder}
      <Space direction="vertical" size={16} style={{ width: "100%" }}>
        <PageHeader
          isDark={isDark}
          icon={<TeamOutlined />}
          title="Bảng công phòng ban"
          subtitle="Xem xét, duyệt bổ sung công và đơn OT cho phòng ban."
          extra={
            <Space wrap>
              <Tag color="blue">{monthTitle(filters)}</Tag>
              <Tag>{monthlyRows.length} nhân viên</Tag>
              <Tag color={stats.pending ? "gold" : "default"}>{stats.pending} yêu cầu chờ duyệt</Tag>
              <Tag color={stats.pendingOt ? "purple" : "default"}>{stats.pendingOt} đơn OT chờ duyệt</Tag>
              <DatePicker
                picker="month"
                value={dayjs(`${filters.nam}-${String(filters.thang).padStart(2, "0")}-01`)}
                format="MM/YYYY"
                onChange={(value) => value && setFilters((p) => ({ ...p, thang: value.month() + 1, nam: value.year() }))}
              />
              <Input prefix={<SearchOutlined />} placeholder="Tìm nhân viên/yêu cầu" value={filters.q} onChange={(e) => setFilters((p) => ({ ...p, q: e.target.value }))} />
              <Button
                danger={stats.pending > 0}
                icon={<SearchOutlined />}
                onClick={() => setActiveTab("requests")}
              >
                Bổ sung công nhân viên ({stats.pending})
              </Button>
              <Button type="primary" icon={<PlusOutlined />} onClick={() => setOtOpen(true)}>Đăng ký OT của tôi</Button>
              <Button
                type="primary"
                icon={<CheckOutlined />}
                loading={saving}
                disabled={!monthlyRows.length || currentPeriod?.trang_thai !== "OPEN" || stats.managerConfirmed === monthlyRows.length}
                onClick={confirmDepartment}
              >
                Xác nhận bảng công phòng ban
              </Button>
              <Button icon={<ReloadOutlined />} loading={loading} onClick={fetchData}>Tải lại</Button>
            </Space>
          }
        />

        {currentPeriod?.trang_thai === "CHUA_MO" && (
          <Card style={{ borderRadius: 18, borderColor: colors.border, background: colors.card }}>
            <Alert type="info" showIcon message="Kỳ công chưa mở" description="Trưởng phòng chỉ được xem kỳ dự kiến; chưa thể xử lý đơn hoặc xác nhận phòng ban." />
          </Card>
        )}

        <Row gutter={[16, 16]}>
          <Col xs={24} md={12} lg={8}><StatTile isDark={isDark} color="#2563eb" icon={<TeamOutlined />} title="Nhân viên trong phòng" value={monthlyRows.length} /></Col>
          <Col xs={24} md={12} lg={8}><StatTile isDark={isDark} color="#0d9488" icon={<ExclamationCircleOutlined />} title="Ngày thiếu log" value={stats.missing} /></Col>
          <Col xs={24} md={12} lg={8}><StatTile isDark={isDark} color="#7c3aed" icon={<FileTextOutlined />} title="Yêu cầu cần duyệt" value={stats.pending} /></Col>
          <Col xs={24} md={12} lg={8}><StatTile isDark={isDark} color="#d97706" icon={<ClockCircleOutlined />} title="Đơn OT cần duyệt" value={stats.pendingOt} /></Col>
          <Col xs={24} md={12} lg={8}><StatTile isDark={isDark} color="#16a34a" icon={<ClockCircleOutlined />} title="Ngày đi muộn" value={stats.late} /></Col>
          <Col xs={24} md={12} lg={8}><StatTile isDark={isDark} color="#dc2626" icon={<CheckOutlined />} title="Nhân viên đã xác nhận" value={`${stats.employeeConfirmed}/${stats.employees}`} /></Col>
          <Col xs={24} md={12} lg={8}><StatTile isDark={isDark} color="#2563eb" icon={<CheckOutlined />} title="Đã được trưởng phòng xác nhận" value={`${stats.managerConfirmed}/${stats.employees}`} /></Col>
        </Row>

        <Card style={{ borderRadius: 18, background: colors.card, borderColor: colors.border }}>
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={[
              {
                key: "monthly",
                label: "Xác nhận bảng công",
                children: (
                  <Table
                    rowKey="id_bang_cong_thang"
                    loading={loading}
                    dataSource={monthlyRows}
                    pagination={{ pageSize: 10 }}
                    scroll={{ x: 1250 }}
                    locale={{ emptyText: <Empty description={`Chưa có bảng công phòng ban ${monthTitle(filters)}`} /> }}
                    columns={[
                      { title: "Nhân viên", fixed: "left", width: 210, render: (_: any, r: any) => <Space direction="vertical" size={0}><Text strong>{r.ten_nhan_vien || r.cccd_nv}</Text><Text type="secondary">{r.ten_chuc_vu || "--"}</Text></Space> },
                      { title: "Công", dataIndex: "so_ngay_cong_thuc_te", align: "center", width: 80 },
                      { title: "Công chuẩn", dataIndex: "so_ngay_cong_chuan", align: "center", width: 100 },
                      { title: "OT", dataIndex: "so_gio_ot_thuc_te", align: "center", width: 80, render: (v) => `${v || 0}h` },
                      { title: "Đi muộn", width: 130, render: (_: any, r: any) => `${r.so_lan_di_muon || 0} lần / ${r.tong_phut_di_muon || 0} phút` },
                      { title: "NV xác nhận", dataIndex: "xac_nhan_nhan_vien", width: 190, render: (v) => <Tag color={statusColor[v]}>{v}</Tag> },
                      { title: "Ngày NV xác nhận", dataIndex: "ngay_xac_nhan_nhan_vien", width: 160, render: (v) => v ? dayjs(v).format("DD/MM/YYYY HH:mm") : "--" },
                      { title: "TP xác nhận", dataIndex: "xac_nhan_truong_phong", width: 220, render: (v) => <Tag color={statusColor[v]}>{v}</Tag> },
                    ]}
                  />
                ),
              },
              {
                key: "requests",
                label: (
                  <Space size={8}>
                    <span>Bổ sung công nhân viên</span>
                    <Tag color={stats.pending ? "gold" : "default"}>{stats.pending}</Tag>
                  </Space>
                ),
                children: (
                  <Table
                    rowKey="id_don_bo_sung_cong"
                    loading={loading}
                    dataSource={filteredAmendments}
                    pagination={{ pageSize: 8 }}
                    scroll={{ x: 980 }}
                    locale={{ emptyText: <EmptyState message={monthlyRows.length === 0 ? "Chưa có bảng công phòng ban" : `Không có yêu cầu bổ sung công ${monthTitle(filters)}`} /> }}
                    columns={[
                      { title: "Nhân viên", fixed: "left", width: 180, render: (_: any, r: any) => <Button type="link" style={{ padding: 0, height: "auto" }} onClick={() => openRequestDetail(r)}>{r.nhan_vien?.ho_ten || r.cccd_nv}</Button> },
                      { title: "Ngày", dataIndex: "ngay", width: 110, render: fmtDate },
                      { title: "Lỗi", dataIndex: "loai_loi", width: 145, render: (v) => <Tag color="red">{v}</Tag> },
                      { title: "Giờ đề xuất", width: 150, render: (_: any, r: any) => [r.gio_vao_de_xuat, r.gio_ra_de_xuat].filter(Boolean).join(" - ") || r.gio_de_xuat || "--" },
                      { title: "Công", dataIndex: "gia_tri_ngay_cong_de_xuat", width: 85, render: (v) => v ?? "--" },
                      { title: "OT", dataIndex: "so_gio_ot_de_xuat", width: 85, render: (v) => v !== null && v !== undefined ? `${v}h` : "--" },
                      { title: "Trạng thái", dataIndex: "trang_thai", width: 130, render: (v) => <AttendanceStatusBadge kind="don-bo-sung" value={v} /> },
                      {
                        title: "Xử lý",
                        fixed: "right",
                        width: 210,
                        render: (_: any, r: any) => (
                          <Space>
                            <Button size="small" onClick={() => openRequestDetail(r)}>Xem đơn</Button>
                            <Button size="small" type="primary" icon={<CheckOutlined />} disabled={currentPeriod?.trang_thai !== "OPEN" || r.trang_thai !== "PENDING"} onClick={() => openResolve(r, "RESOLVED")} />
                            <Button size="small" danger icon={<CloseOutlined />} disabled={currentPeriod?.trang_thai !== "OPEN" || r.trang_thai !== "PENDING"} onClick={() => openResolve(r, "REJECTED")} />
                          </Space>
                        ),
                      },
                    ]}
                  />
                ),
              },
              {
                key: "ot",
                label: (
                  <Space size={8}>
                    <span>Đơn OT</span>
                    <Tag color={stats.pendingOt ? "purple" : "default"}>{stats.pendingOt}</Tag>
                  </Space>
                ),
                children: (
                  <Table
                    rowKey="id_don_ot"
                    loading={loading}
                    dataSource={filteredOtItems}
                    pagination={{ pageSize: 8 }}
                    scroll={{ x: 1050 }}
                    locale={{ emptyText: <EmptyState message="Không có đơn OT được giao cho bạn duyệt" /> }}
                    columns={[
                      { title: "Nhân viên", fixed: "left", width: 190, render: (_: any, r: any) => <Text strong>{r.nhan_vien?.ho_ten || r.cccd_nv}</Text> },
                      { title: "Ngày OT", dataIndex: "ngay", width: 110, render: fmtDate },
                      { title: "Bắt đầu", dataIndex: "gio_bat_dau", align: "center", width: 90 },
                      { title: "Kết thúc", dataIndex: "gio_ket_thuc", align: "center", width: 90 },
                      { title: "Giờ đăng ký", dataIndex: "so_gio_dang_ky", align: "center", width: 110, render: (v) => `${v || 0}h` },
                      { title: "Lý do", dataIndex: "ly_do", ellipsis: true },
                      { title: "Trạng thái", dataIndex: "trang_thai", width: 130, render: (v) => <AttendanceStatusBadge kind="don-ot" value={v} /> },
                      { title: "Phản hồi", dataIndex: "phan_hoi", ellipsis: true },
                      {
                        title: "Xử lý",
                        fixed: "right",
                        width: 170,
                        render: (_: any, r: any) => (
                          <Space>
                            <Button size="small" type="primary" icon={<CheckOutlined />} disabled={r.trang_thai !== "PENDING"} onClick={() => openResolveOt(r, "APPROVED")} />
                            <Button size="small" danger icon={<CloseOutlined />} disabled={r.trang_thai !== "PENDING"} onClick={() => openResolveOt(r, "REJECTED")} />
                          </Space>
                        ),
                      },
                    ]}
                  />
                ),
              },
              {
                key: "days",
                label: "Ngày công",
                children: (
                  <Table
                    rowKey="id_ngay_cong"
                    loading={loading}
                    dataSource={filteredDetails}
                    scroll={{ x: 1050 }}
                    pagination={{ pageSize: 10 }}
                    locale={{ emptyText: <Empty description={monthlyRows.length === 0 ? "Chưa có bảng công phòng ban" : `Chưa có ngày công ${monthTitle(filters)}`} /> }}
                    columns={[
                      { title: "Ngày", dataIndex: "ngay", fixed: "left", width: 110, render: fmtDate },
                      { title: "Nhân viên", width: 200, render: (_: any, r: any) => <Space direction="vertical" size={0}><Text strong>{r.ten_nhan_vien || r.cccd_nv}</Text><Text type="secondary">{r.ten_chuc_vu || "--"}</Text></Space> },
                      { title: "Vào", dataIndex: "gio_vao_dau_tien", align: "center", width: 90 },
                      { title: "Ra", dataIndex: "gio_ra_cuoi_cung", align: "center", width: 90 },
                      { title: "Giờ", dataIndex: "so_gio_thuc_te", align: "center", width: 80, render: (v) => `${v || 0}h` },
                      { title: "Công", dataIndex: "gia_tri_ngay_cong", align: "center", width: 80 },
                      { title: "Muộn", dataIndex: "so_phut_di_muon", align: "center", width: 80, render: (v) => `${v || 0}'` },
                      { title: "Sớm", dataIndex: "so_phut_ve_som", align: "center", width: 80, render: (v) => `${v || 0}'` },
                      { title: "Trạng thái", dataIndex: "trang_thai", fixed: "right", width: 150, render: (v) => <Tag color={statusColor[v]}>{v}</Tag> },
                    ]}
                  />
                ),
              },
            ]}
          />
        </Card>
      </Space>

      <Drawer
        open={detailOpen}
        width={720}
        rootClassName="hr-attendance-drawer"
        zIndex={99900}
        title={`Chi tiết yêu cầu bổ sung công ${monthTitle(filters)}`}
        onClose={() => setDetailOpen(false)}
      >
        {selected && (
          <Space direction="vertical" size={16} style={{ width: "100%" }}>
            <Descriptions bordered column={1} size="small">
              <Descriptions.Item label="Nhân viên">{selected.nhan_vien?.ho_ten || selected.cccd_nv}</Descriptions.Item>
              <Descriptions.Item label="Ngày thiếu log">{fmtDate(selected.ngay)}</Descriptions.Item>
              <Descriptions.Item label="Loại lỗi"><Tag color="red">{selected.loai_loi}</Tag></Descriptions.Item>
              <Descriptions.Item label="Giờ vào đề xuất">{selected.gio_vao_de_xuat || "--"}</Descriptions.Item>
              <Descriptions.Item label="Giờ ra đề xuất">{selected.gio_ra_de_xuat || "--"}</Descriptions.Item>
              <Descriptions.Item label="Số công đề xuất">{selected.gia_tri_ngay_cong_de_xuat ?? "--"}</Descriptions.Item>
              <Descriptions.Item label="Giờ OT đề xuất">{selected.so_gio_ot_de_xuat !== null && selected.so_gio_ot_de_xuat !== undefined ? `${selected.so_gio_ot_de_xuat} giờ` : "--"}</Descriptions.Item>
              <Descriptions.Item label="Trạng thái đề xuất">{selected.trang_thai_de_xuat || "--"}</Descriptions.Item>
              <Descriptions.Item label="Minh chứng">{selected.tep_dinh_kem ? <a href={selected.tep_dinh_kem} target="_blank" rel="noreferrer">Mở minh chứng</a> : "--"}</Descriptions.Item>
              <Descriptions.Item label="Lý do">{selected.ly_do || "--"}</Descriptions.Item>
              <Descriptions.Item label="Trạng thái"><AttendanceStatusBadge kind="don-bo-sung" value={selected.trang_thai} /></Descriptions.Item>
            </Descriptions>

            <Card title="Đối chiếu ngày công hiện tại" style={{ borderRadius: 18 }}>
              {selectedDay ? (
                <Descriptions bordered column={1} size="small">
                  <Descriptions.Item label="Giờ vào">{selectedDay.gio_vao_dau_tien || "--"}</Descriptions.Item>
                  <Descriptions.Item label="Giờ ra">{selectedDay.gio_ra_cuoi_cung || "--"}</Descriptions.Item>
                  <Descriptions.Item label="Giờ thực tế">{selectedDay.so_gio_thuc_te || 0} giờ</Descriptions.Item>
                  <Descriptions.Item label="Giá trị ngày công">{selectedDay.gia_tri_ngay_cong || 0}</Descriptions.Item>
                  <Descriptions.Item label="Trạng thái"><AttendanceStatusBadge kind="ngay-cong" value={selectedDay.trang_thai} /></Descriptions.Item>
                </Descriptions>
              ) : (
                <EmptyState message="Chưa có dòng ngày công để đối chiếu" />
              )}
            </Card>

            <Space style={{ justifyContent: "flex-end", width: "100%" }}>
              <Button disabled={selected.trang_thai !== "PENDING"} danger icon={<CloseOutlined />} onClick={() => openResolve(selected, "REJECTED")}>Từ chối</Button>
              <Button disabled={selected.trang_thai !== "PENDING"} type="primary" icon={<CheckOutlined />} onClick={() => openResolve(selected, "RESOLVED")}>Duyệt cho HR</Button>
            </Space>
          </Space>
        )}
      </Drawer>

      <FormModalLayout open={resolveOpen} setOpen={setResolveOpen} isDark={isDark} title={`Xử lý yêu cầu bổ sung công ${monthTitle(filters)}`} width={620} loading={saving} onSubmit={() => form.submit()} submitText="Lưu xử lý">
        <Form form={form} layout="vertical" onFinish={submitResolve}>
          <Text strong>{selected?.nhan_vien?.ho_ten || selected?.cccd_nv}</Text>
          <Form.Item name="trang_thai" label="Kết quả" rules={[{ required: true, message: "Chọn kết quả" }]} style={{ marginTop: 16 }}>
            <Select
              options={
                selected?.requestType === "OT"
                  ? [{ value: "APPROVED", label: "Duyệt" }, { value: "REJECTED", label: "Từ chối" }]
                  : [{ value: "RESOLVED", label: "Duyệt cho HR xem xét" }, { value: "REJECTED", label: "Từ chối" }]
              }
            />
          </Form.Item>
          <Form.Item name="phan_hoi" label="Phản hồi trưởng phòng" rules={[{ required: true, message: "Nhập phản hồi khi xử lý yêu cầu" }]}>
            <Input.TextArea rows={4} />
          </Form.Item>
        </Form>
      </FormModalLayout>

      <FormModalLayout open={otOpen} setOpen={setOtOpen} isDark={isDark} title="Đăng ký OT của tôi" width={640} loading={saving} onSubmit={() => otForm.submit()} submitText="Gửi Ban giám đốc duyệt">
        <Form form={otForm} layout="vertical" onFinish={submitCreateOt}>
          <Row gutter={12}>
            <Col xs={24} md={12}>
              <Form.Item name="ngay" label="Ngày OT" rules={[{ required: true, message: "Chọn ngày OT" }]}>
                <DatePicker
                  style={{ width: "100%" }}
                  format="DD/MM/YYYY"
                  disabledDate={(date) => !date || !date.isAfter(dayjs(), "day")}
                />
              </Form.Item>
            </Col>
            <Col xs={12} md={6}>
              <Form.Item name="gio_bat_dau" label="Bắt đầu" rules={[{ required: true, message: "Nhập giờ bắt đầu" }]}>
                <Input placeholder="18:00" />
              </Form.Item>
            </Col>
            <Col xs={12} md={6}>
              <Form.Item name="gio_ket_thuc" label="Kết thúc" rules={[{ required: true, message: "Nhập giờ kết thúc" }]}>
                <Input placeholder="20:00" />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="ly_do" label="Lý do OT" rules={[{ required: true, message: "Nhập lý do OT" }]}>
                <Input.TextArea rows={4} placeholder="Ví dụ: xử lý phát sinh cuối ngày, hỗ trợ triển khai dự án..." />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </FormModalLayout>
    </div>
  );
}

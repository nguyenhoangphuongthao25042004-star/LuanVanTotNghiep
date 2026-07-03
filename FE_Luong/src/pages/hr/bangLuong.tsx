import {
  CheckCircleOutlined,
  DownloadOutlined,
  EyeOutlined,
  FilePdfOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
  SendOutlined,
  SyncOutlined,
} from "@ant-design/icons";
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
  InputNumber,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import FormModalLayout from "../../components/common/bocucmodalbieumau";
import PayslipDrawer from "../../components/payroll/PayslipDrawer";
import { useTheme } from "../../context/giaodiencontext";
import { GetData_PB } from "../../services/api.HR.PB";
import { PayrollAPI } from "../../services/api.bangluong";
import { AttendanceAPI } from "../../services/api.chamcong";

const { Title, Text } = Typography;

const statusColor: Record<string, string> = {
  DRAFT: "default",
  GENERATED: "blue",
  SENT_TEMP: "cyan",
  SUBMITTED: "gold",
  LOCKED: "purple",
};

const statusText: Record<string, string> = {
  DRAFT: "Đang tạo",
  GENERATED: "Đã sinh bảng lương",
  SENT_TEMP: "Đã gửi phiếu tạm",
  SUBMITTED: "Đã gửi BGĐ duyệt",
  LOCKED: "Đã khóa chính thức",
};

const money = (value?: number) =>
  new Intl.NumberFormat("vi-VN").format(Number(value || 0));
const fmtDate = (value?: string) =>
  value ? dayjs(value).format("DD/MM/YYYY") : "--";
const periodTitle = (period?: any) =>
  period ? `tháng ${period.thang}/${period.nam}` : "tháng --/----";
const percent = (value?: number) =>
  `${Number(value || 0).toLocaleString("vi-VN")}%`;
const dependentDeductionEach = (item: any) => {
  const count = Number(item?.so_nguoi_phu_thuoc || 0);
  if (!count) return 0;
  return Number(item?.giam_tru_nguoi_phu_thuoc || 0) / count;
};

const downloadCsv = (rows: any[], fileName: string) => {
  const headers = [
    "Mã NV",
    "Họ tên",
    "Phòng ban",
    "Chức vụ",
    "P1",
    "P2",
    "P3",
    "Ngày công chuẩn",
    "Ngày công thực tế",
    "OT",
    "Lương thời gian",
    "Phụ cấp",
    "Phụ cấp chịu thuế",
    "Phụ cấp không chịu thuế",
    "Thưởng",
    "Phạt",
    "Tổng thu nhập",
    "Thu nhập chịu thuế",
    "Bảo hiểm",
    "Thuế TNCN",
    "Khấu trừ khác",
    "Lương thực lãnh",
    "Trạng thái",
  ];
  const body = rows.map((item) => [
    item.cccd_nv,
    item.ten_nhan_vien,
    item.ten_phong_ban,
    item.ten_chuc_vu,
    item.p1,
    item.p2,
    item.p3,
    item.so_ngay_cong_chuan,
    item.so_ngay_cong_thuc_te,
    item.so_gio_ot_thuc_te,
    item.luong_thoi_gian,
    item.tong_phu_cap,
    item.phu_cap_chiu_thue,
    item.phu_cap_khong_chiu_thue,
    item.tong_thuong,
    item.tong_tien_phat,
    item.tong_thu_nhap,
    item.thu_nhap_chiu_thue,
    item.tien_bao_hiem,
    item.thue_tncn,
    item.tong_khau_tru,
    item.luong_thuc_linh,
    item.trang_thai,
  ]);
  const csv = [headers, ...body]
    .map((row) =>
      row
        .map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`)
        .join(","),
    )
    .join("\n");
  const blob = new Blob([`\ufeff${csv}`], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
};

export default function BangLuong() {
  const { isDark } = useTheme();
  const [form] = Form.useForm();
  const [generateForm] = Form.useForm();
  const [feedbackForm] = Form.useForm();
  const [periods, setPeriods] = useState<any[]>([]);
  const [closedAttendancePeriods, setClosedAttendancePeriods] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [detail, setDetail] = useState<any>(null);
  const [selectedId, setSelectedId] = useState<string>();
  const [selectedPayslip, setSelectedPayslip] = useState<any>(null);
  const [feedbackTarget, setFeedbackTarget] = useState<any>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [generateOpen, setGenerateOpen] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState<string>();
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

  const shellStyle = {
    minHeight: "100vh",
    position: "relative" as const,
    overflow: "hidden" as const,
    padding: 24,
    // simplified background for a cleaner, premium look
    background: isDark
      ? "linear-gradient(180deg, #071024 0%, #0f172a 100%)"
      : "linear-gradient(180deg, #ffffff 0%, #f3f7fd 100%)",
  };

  const panelStyle = {
    borderRadius: 24,
    borderColor: colors.border,
    background: isDark ? "#111827" : "#ffffff",
    boxShadow: isDark
      ? "0 16px 40px rgba(2, 6, 23, 0.28)"
      : "0 16px 40px rgba(15, 23, 42, 0.08)",
  };

  const statCardStyle = {
    ...panelStyle,
    borderRadius: 20,
    height: "100%",
  };

  const tableHeroStyle = {
    ...panelStyle,
    borderRadius: 28,
    border: `1px solid ${isDark ? "#334155" : "#dbe4f0"}`,
    background: isDark
      ? "linear-gradient(180deg, #111827 0%, #0f172a 100%)"
      : "linear-gradient(180deg, #ffffff 0%, #fbfdff 100%)",
    boxShadow: isDark
      ? "0 24px 70px rgba(2, 6, 23, 0.36)"
      : "0 24px 70px rgba(15, 23, 42, 0.10)",
  };

  const softButtonStyle = {
    borderRadius: 999,
    height: 42,
    paddingInline: 18,
    boxShadow: isDark ? "none" : "0 8px 20px rgba(15, 23, 42, 0.08)",
  };

  const heroPillStyle = {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    borderRadius: 999,
    padding: "6px 12px",
    background: isDark
      ? "rgba(148, 163, 184, 0.12)"
      : "rgba(59, 130, 246, 0.08)",
    color: colors.sub,
    fontSize: 12,
    letterSpacing: 0.4,
    textTransform: "uppercase" as const,
  };

  const currentPeriod =
    detail || periods.find((item) => item.id_ky_luong === selectedId);
  const payslips = detail?.phieu_luong || [];
  const salaryFeedbacks = Array.isArray(detail?.phan_hoi_luong)
    ? detail.phan_hoi_luong
    : Array.isArray(detail?.feedbacks)
      ? detail.feedbacks
      : [];
  const openSalaryFeedbacks = salaryFeedbacks.filter((item: any) => item.trang_thai === "OPEN");
  const canGenerate = ["DRAFT", "GENERATED"].includes(currentPeriod?.trang_thai);
  const canCreatePeriod =
    periods.length === 0 || periods.every((item) => item.trang_thai === "LOCKED");
  const nextPayrollPeriod = useMemo(() => {
    if (periods.length === 0) {
      const firstClosedAttendance = [...closedAttendancePeriods].sort(
        (a, b) => Number(a.nam) * 12 + Number(a.thang) - (Number(b.nam) * 12 + Number(b.thang)),
      )[0];
      if (firstClosedAttendance) {
        return dayjs(`${firstClosedAttendance.nam}-${String(firstClosedAttendance.thang).padStart(2, "0")}-01`);
      }
      return dayjs();
    }
    const latest = [...periods].sort(
      (a, b) => Number(b.nam) * 12 + Number(b.thang) - (Number(a.nam) * 12 + Number(a.thang)),
    )[0];
    return dayjs(`${latest.nam}-${String(latest.thang).padStart(2, "0")}-01`).add(1, "month");
  }, [closedAttendancePeriods, periods]);

  const filteredPayslips = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return payslips.filter((item: any) => {
      if (departmentFilter && item.id_pb !== departmentFilter) return false;
      if (!q) return true;
      return [
        item.cccd_nv,
        item.ten_nhan_vien,
        item.ten_phong_ban,
        item.ten_chuc_vu,
      ].some((v) =>
        String(v || "")
          .toLowerCase()
          .includes(q),
      );
    });
  }, [payslips, keyword, departmentFilter]);

  const stats = useMemo(
    () => ({
      employees: filteredPayslips.length,
      gross: filteredPayslips.reduce(
        (sum: number, item: any) => sum + Number(item.tong_thu_nhap || 0),
        0,
      ),
      net: filteredPayslips.reduce(
        (sum: number, item: any) => sum + Number(item.luong_thuc_linh || 0),
        0,
      ),
      tax: filteredPayslips.reduce(
        (sum: number, item: any) => sum + Number(item.thue_tncn || 0),
        0,
      ),
      insurance: filteredPayslips.reduce(
        (sum: number, item: any) => sum + Number(item.tien_bao_hiem || 0),
        0,
      ),
    }),
    [filteredPayslips],
  );

  const loadPeriods = async () => {
    setLoading(true);
    try {
      const [periodRes, deptRes, attendanceRes] = await Promise.all([
        PayrollAPI.listPeriods(),
        GetData_PB(),
        AttendanceAPI.listKyCong({ trang_thai: "CLOSED" }),
      ]);
      const periodData = periodRes.data?.data || [];
      setPeriods(periodData);
      setDepartments(deptRes.data?.data || []);
      setClosedAttendancePeriods(attendanceRes.data?.data || []);
      const first = periodData[0];
      if (!selectedId && first) setSelectedId(first.id_ky_luong);
    } catch (error: any) {
      messageApi.error(
        error.response?.data?.message || "Không tải được kỳ lương",
      );
    } finally {
      setLoading(false);
    }
  };

  const loadDetail = async (id?: string) => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await PayrollAPI.getPeriodDetail(id);
      setDetail(res.data?.data);
    } catch (error: any) {
      messageApi.error(
        error.response?.data?.message || "Không tải được bảng lương",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadPeriods();
  }, []);

  useEffect(() => {
    void loadDetail(selectedId);
    setSelectedPayslip(null);
    setKeyword("");
    setDepartmentFilter(undefined);
  }, [selectedId]);

  const createPeriod = async (values: any) => {
    setSaving(true);
    try {
      const month = dayjs(values.month);
      const res = await PayrollAPI.createPeriod({
        thang: month.month() + 1,
        nam: month.year(),
        ten_ky_luong: values.ten_ky_luong,
        ngay_khoa_luong: dayjs(values.ngay_khoa_luong).format("YYYY-MM-DD"),
      });
      messageApi.success("Đã tạo kỳ lương");
      setCreateOpen(false);
      setSelectedId(res.data?.data?.id_ky_luong);
      await loadPeriods();
    } catch (error: any) {
      messageApi.error(
        error.response?.data?.message || "Không tạo được kỳ lương",
      );
    } finally {
      setSaving(false);
    }
  };

  const generate = async (values: any = {}) => {
    if (!selectedId) {
      messageApi.warning("Chọn hoặc tạo kỳ lương trước khi sinh bảng lương");
      return;
    }
    setSaving(true);
    try {
      await PayrollAPI.generatePayroll(
        selectedId,
        {
          ...(values.id_pb && values.id_pb !== "__ALL__" ? { id_pb: values.id_pb } : {}),
          dieu_chinh_ky_truoc: (values.dieu_chinh_ky_truoc || []).filter((item: any) => item?.cccd_nv),
        },
      );
      messageApi.success(`Đã sinh bảng lương ${periodTitle(currentPeriod)}`);
      setGenerateOpen(false);
      await loadPeriods();
      await loadDetail(selectedId);
    } catch (error: any) {
      messageApi.error(
        error.response?.data?.message ||
          "Không sinh được bảng lương. Kiểm tra bảng công, P2, P3 và cấu hình thuế/bảo hiểm.",
      );
    } finally {
      setSaving(false);
    }
  };

  const openGeneratePayroll = () => {
    if (!currentPeriod) {
      messageApi.warning("Chọn hoặc tạo kỳ lương trước khi sinh bảng lương");
      return;
    }
    if (!canGenerate) {
      messageApi.info(
        "Chỉ được sinh bảng lương khi kỳ ở trạng thái DRAFT hoặc GENERATED",
      );
      return;
    }
    generateForm.resetFields();
    generateForm.setFieldsValue({ id_pb: "__ALL__" });
    setGenerateOpen(true);
  };

  const openCreatePeriod = () => {
    if (!canCreatePeriod) {
      messageApi.warning("Phải hoàn tất và khóa kỳ lương đang xử lý trước khi tạo tháng mới");
      return;
    }
    form.resetFields();
    form.setFieldsValue({
      month: nextPayrollPeriod,
      ngay_khoa_luong: nextPayrollPeriod.endOf("month"),
      ten_ky_luong: `Bảng lương tháng ${nextPayrollPeriod.month() + 1}/${nextPayrollPeriod.year()}`,
    });
    setCreateOpen(true);
  };

  const runAction = async (action: "send-temp" | "submit") => {
    if (!selectedId) return;
    if (action === "submit" && openSalaryFeedbacks.length > 0) {
      messageApi.warning("Phải xử lý hết phản hồi lương OPEN trước khi gửi BGĐ duyệt");
      return;
    }
    setSaving(true);
    try {
      if (action === "send-temp") await PayrollAPI.sendTemporaryPayslips(selectedId);
      if (action === "submit") await PayrollAPI.submitPeriod(selectedId);
      messageApi.success("Đã cập nhật trạng thái kỳ lương");
      await loadPeriods();
      await loadDetail(selectedId);
    } catch (error: any) {
      messageApi.error(
        error.response?.data?.message || "Không cập nhật được kỳ lương",
      );
    } finally {
      setSaving(false);
    }
  };

  const resolveSalaryFeedback = async (values: any) => {
    if (!feedbackTarget?.id_phan_hoi_luong && !feedbackTarget?.id) return;
    setSaving(true);
    try {
      await PayrollAPI.resolveSalaryFeedback(feedbackTarget.id_phan_hoi_luong || feedbackTarget.id, values);
      messageApi.success("Đã xử lý phản hồi lương");
      setFeedbackTarget(null);
      feedbackForm.resetFields();
      await loadDetail(selectedId);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không xử lý được phản hồi lương");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={shellStyle}>
      <style>{`
        .payroll-drawer.ant-drawer,
        .payroll-drawer.ant-drawer-root,
        .payroll-drawer .ant-drawer-mask,
        .payroll-drawer .ant-drawer-content-wrapper {
          z-index: var(--app-overlay-z-index, 99900) !important;
        }

        .payroll-page-card {
          border-radius: 24px !important;
          border: 1px solid ${isDark ? "#334155" : "#e5e7eb"} !important;
          background: ${isDark ? "#111827" : "#ffffff"} !important;
          box-shadow: ${isDark ? "0 16px 40px rgba(2, 6, 23, 0.28)" : "0 16px 40px rgba(15, 23, 42, 0.08)"} !important;
        }

        .payroll-table-hero {
          border: 1px solid ${isDark ? "#334155" : "#dbe4f0"} !important;
          background: ${isDark ? "linear-gradient(180deg, #111827 0%, #0f172a 100%)" : "linear-gradient(180deg, #ffffff 0%, #fbfdff 100%)"} !important;
          box-shadow: ${isDark ? "0 24px 70px rgba(2, 6, 23, 0.36)" : "0 24px 70px rgba(15, 23, 42, 0.10)"} !important;
        }

        .payroll-page-card .ant-card-body {
          padding: 22px !important;
        }

        .payroll-stat-card .ant-statistic-title {
          color: ${colors.sub} !important;
          font-weight: 600 !important;
          letter-spacing: 0.2px;
        }

        .payroll-stat-card .ant-statistic-content {
          color: ${colors.text} !important;
          font-size: 26px !important;
          line-height: 1.1;
        }

        .payroll-stat-card .ant-card-body {
          padding: 18px 18px 16px !important;
        }

        .payroll-sheet-table .ant-table-thead > tr > th {
          background: ${isDark ? "linear-gradient(180deg, #1f2937 0%, #111827 100%)" : "linear-gradient(180deg, #fbfdff 0%, #f2f6fc 100%)"} !important;
          color: ${isDark ? "#f8fafc" : "#0f172a"} !important;
          border-color: ${isDark ? "#334155" : "#dde5f1"} !important;
          text-align: center !important;
          font-weight: 700 !important;
          font-size: 12px !important;
          letter-spacing: 0.2px;
          white-space: normal !important;
          vertical-align: middle !important;
          line-height: 1.35 !important;
          padding: 14px 10px !important;
          min-height: 56px !important;
        }

        .payroll-sheet-table .ant-table-tbody > tr > td {
          border-color: ${isDark ? "#334155" : "#d9d9d9"} !important;
          padding-top: 12px !important;
          padding-bottom: 12px !important;
          background: ${isDark ? "#111827" : "#ffffff"} !important;
          vertical-align: middle !important;
        }

        .payroll-sheet-table .ant-table-tbody > tr:nth-child(even) > td {
          background: ${isDark ? "#0f172a" : "#f4f8ff"} !important;
        }

        .payroll-sheet-table .ant-table {
          border-radius: 18px !important;
          overflow: hidden !important;
          background: ${isDark ? "#111827" : "#ffffff"} !important;
        }

        .payroll-sheet-table .ant-table-container,
        .payroll-sheet-table .ant-table-content,
        .payroll-sheet-table .ant-table-body,
        .payroll-sheet-table .ant-table-dautrang {
          background: ${isDark ? "#111827" : "#ffffff"} !important;
        }

        .payroll-sheet-table .ant-table-tbody > tr:hover > td {
          background: ${isDark ? "#1e293b" : "#eef5ff"} !important;
        }

        .payroll-sheet-table .ant-table-thead .ant-table-cell-fix-left,
        .payroll-sheet-table .ant-table-thead .ant-table-cell-fix-right {
          background: ${isDark ? "#111827" : "#f3f7fc"} !important;
          z-index: 4 !important;
        }

        .payroll-sheet-table .ant-table-tbody > tr > .ant-table-cell-fix-left,
        .payroll-sheet-table .ant-table-tbody > tr > .ant-table-cell-fix-right {
          background: ${isDark ? "#111827" : "#ffffff"} !important;
          z-index: 3 !important;
        }

        .payroll-sheet-table .ant-table-tbody > tr:nth-child(even) > .ant-table-cell-fix-left,
        .payroll-sheet-table .ant-table-tbody > tr:nth-child(even) > .ant-table-cell-fix-right {
          background: ${isDark ? "#0f172a" : "#f4f8ff"} !important;
        }

        .payroll-sheet-table .ant-table-tbody > tr:hover > .ant-table-cell-fix-left,
        .payroll-sheet-table .ant-table-tbody > tr:hover > .ant-table-cell-fix-right {
          background: ${isDark ? "#1e293b" : "#eef5ff"} !important;
        }

        .payroll-sheet-table .ant-table-cell-fix-left-last {
          box-shadow: 12px 0 18px -16px rgba(15, 23, 42, 0.55) !important;
        }

        .payroll-sheet-table .ant-table-cell-fix-right-first {
          box-shadow: -12px 0 18px -16px rgba(15, 23, 42, 0.55) !important;
        }

        .payroll-sheet-table .payroll-net-cell {
          min-width: 220px !important;
          white-space: nowrap !important;
        }

        .payroll-sheet-table .payroll-net-amount {
          display: inline-block;
          min-width: 132px;
          white-space: nowrap;
          font-variant-numeric: tabular-nums;
          line-height: 1.2;
        }

        .payroll-sheet-table .ant-table-summary > tr > td {
          background: ${isDark ? "#0f172a" : "#f8fbff"} !important;
        }
      `}</style>
      {/* removed decorative translucent overlays to avoid 'xuyên thấu' feel */}
      {contextHolder}
      <Space
        direction="vertical"
        size={16}
        style={{ width: "100%", position: "relative", zIndex: 1 }}
      >
        <Card
          className="payroll-page-card"
          style={panelStyle}
          styles={{ body: { padding: 24 } }}
        >
          <Row gutter={[20, 20]} align="middle" justify="space-between">
            <Col flex="auto">
              <Space align="start" size={14}>
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 18,
                    display: "grid",
                    placeItems: "center",
                    background: isDark
                      ? "linear-gradient(135deg, rgba(59,130,246,0.24), rgba(16,185,129,0.18))"
                      : "linear-gradient(135deg, rgba(59,130,246,0.14), rgba(16,185,129,0.12))",
                    color: colors.text,
                    boxShadow: isDark
                      ? "inset 0 1px 0 rgba(255,255,255,0.08)"
                      : "0 10px 24px rgba(15,23,42,0.08)",
                  }}
                >
                  <span style={{ fontSize: 22, lineHeight: 1 }}>≋</span>
                </div>
                <div>
                  <div style={heroPillStyle}>Payroll studio</div>
                  <Title
                    level={3}
                    style={{ margin: "8px 0 4px", color: colors.text }}
                  >
                    Bảng lương {periodTitle(currentPeriod)}
                  </Title>
                  <Text style={{ color: colors.sub }}>
                    {currentPeriod?.id_ky_luong || "--"} · Ngày khóa{" "}
                    {fmtDate(currentPeriod?.ngay_khoa_luong)} ·{" "}
                    {currentPeriod?.tong_phieu_luong || 0} phiếu lương
                  </Text>
                </div>
              </Space>
            </Col>
            <Col>
              <Space wrap size={10}>
                <Select
                  placeholder="Chọn kỳ lương"
                  value={selectedId}
                  onChange={setSelectedId}
                  style={{ width: 300 }}
                  options={periods.map((item) => ({
                    value: item.id_ky_luong,
                    label: `${item.ten_ky_luong || `Bảng lương ${item.thang}/${item.nam}`} - ${statusText[item.trang_thai] || item.trang_thai}`,
                  }))}
                />
                <Button
                  style={softButtonStyle}
                  type="primary"
                  icon={<PlusOutlined />}
                  disabled={!canCreatePeriod}
                  onClick={openCreatePeriod}
                >
                  Tạo kỳ
                </Button>
                <Button
                  style={softButtonStyle}
                  icon={<ReloadOutlined />}
                  onClick={() =>
                    selectedId ? loadDetail(selectedId) : loadPeriods()
                  }
                >
                  Tải lại
                </Button>
                <Button
                  style={softButtonStyle}
                  icon={<SyncOutlined />}
                  disabled={!canGenerate}
                  loading={saving}
                  onClick={openGeneratePayroll}
                >
                  Sinh bảng lương
                </Button>
                <Button
                  style={softButtonStyle}
                  icon={<SendOutlined />}
                  disabled={currentPeriod?.trang_thai !== "GENERATED"}
                  loading={saving}
                  onClick={() => runAction("send-temp")}
                >
                  Gửi phiếu tạm
                </Button>
                <Button
                  style={softButtonStyle}
                  icon={<CheckCircleOutlined />}
                  disabled={currentPeriod?.trang_thai !== "SENT_TEMP"}
                  loading={saving}
                  onClick={() => runAction("submit")}
                >
                  Gửi BGĐ duyệt
                </Button>
              </Space>
            </Col>
          </Row>
        </Card>

        {currentPeriod?.ly_do_tu_choi && (
          <Alert
            showIcon
            type="warning"
            style={{ borderRadius: 16 }}
            message="Giám đốc đã trả về kỳ lương"
            description={currentPeriod.ly_do_tu_choi}
          />
        )}

        <Row gutter={[12, 12]}>
          <Col xs={12} md={4}>
            <Card
              size="small"
              className="payroll-stat-card"
              style={statCardStyle}
            >
              <Statistic title="Nhân viên" value={stats.employees} />
            </Card>
          </Col>
          <Col xs={12} md={5}>
            <Card
              size="small"
              className="payroll-stat-card"
              style={statCardStyle}
            >
              <Statistic
                title="Tổng thu nhập"
                value={money(stats.gross)}
                suffix="VND"
              />
            </Card>
          </Col>
          <Col xs={12} md={5}>
            <Card
              size="small"
              className="payroll-stat-card"
              style={statCardStyle}
            >
              <Statistic
                title="Quỹ lương thực lãnh"
                value={money(stats.net)}
                suffix="VND"
                valueStyle={{ color: "#16a34a" }}
              />
            </Card>
          </Col>
          <Col xs={12} md={4}>
            <Card
              size="small"
              className="payroll-stat-card"
              style={statCardStyle}
            >
              <Statistic title="Thuế" value={money(stats.tax)} suffix="VND" />
            </Card>
          </Col>
          <Col xs={12} md={6}>
            <Card
              size="small"
              className="payroll-stat-card"
              style={statCardStyle}
            >
              <Statistic
                title="Bảo hiểm"
                value={money(stats.insurance)}
                suffix="VND"
              />
            </Card>
          </Col>
        </Row>

        <Card
          className="payroll-page-card payroll-table-hero"
          style={tableHeroStyle}
          styles={{ body: { padding: 20 } }}
        >
          <Row
            gutter={[18, 18]}
            align="middle"
            justify="space-between"
            style={{ marginBottom: 16 }}
          >
            <Col flex="auto">
              <Space direction="vertical" size={4}>
                <div style={heroPillStyle}>Payroll sheet</div>
                <Title
                  level={2}
                  style={{
                    margin: 0,
                    color: colors.text,
                    textTransform: "uppercase",
                    letterSpacing: 0.6,
                  }}
                >
                  Bảng thanh toán tiền lương
                </Title>
                <Text style={{ color: colors.sub }}>
                  Bảng này là trung tâm của màn hình, mọi thao tác lọc và xuất
                  file đều xoay quanh dữ liệu này.
                </Text>
              </Space>
            </Col>
            <Col>
              <Space wrap style={{ justifyContent: "flex-end" }}>
                <Input
                  prefix={<SearchOutlined />}
                  placeholder="Tìm mã NV, họ tên, phòng ban"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  style={{ width: 320, borderRadius: 999 }}
                />
                <Select
                  allowClear
                  placeholder="Lọc phòng ban"
                  value={departmentFilter}
                  onChange={setDepartmentFilter}
                  style={{ width: 240 }}
                  options={departments.map((item) => ({
                    value: item.id_pb,
                    label: item.ten_pb,
                  }))}
                />
                <Button
                  style={softButtonStyle}
                  icon={<DownloadOutlined />}
                  disabled={!filteredPayslips.length}
                  onClick={() =>
                    downloadCsv(
                      filteredPayslips,
                      `bang-luong-${currentPeriod?.id_ky_luong || "export"}.csv`,
                    )
                  }
                >
                  Xuất Excel
                </Button>
                <Button
                  style={softButtonStyle}
                  icon={<FilePdfOutlined />}
                  disabled={!filteredPayslips.length}
                  onClick={() => window.print()}
                >
                  Xuất PDF
                </Button>
              </Space>
            </Col>
          </Row>
          <Table
              className="payroll-sheet-table"
              rowKey="id_phieu_luong"
              loading={loading}
              dataSource={filteredPayslips}
              size="small"
              bordered
              pagination={{ pageSize: 20, showSizeChanger: true }}
              scroll={{ x: 2420, y: "calc(100vh - 360px)" }}
            locale={{
              emptyText: (
                <Empty description="Chưa có phiếu lương. Bấm Sinh bảng lương để tạo dữ liệu từ Attendance, P1, P2, P3 và cấu hình lương." />
              ),
            }}
            columns={[
              {
                title: "STT",
                fixed: "left",
                width: 70,
                align: "center",
                render: (_: any, __: any, index: number) => index + 1,
              },
              {
                title: "Mã nhân viên",
                dataIndex: "cccd_nv",
                fixed: "left",
                width: 135,
              },
              {
                title: "Họ và tên",
                fixed: "left",
                width: 210,
                render: (_: any, r: any) => (
                  <Button
                    type="link"
                    style={{ padding: 0 }}
                    onClick={() => setSelectedPayslip(r)}
                  >
                    {r.ten_nhan_vien || r.cccd_nv}
                  </Button>
                ),
              },
              {
                title: "Phòng ban",
                dataIndex: "ten_phong_ban",
                width: 160,
                render: (v) => v || "--",
              },
              {
                title: "Chức vụ",
                dataIndex: "ten_chuc_vu",
                width: 160,
                render: (v) => v || "--",
              },
              {
                title: "Lương cơ bản theo vị trí P1",
                children: [
                  {
                    title: "Thành tiền",
                    dataIndex: "p1",
                    align: "right",
                    width: 140,
                    render: (v) => money(v),
                  },
                ],
              },
              {
                title: "Lương theo năng lực P2",
                children: [
                  {
                    title: "Thành tiền",
                    dataIndex: "p2",
                    align: "right",
                    width: 140,
                    render: (v) => money(v),
                  },
                ],
              },
              {
                title: "Lương theo hiệu suất làm việc P3",
                children: [
                  {
                    title: "Thành tiền",
                    dataIndex: "p3",
                    align: "right",
                    width: 140,
                    render: (v) => money(v),
                  },
                ],
              },
              {
                title: "Phụ cấp",
                children: [
                  {
                    title: "Tổng phụ cấp",
                    dataIndex: "tong_phu_cap",
                    align: "right",
                    width: 140,
                    render: (v) => money(v),
                  },
                  {
                    title: "Chịu thuế",
                    dataIndex: "phu_cap_chiu_thue",
                    align: "right",
                    width: 135,
                    render: (v) => money(v),
                  },
                  {
                    title: "Miễn thuế",
                    dataIndex: "phu_cap_khong_chiu_thue",
                    align: "right",
                    width: 135,
                    render: (v) => money(v),
                  },
                ],
              },
              {
                title: "Ngày công / OT",
                children: [
                  {
                    title: "Công chuẩn",
                    dataIndex: "so_ngay_cong_chuan",
                    align: "center",
                    width: 110,
                  },
                  {
                    title: "Công thực tế",
                    dataIndex: "so_ngay_cong_thuc_te",
                    align: "center",
                    width: 110,
                  },
                  {
                    title: "Giờ OT",
                    dataIndex: "so_gio_ot_thuc_te",
                    align: "center",
                    width: 100,
                    render: (v) => `${v || 0}h`,
                  },
                  {
                    title: "Tiền OT",
                    dataIndex: "tong_tien_ot",
                    align: "right",
                    width: 130,
                    render: (v) => money(v),
                  },
                ],
              },
              {
                title: "Thu nhập",
                children: [
                  {
                    title: "Lương thời gian",
                    dataIndex: "luong_thoi_gian",
                    align: "right",
                    width: 145,
                    render: (v) => money(v),
                  },
                  {
                    title: "Thưởng",
                    dataIndex: "tong_thuong",
                    align: "right",
                    width: 130,
                    render: (v) => money(v),
                  },
                  {
                    title: "Tổng thu nhập",
                    dataIndex: "tong_thu_nhap",
                    align: "right",
                    width: 150,
                    render: (v) => <Text strong>{money(v)}</Text>,
                  },
                  {
                    title: "Thu nhập chịu thuế",
                    dataIndex: "thu_nhap_chiu_thue",
                    align: "right",
                    width: 160,
                    render: (v) => money(v),
                  },
                ],
              },
              {
                title: "Khấu trừ",
                children: [
                  {
                    title: "Bảo hiểm",
                    dataIndex: "tien_bao_hiem",
                    align: "right",
                    width: 130,
                    render: (v) => money(v),
                  },
                  {
                    title: "Thuế TNCN",
                    dataIndex: "thue_tncn",
                    align: "right",
                    width: 130,
                    render: (v) => money(v),
                  },
                  {
                    title: "Khấu trừ khác",
                    dataIndex: "tong_khau_tru",
                    align: "right",
                    width: 140,
                    render: (v) => money(v),
                  },
                  {
                    title: "Phạt",
                    dataIndex: "tong_tien_phat",
                    align: "right",
                    width: 120,
                    render: (v) => money(v),
                  },
                ],
              },
              {
                title: "Lương thực lãnh",
                dataIndex: "luong_thuc_linh",
                align: "right",
                fixed: "right",
                width: 220,
                className: "payroll-net-cell",
                render: (v) => (
                  <Text strong className="payroll-net-amount" style={{ color: "#16a34a" }}>
                    {money(v)}
                  </Text>
                ),
              },
              {
                title: "Xem",
                fixed: "right",
                width: 90,
                render: (_: any, r: any) => (
                  <Button
                    icon={<EyeOutlined />}
                    onClick={() => setSelectedPayslip(r)}
                  />
                ),
              },
            ]}
          />
        </Card>

        <Card
          className="payroll-page-card"
          title="Phản hồi phiếu lương tạm"
          style={panelStyle}
        >
          {openSalaryFeedbacks.length > 0 ? (
            <Alert
              showIcon
              type="warning"
              message={`Còn ${openSalaryFeedbacks.length} phản hồi lương OPEN`}
              description="HR phải xử lý hết phản hồi trước khi gửi kỳ lương lên BGĐ duyệt."
              style={{ marginBottom: 12 }}
            />
          ) : null}
          <Table
            rowKey={(row: any) => row.id_phan_hoi_luong || row.id}
            size="small"
            dataSource={salaryFeedbacks}
            locale={{ emptyText: <Empty description="Chưa có phản hồi phiếu lương" /> }}
            columns={[
              { title: "Nhân viên", render: (_: any, row: any) => row.ten_nhan_vien || row.cccd_nv || "--" },
              { title: "Nội dung", dataIndex: "noi_dung", ellipsis: true },
              { title: "Trạng thái", dataIndex: "trang_thai", render: (value) => <Tag color={statusColor[value]}>{value}</Tag> },
              { title: "Hướng xử lý", dataIndex: "huong_xu_ly", render: (value) => value || "--" },
              { title: "Phản hồi HR", dataIndex: "phan_hoi_hr", ellipsis: true, render: (value) => value || "--" },
              {
                title: "Xử lý",
                width: 110,
                render: (_: any, row: any) => (
                  <Button disabled={row.trang_thai !== "OPEN"} onClick={() => setFeedbackTarget(row)}>
                    Xử lý
                  </Button>
                ),
              },
            ]}
          />
        </Card>
      </Space>

      <PayslipDrawer
        open={Boolean(selectedPayslip)}
        payslip={selectedPayslip}
        periodLabel={periodTitle(currentPeriod)}
        isDark={isDark}
        onClose={() => setSelectedPayslip(null)}
      />

      {false && <Drawer
        open={Boolean(selectedPayslip)}
        width="min(1180px, calc(100vw - 80px))"
        rootClassName="payroll-drawer"
        zIndex={99900}
        styles={{
          header: { borderBottom: `1px solid ${colors.border}` },
          body: { background: colors.page, padding: 24 },
        }}
        title={
          selectedPayslip
            ? `Phiếu lương ${selectedPayslip.ten_nhan_vien || selectedPayslip.cccd_nv} - ${periodTitle(currentPeriod)}`
            : "Phiếu lương"
        }
        onClose={() => setSelectedPayslip(null)}
      >
        {selectedPayslip && (
          <Space direction="vertical" size={16} style={{ width: "100%" }}>
            <Card
              className="payroll-page-card"
              style={{
                borderRadius: 8,
                borderColor: isDark ? "#14532d" : "#bbf7d0",
                background: isDark ? "#052e16" : "#f0fdf4",
              }}
            >
              <Space
                direction="vertical"
                size={4}
                style={{ width: "100%", textAlign: "center" }}
              >
                <Text strong style={{ color: isDark ? "#86efac" : "#166534" }}>
                  Lương thực lãnh
                </Text>
                <Title level={2} style={{ margin: 0, color: "#16a34a" }}>
                  {money(selectedPayslip.luong_thuc_linh)} VND
                </Title>
              </Space>
            </Card>

            <Descriptions
              bordered
              size="small"
              column={1}
              style={{ background: colors.card, padding: 18, borderRadius: 18 }}
            >
              <Descriptions.Item label="Nhân viên">
                {selectedPayslip.ten_nhan_vien || selectedPayslip.cccd_nv}
              </Descriptions.Item>
              <Descriptions.Item label="Phòng ban">
                {selectedPayslip.ten_phong_ban || "--"}
              </Descriptions.Item>
              <Descriptions.Item label="Chức vụ">
                {selectedPayslip.ten_chuc_vu || "--"}
              </Descriptions.Item>
              <Descriptions.Item label="Kỳ lương">
                {periodTitle(currentPeriod)}
              </Descriptions.Item>
              <Descriptions.Item label="Trạng thái">
                <Tag color={statusColor[selectedPayslip.trang_thai]}>
                  {selectedPayslip.trang_thai}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Mã phiếu">
                {selectedPayslip.id_phieu_luong}
              </Descriptions.Item>
            </Descriptions>

            <Card
              title="1. Lương P1/P2/P3 và ngày công"
              className="payroll-page-card"
              style={{ borderRadius: 20 }}
            >
              <Descriptions bordered size="small" column={1}>
                <Descriptions.Item label="P1 - Lương cơ bản theo vị trí">
                  {money(selectedPayslip.p1)} VND
                </Descriptions.Item>
                <Descriptions.Item label="P2 - Lương theo năng lực">
                  {money(selectedPayslip.p2)} VND
                </Descriptions.Item>
                <Descriptions.Item label="P3 - Lương theo hiệu suất">
                  {money(selectedPayslip.p3)} VND
                </Descriptions.Item>
                <Descriptions.Item label="Tổng P1 + P2 + P3">
                  {money(
                    Number(selectedPayslip.p1 || 0) +
                      Number(selectedPayslip.p2 || 0) +
                      Number(selectedPayslip.p3 || 0),
                  )}{" "}
                  VND
                </Descriptions.Item>
                <Descriptions.Item label="Ngày công chuẩn">
                  {selectedPayslip.so_ngay_cong_chuan}
                </Descriptions.Item>
                <Descriptions.Item label="Ngày công thực tế">
                  {selectedPayslip.so_ngay_cong_thuc_te}
                </Descriptions.Item>
                <Descriptions.Item label="Công thức lương thời gian" span={2}>
                  ((P1 + P2 + P3) / {selectedPayslip.so_ngay_cong_chuan || 0}) x{" "}
                  {selectedPayslip.so_ngay_cong_thuc_te || 0} ={" "}
                  <Text strong>
                    {money(selectedPayslip.luong_thoi_gian)} VND
                  </Text>
                </Descriptions.Item>
              </Descriptions>
            </Card>

            <Card
              title="2. Thu nhập trước thuế và khoản cộng"
              className="payroll-page-card"
              style={{ borderRadius: 20 }}
            >
              <Descriptions bordered size="small" column={1}>
                <Descriptions.Item label="Lương thời gian">
                  {money(selectedPayslip.luong_thoi_gian)} VND
                </Descriptions.Item>
                <Descriptions.Item label="Tiền OT">
                  {selectedPayslip.so_gio_ot_thuc_te || 0} giờ ·{" "}
                  {money(selectedPayslip.tong_tien_ot)} VND
                </Descriptions.Item>
                <Descriptions.Item label="Tổng phụ cấp">
                  {money(selectedPayslip.tong_phu_cap)} VND
                </Descriptions.Item>
                <Descriptions.Item label="Phụ cấp chịu thuế">
                  {money(selectedPayslip.phu_cap_chiu_thue)} VND
                </Descriptions.Item>
                <Descriptions.Item label="Phụ cấp không chịu thuế">
                  {money(selectedPayslip.phu_cap_khong_chiu_thue)} VND
                </Descriptions.Item>
                <Descriptions.Item label="Thưởng">
                  {money(selectedPayslip.tong_thuong)} VND
                </Descriptions.Item>
                <Descriptions.Item
                  label="Tổng thu nhập trước khấu trừ"
                  span={2}
                >
                  <Text strong>{money(selectedPayslip.tong_thu_nhap)} VND</Text>
                </Descriptions.Item>
                <Descriptions.Item label="Thu nhập chịu thuế" span={2}>
                  Lương thời gian + phụ cấp chịu thuế + thưởng + OT chịu thuế ={" "}
                  <Text strong>
                    {money(selectedPayslip.thu_nhap_chiu_thue)} VND
                  </Text>
                </Descriptions.Item>
              </Descriptions>
            </Card>

            <Row gutter={[12, 12]}>
              <Col xs={24} lg={12}>
                <Card
                  title="Chi tiết phụ cấp"
                  className="payroll-page-card"
                  style={{ borderRadius: 20 }}
                >
                  <Table
                    rowKey={(r: any) => r.id_pc || r.ten_pc}
                    size="small"
                    pagination={false}
                    dataSource={selectedPayslip.chi_tiet_phu_cap || []}
                    locale={{
                      emptyText: <Empty description="Không có phụ cấp" />,
                    }}
                    columns={[
                      { title: "Khoản phụ cấp", dataIndex: "ten_pc" },
                      {
                        title: "Tính thuế",
                        dataIndex: "co_tinh_thue",
                        align: "center",
                        render: (v) => (
                          <Tag color={v ? "orange" : "green"}>
                            {v ? "Chịu thuế" : "Miễn thuế"}
                          </Tag>
                        ),
                      },
                      {
                        title: "Số tiền",
                        dataIndex: "so_tien",
                        align: "right",
                        render: (v) => money(v),
                      },
                    ]}
                  />
                </Card>
              </Col>
              <Col xs={24} lg={12}>
                <Card
                  title="Chi tiết thưởng / phạt"
                  className="payroll-page-card"
                  style={{ borderRadius: 20 }}
                >
                  <Table
                    rowKey={(r: any, index?: number) => r.id_qd_tp || index}
                    size="small"
                    pagination={false}
                    dataSource={selectedPayslip.chi_tiet_thuong || []}
                    locale={{
                      emptyText: <Empty description="Không có thưởng/phạt" />,
                    }}
                    columns={[
                      {
                        title: "Loại",
                        dataIndex: "loai_ap_dung",
                        render: (v) => (
                          <Tag color={v === "THUONG" ? "green" : "red"}>
                            {v}
                          </Tag>
                        ),
                      },
                      { title: "Mã quyết định", dataIndex: "id_qd_tp" },
                      {
                        title: "Số tiền",
                        dataIndex: "gia_tri_ap_dung",
                        align: "right",
                        render: (v) => money(v),
                      },
                    ]}
                  />
                </Card>
              </Col>
            </Row>

            <Card
              title="3. Giảm trừ gia cảnh và thuế TNCN"
              className="payroll-page-card"
              style={{ borderRadius: 20 }}
            >
              <Descriptions bordered size="small" column={1}>
                <Descriptions.Item label="Thu nhập chịu thuế">
                  {money(selectedPayslip.thu_nhap_chiu_thue)} VND
                </Descriptions.Item>
                <Descriptions.Item label="Tiền bảo hiểm được trừ">
                  {money(selectedPayslip.tien_bao_hiem)} VND
                </Descriptions.Item>
                <Descriptions.Item label="Giảm trừ bản thân">
                  {money(selectedPayslip.giam_tru_ban_than)} VND
                </Descriptions.Item>
                <Descriptions.Item label="Số người phụ thuộc">
                  {selectedPayslip.so_nguoi_phu_thuoc || 0} người
                </Descriptions.Item>
                <Descriptions.Item label="Giảm trừ mỗi người phụ thuộc">
                  {money(dependentDeductionEach(selectedPayslip))} VND
                </Descriptions.Item>
                <Descriptions.Item label="Tổng giảm trừ người phụ thuộc">
                  {money(selectedPayslip.giam_tru_nguoi_phu_thuoc)} VND
                </Descriptions.Item>
                <Descriptions.Item label="Tổng giảm trừ gia cảnh">
                  {money(selectedPayslip.tong_giam_tru_gia_canh)} VND
                </Descriptions.Item>
                <Descriptions.Item label="Thu nhập tính thuế">
                  {money(selectedPayslip.thu_nhap_tinh_thue)} VND
                </Descriptions.Item>
                <Descriptions.Item
                  label="Công thức thu nhập tính thuế"
                  span={2}
                >
                  Max(0, thu nhập chịu thuế - bảo hiểm - tổng giảm trừ gia cảnh)
                  ={" "}
                  <Text strong>
                    {money(selectedPayslip.thu_nhap_tinh_thue)} VND
                  </Text>
                </Descriptions.Item>
                <Descriptions.Item label="Thuế TNCN phải nộp" span={2}>
                  <Text strong>{money(selectedPayslip.thue_tncn)} VND</Text>
                </Descriptions.Item>
              </Descriptions>
              <Table
                rowKey={(r: any) => r.id_bac_thue}
                size="small"
                pagination={false}
                style={{ marginTop: 12 }}
                dataSource={selectedPayslip.chi_tiet_thue || []}
                locale={{
                  emptyText: <Empty description="Không có chi tiết bậc thuế" />,
                }}
                columns={[
                  { title: "Bậc thuế", dataIndex: "id_bac_thue" },
                  {
                    title: "Thu nhập từ",
                    dataIndex: "thu_nhap_tu",
                    align: "right",
                    render: (v) => money(v),
                  },
                  {
                    title: "Thu nhập đến",
                    dataIndex: "thu_nhap_den",
                    align: "right",
                    render: (v) => money(v),
                  },
                  {
                    title: "Thuế suất",
                    dataIndex: "phan_tram_thue",
                    align: "center",
                    render: percent,
                  },
                ]}
              />
            </Card>

            <Row gutter={[12, 12]}>
              <Col xs={24} lg={12}>
                <Card
                  title="4. Bảo hiểm"
                  className="payroll-page-card"
                  style={{ borderRadius: 20 }}
                >
                  <Descriptions
                    bordered
                    column={1}
                    size="small"
                    style={{ marginBottom: 12 }}
                  >
                    <Descriptions.Item label="Lương đóng bảo hiểm">
                      {money(selectedPayslip.luong_dong_bao_hiem)} VND
                    </Descriptions.Item>
                    <Descriptions.Item label="Tổng tỷ lệ bảo hiểm">
                      {percent(selectedPayslip.tong_ty_le_bao_hiem)}
                    </Descriptions.Item>
                    <Descriptions.Item label="Tổng tiền bảo hiểm">
                      {money(selectedPayslip.tien_bao_hiem)} VND
                    </Descriptions.Item>
                  </Descriptions>
                  <Table
                    rowKey={(r: any) => r.id_bao_hiem}
                    size="small"
                    pagination={false}
                    dataSource={selectedPayslip.chi_tiet_bao_hiem || []}
                    locale={{
                      emptyText: (
                        <Empty description="Không có chi tiết bảo hiểm" />
                      ),
                    }}
                    columns={[
                      { title: "Khoản bảo hiểm", dataIndex: "ten_bao_hiem" },
                      {
                        title: "Tỷ lệ",
                        dataIndex: "ty_le",
                        align: "center",
                        render: percent,
                      },
                      {
                        title: "Số tiền",
                        dataIndex: "so_tien",
                        align: "right",
                        render: (v) => money(v),
                      },
                    ]}
                  />
                </Card>
              </Col>
              <Col xs={24} lg={12}>
                <Card
                  title="5. Khấu trừ khác và lương thực lãnh"
                  className="payroll-page-card"
                  style={{ borderRadius: 20 }}
                >
                  <Descriptions
                    bordered
                    column={1}
                    size="small"
                    style={{ marginBottom: 12 }}
                  >
                    <Descriptions.Item label="Tổng khấu trừ khác">
                      {money(selectedPayslip.tong_khau_tru)} VND
                    </Descriptions.Item>
                    <Descriptions.Item label="Tổng tiền phạt">
                      {money(selectedPayslip.tong_tien_phat)} VND
                    </Descriptions.Item>
                    <Descriptions.Item label="Công thức lương thực lãnh">
                      Tổng thu nhập - bảo hiểm - thuế TNCN - khấu trừ - phạt ={" "}
                      <Text strong style={{ color: "#16a34a" }}>
                        {money(selectedPayslip.luong_thuc_linh)} VND
                      </Text>
                    </Descriptions.Item>
                  </Descriptions>
                  <Table
                    rowKey={(r: any) => r.id_khau_tru}
                    size="small"
                    pagination={false}
                    dataSource={selectedPayslip.chi_tiet_khau_tru || []}
                    locale={{
                      emptyText: <Empty description="Không có khấu trừ khác" />,
                    }}
                    columns={[
                      { title: "Khoản khấu trừ", dataIndex: "ten_khau_tru" },
                      {
                        title: "Bắt buộc",
                        dataIndex: "bat_buoc",
                        align: "center",
                        render: (v) => (
                          <Tag color={v ? "red" : "default"}>
                            {v ? "Có" : "Không"}
                          </Tag>
                        ),
                      },
                      {
                        title: "Số tiền",
                        dataIndex: "so_tien",
                        align: "right",
                        render: (v) => money(v),
                      },
                    ]}
                  />
                </Card>
              </Col>
            </Row>
          </Space>
        )}
      </Drawer>}

      <FormModalLayout
        open={createOpen}
        setOpen={setCreateOpen}
        isDark={isDark}
        title="Tạo kỳ lương"
        width={660}
        loading={saving}
        onSubmit={() => form.submit()}
        submitText="Tạo kỳ lương"
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={createPeriod}
        >
          <Row gutter={14}>
            <Col xs={24} md={12}>
              <Form.Item
                name="month"
                label="Tháng/Năm"
                rules={[{ required: true, message: "Chọn tháng lương" }]}
              >
                <DatePicker
                  picker="month"
                  format="MM/YYYY"
                  style={{ width: "100%" }}
                  disabled={periods.length > 0}
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="ngay_khoa_luong"
                label="Ngày khóa lương"
                rules={[{ required: true, message: "Chọn ngày khóa" }]}
              >
                <DatePicker
                  format="DD/MM/YYYY"
                  style={{ width: "100%" }}
                  disabledDate={(current) =>
                    Boolean(current && current < dayjs().startOf("day"))
                  }
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="ten_ky_luong" label="Tên kỳ lương">
                <Input placeholder="Ví dụ: Bảng lương tháng 06/2026" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </FormModalLayout>

      <FormModalLayout
        open={generateOpen}
        setOpen={setGenerateOpen}
        isDark={isDark}
        title={`Sinh bảng lương ${periodTitle(currentPeriod)}`}
        width={640}
        loading={saving}
        onSubmit={() => generate(generateForm.getFieldsValue())}
        submitText="Sinh theo phạm vi đã chọn"
        extraFooter={
          <Button
            type="primary"
            loading={saving}
            onClick={() => {
              generateForm.setFieldsValue({ id_pb: "__ALL__" });
              void generate(generateForm.getFieldsValue());
            }}
          >
            Sinh toàn công ty
          </Button>
        }
      >
        <Form
          form={generateForm}
          layout="vertical"
          initialValues={{ id_pb: "__ALL__" }}
        >
          <Alert
            showIcon
            type="info"
            message="Mặc định sinh bảng lương cho toàn công ty. Chỉ chọn phòng ban khi muốn sinh lại riêng một phòng."
            style={{ marginBottom: 16 }}
          />
          <Alert
            showIcon
            type="info"
            message="Hệ thống sẽ lấy dữ liệu từ Attendance, P1, P2, P3, phụ cấp, thưởng, khấu trừ, thuế và bảo hiểm đã cấu hình trong DB."
            style={{ marginBottom: 16 }}
          />
          <Form.Item name="id_pb" label="Phạm vi sinh bảng lương">
            <Select
              options={[
                { value: "__ALL__", label: "Toàn công ty" },
                ...departments.map((item) => ({
                  value: item.id_pb,
                  label: item.ten_pb,
                })),
              ]}
            />
          </Form.Item>
          <Form.List name="dieu_chinh_ky_truoc">
            {(fields, { add, remove }) => (
              <Space direction="vertical" size={12} style={{ width: "100%" }}>
                <Text strong>Điều chỉnh kỳ trước</Text>
                {fields.map((field) => (
                  <Card key={field.key} size="small" style={{ borderRadius: 8 }}>
                    <Row gutter={12}>
                      <Col xs={24} md={8}>
                        <Form.Item name={[field.name, "cccd_nv"]} label="CCCD NV" rules={[{ required: true, message: "Nhập CCCD" }]}>
                          <Input />
                        </Form.Item>
                      </Col>
                      <Col xs={12} md={5}>
                        <Form.Item name={[field.name, "tang"]} label="Tăng">
                          <InputNumber min={0} style={{ width: "100%" }} />
                        </Form.Item>
                      </Col>
                      <Col xs={12} md={5}>
                        <Form.Item name={[field.name, "giam"]} label="Giảm">
                          <InputNumber min={0} style={{ width: "100%" }} />
                        </Form.Item>
                      </Col>
                      <Col xs={24} md={6}>
                        <Form.Item name={[field.name, "ly_do"]} label="Lý do" rules={[{ required: true, message: "Nhập lý do" }]}>
                          <Input />
                        </Form.Item>
                      </Col>
                      <Col span={24}>
                        <Button danger onClick={() => remove(field.name)}>Xóa điều chỉnh</Button>
                      </Col>
                    </Row>
                  </Card>
                ))}
                <Button onClick={() => add({ tang: 0, giam: 0 })}>Thêm điều chỉnh</Button>
              </Space>
            )}
          </Form.List>
        </Form>
      </FormModalLayout>

      <FormModalLayout
        open={Boolean(feedbackTarget)}
        setOpen={(next) => !next && setFeedbackTarget(null)}
        isDark={isDark}
        title="Xử lý phản hồi phiếu lương"
        width={680}
        loading={saving}
        onSubmit={() => feedbackForm.submit()}
        submitText="Lưu xử lý"
      >
        <Form form={feedbackForm} layout="vertical" onFinish={resolveSalaryFeedback} initialValues={{ trang_thai: "RESOLVED" }}>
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

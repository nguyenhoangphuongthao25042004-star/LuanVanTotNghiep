import { useEffect, useMemo, useState } from "react";
import { Row, Col, Card, Typography, Space, Avatar, Spin, Alert, Tag } from "antd";

import {
  TeamOutlined,
  UserOutlined,
  UserSwitchOutlined,
  UserDeleteOutlined,
  HeartOutlined,
  HomeOutlined,
  CarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  LogoutOutlined,
  QuestionCircleOutlined,
  FireOutlined,
  FileSyncOutlined,
  FileDoneOutlined,
  HourglassOutlined,
  StopOutlined,
  MedicineBoxOutlined,
  SmileOutlined,
  CalendarOutlined,
  FileTextOutlined,
  SendOutlined,
  DollarOutlined,
  LockOutlined,
} from "@ant-design/icons";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { useTheme } from "../../context/giaodiencontext";
import { getDashboardSummary } from "../../services/api.dashboard";

const { Title, Text } = Typography;

interface DashboardSummary {
  hrOverview: {
    totalEmployees: number;
    activeEmployees: number;
    resignedEmployees: number;
    probationEmployees: number;
    maternityEmployees: number;
    wfhToday: number;
    businessTripToday: number;
  };
  attendance: {
    onTime: number;
    late: number;
    earlyLeave: number;
    missingCheckInOut: number;
    otToday: number;
    pendingAdjustments: number;
    pendingConfirmations: number;
  };
  leave: {
    pendingManagerApproval: number;
    pendingHrApproval: number;
    approved: number;
    rejected: number;
    sickLeave: number;
    maternityLeave: number;
    personalLeave: number;
    annualLeave: number;
    year: number;
  };
  evaluation: {
    activePeriod: { id: string; ten_ky: string } | null;
    waitingEmployee: number;
    waitingManager: number;
    published: number;
  };
  payroll: {
    currentPeriod: { id_ky_luong: string; ten_ky_luong: string; trang_thai: string } | null;
    draft: number;
    waitingEmployeeFeedback: number;
    waitingDirectorApproval: number;
    published: number;
    locked: number;
  };
  charts: {
    employeesByDepartment: { department: string; employees: number }[];
    attendanceByMonth: { thang: number; nam: number; soNgayCongThucTe: number; soLanDiMuon: number; soGioOt: number }[];
    leaveByMonth: { thang: number; nam: number; soDonNghiPhep: number }[];
    payrollCostByMonth: { thang: number; nam: number; tongChiPhiLuong: number }[];
    kpiAverageByDepartment: { department: string; kpiAverage: number }[];
  };
}

const HRDashboard = () => {
  const { isDark } = useTheme();
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    getDashboardSummary()
      .then((res) => {
        if (mounted) setData(res.data.data);
      })
      .catch(() => {
        if (mounted) setError("Không thể tải dữ liệu dashboard. Vui lòng thử lại.");
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const bgColor = isDark ? "#020617" : "#f8fafc";
  const cardColor = isDark ? "#0f172a" : "#ffffff";
  const textColor = isDark ? "#f8fafc" : "#0f172a";
  const subText = isDark ? "#94a3b8" : "#64748b";
  const borderColor = isDark ? "rgba(148,163,184,0.12)" : "#e2e8f0";

  const glassCard = {
    background: cardColor,
    border: `1px solid ${borderColor}`,
    borderRadius: 20,
    overflow: "hidden",
    boxShadow: isDark
      ? "0 10px 40px rgba(0,0,0,0.24)"
      : "0 10px 30px rgba(15,23,42,0.06)",
  };

  const sectionCard = {
    ...glassCard,
    borderRadius: 28,
  };

  const monthLabel = (thang: number, nam: number) => `T${thang}/${String(nam).slice(2)}`;

  const attendanceChartData = useMemo(
    () =>
      (data?.charts.attendanceByMonth || []).map((row) => ({
        name: monthLabel(row.thang, row.nam),
        "Công thực tế": row.soNgayCongThucTe,
        "Đi trễ": row.soLanDiMuon,
        "Giờ OT": row.soGioOt,
      })),
    [data],
  );

  const leaveChartData = useMemo(
    () =>
      (data?.charts.leaveByMonth || []).map((row) => ({
        name: monthLabel(row.thang, row.nam),
        "Đơn nghỉ phép": row.soDonNghiPhep,
      })),
    [data],
  );

  const payrollChartData = useMemo(
    () =>
      (data?.charts.payrollCostByMonth || []).map((row) => ({
        name: monthLabel(row.thang, row.nam),
        "Chi phí lương": row.tongChiPhiLuong,
      })),
    [data],
  );

  const deptChartData = useMemo(
    () => (data?.charts.employeesByDepartment || []).map((row) => ({ name: row.department, "Nhân viên": row.employees })),
    [data],
  );

  const kpiChartData = useMemo(
    () => (data?.charts.kpiAverageByDepartment || []).map((row) => ({ name: row.department, "KPI TB": row.kpiAverage })),
    [data],
  );

  const StatTile = ({
    title,
    value,
    icon,
    color,
  }: {
    title: string;
    value: string | number;
    icon: React.ReactNode;
    color: string;
  }) => (
    <Col xs={12} sm={8} md={6} xl={6}>
      <Card style={glassCard} bodyStyle={{ padding: 18 }}>
        <Space direction="vertical" size={10} style={{ width: "100%" }}>
          <Avatar
            size={40}
            style={{ background: `${color}20`, color, fontSize: 18 }}
            icon={icon}
          />
          <Space direction="vertical" size={0}>
            <Text style={{ color: subText, fontSize: 13 }}>{title}</Text>
            <Title level={3} style={{ margin: 0, color: textColor }}>
              {value}
            </Title>
          </Space>
        </Space>
      </Card>
    </Col>
  );

  const SectionTitle = ({ title, subtitle }: { title: string; subtitle?: string }) => (
    <Space direction="vertical" size={0} style={{ marginBottom: 16, marginTop: 8 }}>
      <Title level={3} style={{ margin: 0, color: textColor }}>
        {title}
      </Title>
      {subtitle && <Text style={{ color: subText }}>{subtitle}</Text>}
    </Space>
  );

  const ChartCard = ({
    title,
    subtitle,
    children,
  }: {
    title: string;
    subtitle?: string;
    children: React.ReactNode;
  }) => (
    <Card style={{ ...glassCard, height: "100%" }} bodyStyle={{ padding: 24 }}>
      <Space direction="vertical" size={16} style={{ width: "100%" }}>
        <div>
          <Title level={4} style={{ marginBottom: 2, color: textColor }}>
            {title}
          </Title>
          {subtitle && <Text style={{ color: subText }}>{subtitle}</Text>}
        </div>
        <div style={{ width: "100%", height: 300 }}>{children}</div>
      </Space>
    </Card>
  );

  if (loading) {
    return (
      <div style={{ background: bgColor, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Spin size="large" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div style={{ background: bgColor, minHeight: "100vh", padding: 28 }}>
        <Alert type="error" message={error || "Không có dữ liệu"} showIcon />
      </div>
    );
  }

  return (
    <div style={{ background: bgColor, minHeight: "100vh", padding: 28 }}>
      {/* HEADER */}
      <Card style={{ ...sectionCard, position: "relative", marginBottom: 28 }} bodyStyle={{ padding: "36px 42px" }}>
        <div
          style={{
            position: "absolute",
            top: -70,
            right: -70,
            width: 240,
            height: 240,
            borderRadius: "50%",
            background: isDark ? "rgba(59,130,246,0.10)" : "#dbeafe",
          }}
        />
        <Space direction="vertical" size={10}>
          <Title level={1} style={{ margin: 0, color: textColor }}>
            HR Dashboard
          </Title>
          <Text style={{ color: subText, fontSize: 16 }}>
            Tổng quan nhân sự, chấm công, nghỉ phép, đánh giá và lương — dữ liệu thời gian thực
          </Text>
        </Space>
      </Card>

      {/* HR OVERVIEW */}
      <SectionTitle title="Tổng quan nhân sự" />
      <Row gutter={[16, 16]}>
        <StatTile title="Tổng nhân viên" value={data.hrOverview.totalEmployees} icon={<TeamOutlined />} color="#3b82f6" />
        <StatTile title="Đang làm việc" value={data.hrOverview.activeEmployees} icon={<UserOutlined />} color="#22c55e" />
        <StatTile title="Thử việc" value={data.hrOverview.probationEmployees} icon={<UserSwitchOutlined />} color="#f59e0b" />
        <StatTile title="Đã nghỉ việc" value={data.hrOverview.resignedEmployees} icon={<UserDeleteOutlined />} color="#ef4444" />
        <StatTile title="Nghỉ thai sản" value={data.hrOverview.maternityEmployees} icon={<HeartOutlined />} color="#ec4899" />
        <StatTile title="WFH hôm nay" value={data.hrOverview.wfhToday} icon={<HomeOutlined />} color="#8b5cf6" />
        <StatTile title="Công tác hôm nay" value={data.hrOverview.businessTripToday} icon={<CarOutlined />} color="#06b6d4" />
      </Row>

      {/* ATTENDANCE */}
      <SectionTitle title="Chấm công hôm nay" />
      <Row gutter={[16, 16]}>
        <StatTile title="Đúng giờ" value={data.attendance.onTime} icon={<CheckCircleOutlined />} color="#22c55e" />
        <StatTile title="Đi trễ" value={data.attendance.late} icon={<ClockCircleOutlined />} color="#f59e0b" />
        <StatTile title="Về sớm" value={data.attendance.earlyLeave} icon={<LogoutOutlined />} color="#f97316" />
        <StatTile title="Thiếu chấm công" value={data.attendance.missingCheckInOut} icon={<QuestionCircleOutlined />} color="#ef4444" />
        <StatTile title="OT" value={data.attendance.otToday} icon={<FireOutlined />} color="#3b82f6" />
        <StatTile title="Yêu cầu điều chỉnh công" value={data.attendance.pendingAdjustments} icon={<FileSyncOutlined />} color="#8b5cf6" />
        <StatTile title="Chờ xác nhận bảng công" value={data.attendance.pendingConfirmations} icon={<FileDoneOutlined />} color="#06b6d4" />
      </Row>

      {/* LEAVE */}
      <SectionTitle title={`Nghỉ phép (${data.leave.year})`} />
      <Row gutter={[16, 16]}>
        <StatTile title="Chờ trưởng phòng duyệt" value={data.leave.pendingManagerApproval} icon={<HourglassOutlined />} color="#f59e0b" />
        <StatTile title="Chờ HR duyệt" value={data.leave.pendingHrApproval} icon={<HourglassOutlined />} color="#3b82f6" />
        <StatTile title="Đã duyệt" value={data.leave.approved} icon={<CheckCircleOutlined />} color="#22c55e" />
        <StatTile title="Từ chối" value={data.leave.rejected} icon={<StopOutlined />} color="#ef4444" />
        <StatTile title="Nghỉ ốm" value={data.leave.sickLeave} icon={<MedicineBoxOutlined />} color="#f97316" />
        <StatTile title="Nghỉ thai sản" value={data.leave.maternityLeave} icon={<HeartOutlined />} color="#ec4899" />
        <StatTile title="Nghỉ không lương" value={data.leave.personalLeave} icon={<SmileOutlined />} color="#8b5cf6" />
        <StatTile title="Phép năm" value={data.leave.annualLeave} icon={<CalendarOutlined />} color="#06b6d4" />
      </Row>

      {/* EVALUATION */}
      <SectionTitle title="Đánh giá năng lực" />
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card style={glassCard} bodyStyle={{ padding: 18 }}>
            <Space direction="vertical" size={10} style={{ width: "100%" }}>
              <Avatar size={40} style={{ background: "#3b82f620", color: "#3b82f6", fontSize: 18 }} icon={<FileTextOutlined />} />
              <Space direction="vertical" size={0}>
                <Text style={{ color: subText, fontSize: 13 }}>Kỳ đánh giá đang mở</Text>
                {data.evaluation.activePeriod ? (
                  <Tag color="blue" style={{ marginTop: 4 }}>{data.evaluation.activePeriod.ten_ky}</Tag>
                ) : (
                  <Text style={{ color: textColor, fontWeight: 600 }}>Không có kỳ mở</Text>
                )}
              </Space>
            </Space>
          </Card>
        </Col>
        <StatTile title="Chờ nhân viên tự đánh giá" value={data.evaluation.waitingEmployee} icon={<HourglassOutlined />} color="#f59e0b" />
        <StatTile title="Chờ quản lý đánh giá" value={data.evaluation.waitingManager} icon={<HourglassOutlined />} color="#8b5cf6" />
        <StatTile title="Đã công bố" value={data.evaluation.published} icon={<CheckCircleOutlined />} color="#22c55e" />
      </Row>

      {/* PAYROLL */}
      <SectionTitle title="Bảng lương" />
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card style={glassCard} bodyStyle={{ padding: 18 }}>
            <Space direction="vertical" size={10} style={{ width: "100%" }}>
              <Avatar size={40} style={{ background: "#3b82f620", color: "#3b82f6", fontSize: 18 }} icon={<DollarOutlined />} />
              <Space direction="vertical" size={0}>
                <Text style={{ color: subText, fontSize: 13 }}>Kỳ lương hiện tại</Text>
                {data.payroll.currentPeriod ? (
                  <Tag color="blue" style={{ marginTop: 4 }}>{data.payroll.currentPeriod.ten_ky_luong}</Tag>
                ) : (
                  <Text style={{ color: textColor, fontWeight: 600 }}>Chưa có kỳ lương</Text>
                )}
              </Space>
            </Space>
          </Card>
        </Col>
        <StatTile title="Nháp" value={data.payroll.draft} icon={<FileTextOutlined />} color="#94a3b8" />
        <StatTile title="Chờ nhân viên phản hồi" value={data.payroll.waitingEmployeeFeedback} icon={<SendOutlined />} color="#f59e0b" />
        <StatTile title="Chờ giám đốc duyệt" value={data.payroll.waitingDirectorApproval} icon={<HourglassOutlined />} color="#8b5cf6" />
        <StatTile title="Đã công bố" value={data.payroll.published} icon={<CheckCircleOutlined />} color="#22c55e" />
        <StatTile title="Đã khóa" value={data.payroll.locked} icon={<LockOutlined />} color="#ef4444" />
      </Row>

      {/* CHARTS */}
      <SectionTitle title="Biểu đồ" subtitle="Số liệu tổng hợp theo thời gian và phòng ban" />
      <Row gutter={[22, 22]}>
        <Col xs={24} xl={12}>
          <ChartCard title="Nhân viên theo phòng ban" subtitle="Số nhân viên đang được phân công theo phòng ban">
            <ResponsiveContainer>
              <BarChart data={deptChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke={borderColor} />
                <XAxis dataKey="name" stroke={subText} />
                <YAxis stroke={subText} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="Nhân viên" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </Col>

        <Col xs={24} xl={12}>
          <ChartCard title="Chấm công theo tháng" subtitle="Công thực tế, số lần đi trễ và giờ OT (6 tháng gần nhất)">
            <ResponsiveContainer>
              <BarChart data={attendanceChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke={borderColor} />
                <XAxis dataKey="name" stroke={subText} />
                <YAxis stroke={subText} />
                <Tooltip />
                <Bar dataKey="Công thực tế" fill="#22c55e" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Đi trễ" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Giờ OT" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </Col>

        <Col xs={24} xl={12}>
          <ChartCard title="Nghỉ phép theo tháng" subtitle="Số đơn nghỉ phép đã duyệt (6 tháng gần nhất)">
            <ResponsiveContainer>
              <BarChart data={leaveChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke={borderColor} />
                <XAxis dataKey="name" stroke={subText} />
                <YAxis stroke={subText} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="Đơn nghỉ phép" fill="#ec4899" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </Col>

        <Col xs={24} xl={12}>
          <ChartCard title="Chi phí lương theo tháng" subtitle="Tổng thu nhập chi trả theo kỳ lương (6 kỳ gần nhất)">
            <ResponsiveContainer>
              <AreaChart data={payrollChartData}>
                <defs>
                  <linearGradient id="payrollCost" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={borderColor} />
                <XAxis dataKey="name" stroke={subText} />
                <YAxis stroke={subText} />
                <Tooltip />
                <Area type="monotone" dataKey="Chi phí lương" stroke="#3b82f6" fillOpacity={1} fill="url(#payrollCost)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>
        </Col>

        <Col xs={24} xl={12}>
          <ChartCard title="KPI trung bình theo phòng ban" subtitle="Điểm đánh giá năng lực trung bình (2 kỳ gần nhất)">
            <ResponsiveContainer>
              <BarChart data={kpiChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke={borderColor} />
                <XAxis dataKey="name" stroke={subText} />
                <YAxis stroke={subText} />
                <Tooltip />
                <Bar dataKey="KPI TB" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </Col>
      </Row>
    </div>
  );
};

export default HRDashboard;

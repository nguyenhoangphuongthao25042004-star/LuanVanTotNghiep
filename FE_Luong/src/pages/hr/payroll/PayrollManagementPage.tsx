import { useEffect, useMemo, useState } from "react";
import { Button, Card, Col, Empty, Row, Space, Tabs, message } from "antd";
import {
  ClockCircleOutlined,
  DollarCircleOutlined,
  EditOutlined,
  FileTextOutlined,
  LockOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import { useTheme } from "../../../context/giaodiencontext";
import { PayrollAPI } from "../../../services/api.bangluong";
import { getPayrollErrorMessage } from "../../../utils/payrollErrorMap";
import PageHeader from "../../../components/common/PageHeader";
import StatTile from "../../../components/common/StatTile";
import { PayrollStatusBadge } from "../../../components/payroll/statusMaps";
import PayrollPeriodTab from "./PayrollPeriodTab";
import PayrollListTab from "./PayrollListTab";
import PayrollAdjustmentTab from "./PayrollAdjustmentTab";
import PayrollVersionTab from "./PayrollVersionTab";

export interface KyLuong {
  id_ky_luong: string;
  thang: number;
  nam: number;
  ten_ky_luong?: string;
  ngay_khoa_luong?: string | null;
  han_dieu_chinh?: string | null;
  trang_thai: string;
  ly_do_tu_choi?: string | null;
  cccd_hr_tao?: string | null;
  ten_hr_tao?: string | null;
  ten_nguoi_duyet?: string | null;
  tong_phieu_luong?: number;
  created_at: string;
}

export default function PayrollManagementPage() {
  const { isDark } = useTheme();
  const [messageApi, contextHolder] = message.useMessage();
  const [periods, setPeriods] = useState<KyLuong[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("period");

  const colors = {
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
  };

  const loadPeriods = async (preferId?: string) => {
    setLoading(true);
    try {
      const res = await PayrollAPI.listPeriods();
      const rows = (res.data?.data || []) as KyLuong[];
      setPeriods(rows);
      const wanted = preferId ?? selectedId;
      const nextId = rows.some((item) => item.id_ky_luong === wanted) ? wanted : rows[0]?.id_ky_luong || "";
      setSelectedId(nextId);
    } catch (error) {
      messageApi.error(getPayrollErrorMessage(error, "Không tải được danh sách kỳ lương"));
      setPeriods([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadPeriods();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedPeriod = useMemo(() => periods.find((item) => item.id_ky_luong === selectedId), [periods, selectedId]);

  const stats = useMemo(() => {
    const count = (status: string) => periods.filter((item) => item.trang_thai === status).length;
    return {
      draft: count("DRAFT"),
      generated: count("GENERATED"),
      reviewing: count("SENT") + count("EMPLOYEE_REVIEWING") + count("ADJUSTED"),
      locked: count("LOCKED"),
    };
  }, [periods]);

  return (
    <div style={{ minHeight: "100vh" }}>
      {contextHolder}
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <PageHeader
          isDark={isDark}
          icon={<DollarCircleOutlined />}
          title="Payroll Management"
          subtitle="Sinh bảng lương, gửi phiếu tạm, xử lý phản hồi điều chỉnh và khóa bảng lương theo đúng quy trình backend."
          extra={
            <Button icon={<ReloadOutlined />} loading={loading} onClick={() => loadPeriods()}>
              Làm mới
            </Button>
          }
        />

        <Row gutter={[16, 16]}>
          <Col xs={12} md={6}>
            <StatTile isDark={isDark} color="#2563eb" icon={<FileTextOutlined />} title="Đang tạo" value={stats.draft} />
          </Col>
          <Col xs={12} md={6}>
            <StatTile isDark={isDark} color="#0d9488" icon={<EditOutlined />} title="Đã sinh" value={stats.generated} />
          </Col>
          <Col xs={12} md={6}>
            <StatTile isDark={isDark} color="#d97706" icon={<ClockCircleOutlined />} title="Đang xử lý phản hồi" value={stats.reviewing} />
          </Col>
          <Col xs={12} md={6}>
            <StatTile isDark={isDark} color="#dc2626" icon={<LockOutlined />} title="Đã khóa" value={stats.locked} />
          </Col>
        </Row>

        <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Space wrap style={{ marginBottom: 8 }}>
            {periods.map((item) => (
              <Button
                key={item.id_ky_luong}
                type={item.id_ky_luong === selectedId ? "primary" : "default"}
                onClick={() => setSelectedId(item.id_ky_luong)}
              >
                Tháng {item.thang}/{item.nam} <PayrollStatusBadge kind="period" value={item.trang_thai} />
              </Button>
            ))}
            {periods.length === 0 && !loading && <Empty description="Chưa có kỳ lương" image={Empty.PRESENTED_IMAGE_SIMPLE} />}
          </Space>
        </Card>

        <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={[
              {
                key: "period",
                label: "Payroll Period",
                children: (
                  <PayrollPeriodTab
                    periods={periods}
                    period={selectedPeriod}
                    onPeriodsChanged={(preferId) => loadPeriods(preferId)}
                  />
                ),
              },
              {
                key: "list",
                label: "Payroll List",
                children: <PayrollListTab period={selectedPeriod} />,
              },
              {
                key: "adjustment",
                label: "Payroll Adjustment",
                children: <PayrollAdjustmentTab period={selectedPeriod} onResolved={() => loadPeriods(selectedId)} />,
              },
              {
                key: "version",
                label: "Payroll Version",
                children: <PayrollVersionTab period={selectedPeriod} />,
              },
            ]}
          />
        </Card>
      </Space>
    </div>
  );
}

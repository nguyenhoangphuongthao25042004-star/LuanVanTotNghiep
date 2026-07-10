import { useEffect, useMemo, useState } from "react";
import { Button, Card, Empty, Select, Space, Tabs, Typography } from "antd";
import { CalendarOutlined, ReloadOutlined } from "@ant-design/icons";
import { message } from "antd";
import { useTheme } from "../../../context/giaodiencontext";
import { AttendanceAPI } from "../../../services/api.chamcong";
import { toArray } from "../../../utils/apiNormalize";
import { getApiErrorMessage } from "../../../utils/apiError";
import PageHeader from "../../../components/common/PageHeader";
import { AttendanceStatusBadge } from "../../../components/attendance/statusMaps";
import AttendanceSheetTab from "./AttendanceSheetTab";
import AttendanceDailyTab from "./AttendanceDailyTab";
import AttendanceBatchTab from "./AttendanceBatchTab";
import AttendanceAdjustmentTab from "./AttendanceAdjustmentTab";

export interface KyCong {
  id_ky_cong: string;
  thang: number;
  nam: number;
  so_ngay_cong_chuan: number;
  ngay_chot_cong: number;
  trang_thai: "OPEN" | "CLOSED";
  tong_ngay_cong?: number;
  tong_bang_cong?: number;
}

const { Text } = Typography;

export default function AttendanceManagementPage() {
  const { isDark } = useTheme();
  const [messageApi, contextHolder] = message.useMessage();
  const [periods, setPeriods] = useState<KyCong[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [loadingPeriods, setLoadingPeriods] = useState(false);
  const [activeTab, setActiveTab] = useState("sheet");

  const colors = {
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
  };

  const loadPeriods = async (preferId?: string) => {
    setLoadingPeriods(true);
    try {
      const response = await AttendanceAPI.listKyCong();
      const rows = toArray(response, ["ky_cong", "kyCong", "periods"]) as KyCong[];
      setPeriods(rows);
      const wanted = preferId ?? selectedId;
      const nextId = rows.some((item) => item.id_ky_cong === wanted) ? wanted : rows[0]?.id_ky_cong || "";
      setSelectedId(nextId);
    } catch (error) {
      messageApi.error(getApiErrorMessage(error, "Không tải được danh sách kỳ công"));
      setPeriods([]);
    } finally {
      setLoadingPeriods(false);
    }
  };

  useEffect(() => {
    void loadPeriods();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedPeriod = useMemo(
    () => periods.find((item) => item.id_ky_cong === selectedId),
    [periods, selectedId],
  );

  return (
    <div style={{ minHeight: "100vh" }}>
      {contextHolder}
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <PageHeader
          isDark={isDark}
          icon={<CalendarOutlined />}
          title="Quản lý chấm công"
          subtitle="Log chấm công + đơn đã duyệt + quyết định nhân sự = bảng công cuối tháng."
          extra={
            <Button icon={<ReloadOutlined />} loading={loadingPeriods} onClick={() => loadPeriods()}>
              Làm mới kỳ công
            </Button>
          }
        />

        <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
          {periods.length === 0 && !loadingPeriods ? (
            <Empty description="Chưa có kỳ công" image={Empty.PRESENTED_IMAGE_SIMPLE} />
          ) : (
            <Space wrap align="center">
              <Text type="secondary">Kỳ công:</Text>
              <Select
                value={selectedId || undefined}
                onChange={setSelectedId}
                style={{ minWidth: 220 }}
                loading={loadingPeriods}
                options={periods.map((item) => ({
                  value: item.id_ky_cong,
                  label: (
                    <Space>
                      Tháng {item.thang}/{item.nam}
                      <AttendanceStatusBadge kind="ky-cong" value={item.trang_thai} />
                    </Space>
                  ),
                }))}
              />
              {selectedPeriod && <AttendanceStatusBadge kind="ky-cong" value={selectedPeriod.trang_thai} />}
            </Space>
          )}
        </Card>

        <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={[
              {
                key: "sheet",
                label: "Bảng công tháng",
                children: (
                  <AttendanceSheetTab
                    period={selectedPeriod}
                    onPeriodsChanged={(preferId) => loadPeriods(preferId)}
                    onGoToAdjustment={() => setActiveTab("adjustment")}
                  />
                ),
              },
              {
                key: "daily",
                label: "Chấm công theo ngày",
                children: <AttendanceDailyTab period={selectedPeriod} />,
              },
              {
                key: "batch",
                label: "Điều chỉnh hàng loạt",
                children: <AttendanceBatchTab period={selectedPeriod} />,
              },
              {
                key: "adjustment",
                label: "Đơn bổ sung công",
                children: <AttendanceAdjustmentTab period={selectedPeriod} />,
              },
            ]}
          />
        </Card>
      </Space>
    </div>
  );
}

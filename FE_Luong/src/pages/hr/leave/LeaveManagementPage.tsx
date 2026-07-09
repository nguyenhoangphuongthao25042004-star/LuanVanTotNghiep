import { useState } from "react";
import { Button, Card, Space, Tabs } from "antd";
import { FieldTimeOutlined, ReloadOutlined } from "@ant-design/icons";
import { useTheme } from "../../../context/giaodiencontext";
import PageHeader from "../../../components/common/PageHeader";
import LeaveRequestsTable from "./LeaveRequestsTable";
import LeaveBalanceTab from "./LeaveBalanceTab";
import LeavePoliciesTab from "./LeavePoliciesTab";

// Phase 7: HR chỉ theo dõi/kiểm tra/xem thống kê nghỉ phép — không tạo đơn
// thay, không trực tiếp duyệt/từ chối, không điều chỉnh hạn mức, không quản
// lý loại/đối tượng nghỉ ở đây (những việc đó đã bị gỡ khỏi các tab con).
export default function LeaveManagementPage() {
  const { isDark } = useTheme();
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div style={{ minHeight: "100vh" }}>
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <PageHeader
          isDark={isDark}
          icon={<FieldTimeOutlined />}
          title="Theo dõi nghỉ phép"
          subtitle="HR theo dõi, kiểm tra và xem thống kê nghỉ phép. Tạo đơn và duyệt đơn do nhân viên/trưởng phòng thực hiện."
          extra={
            <Button icon={<ReloadOutlined />} onClick={() => setRefreshKey((k) => k + 1)}>
              Làm mới
            </Button>
          }
        />

        <Card style={{ borderRadius: 20 }}>
          <Tabs
            items={[
              {
                key: "requests",
                label: "Đơn đang xử lý",
                children: <LeaveRequestsTable key={`active-${refreshKey}`} mode="active" />,
              },
              {
                key: "balance",
                label: "Hạn mức nghỉ phép",
                children: <LeaveBalanceTab key={`balance-${refreshKey}`} />,
              },
              {
                key: "policies",
                label: "Loại / chính sách nghỉ phép",
                children: <LeavePoliciesTab key={`policies-${refreshKey}`} />,
              },
              {
                key: "history",
                label: "Lịch sử nghỉ phép",
                children: <LeaveRequestsTable key={`history-${refreshKey}`} mode="history" />,
              },
            ]}
          />
        </Card>
      </Space>
    </div>
  );
}

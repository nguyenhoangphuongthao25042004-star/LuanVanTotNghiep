import { useEffect, useState } from "react";
import { Alert, Drawer, Empty, Table, Tabs, message } from "antd";
import dayjs from "dayjs";
import { PayrollAPI } from "../../../services/api.bangluong";
import { getPayrollErrorMessage } from "../../../utils/payrollErrorMap";
import { PayrollStatusBadge } from "../../../components/payroll/statusMaps";
import PayslipBreakdownContent from "../../../components/payroll/PayslipBreakdownContent";
import PayrollVersionsPanel from "./PayrollVersionsPanel";

const formatDateTime = (value?: string | null) => (value ? dayjs(value).format("DD/MM/YYYY HH:mm") : "--");
const OFFICIAL_STATUSES = ["LOCKED"];

interface Props {
  open: boolean;
  payslip: any;
  periodLabel: string;
  isDark: boolean;
  onClose: () => void;
}

export default function PayrollDetailDrawer({ open, payslip, periodLabel, isDark, onClose }: Props) {
  const [messageApi, contextHolder] = message.useMessage();
  const [history, setHistory] = useState<any[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const isOfficial = OFFICIAL_STATUSES.includes(payslip?.trang_thai_ky_luong);

  const loadHistory = async () => {
    if (!payslip?.id_phieu_luong) return;
    setHistoryLoading(true);
    try {
      const res = await PayrollAPI.listSalaryFeedbacks({ id_phieu_luong: payslip.id_phieu_luong });
      setHistory(res.data?.data || []);
    } catch (error) {
      messageApi.error(getPayrollErrorMessage(error, "Không tải được lịch sử điều chỉnh"));
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    if (open && payslip) {
      void loadHistory();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, payslip?.id_phieu_luong]);

  return (
    <Drawer
      open={open}
      onClose={onClose}
      width="min(1240px, calc(100vw - 48px))"
      zIndex={99950}
      title={payslip ? `Phiếu lương - ${payslip.ten_nhan_vien || payslip.cccd_nv}` : "Phiếu lương"}
    >
      {contextHolder}
      {payslip && (
        <Tabs
          items={[
            {
              key: "temp",
              label: "Temporary Payslip",
              children: <PayslipBreakdownContent payslip={payslip} periodLabel={periodLabel} isDark={isDark} />,
            },
            {
              key: "official",
              label: "Official Payslip",
              children: isOfficial ? (
                <PayslipBreakdownContent payslip={payslip} periodLabel={periodLabel} isDark={isDark} />
              ) : (
                <Alert type="info" showIcon message="Kỳ lương chưa khóa" description="Phiếu lương chính thức chỉ hiển thị sau khi kỳ lương được khóa (Lock Payroll)." />
              ),
            },
            {
              key: "history",
              label: "Adjustment History",
              children: (
                <Table
                  rowKey="id_phan_hoi"
                  loading={historyLoading}
                  dataSource={history}
                  pagination={{ pageSize: 8 }}
                  locale={{ emptyText: <Empty description="Chưa có phản hồi điều chỉnh nào" /> }}
                  columns={[
                    { title: "Nội dung", dataIndex: "noi_dung", ellipsis: true },
                    { title: "Trạng thái", dataIndex: "trang_thai", width: 130, render: (v) => <PayrollStatusBadge kind="feedback" value={v} /> },
                    { title: "Hướng xử lý", dataIndex: "huong_xu_ly", width: 160, render: (v) => v || "--" },
                    { title: "Phản hồi HR", dataIndex: "phan_hoi_hr", ellipsis: true, render: (v) => v || "--" },
                    { title: "Ngày gửi", dataIndex: "created_at", width: 150, render: formatDateTime },
                    { title: "Ngày xử lý", dataIndex: "resolved_at", width: 150, render: formatDateTime },
                  ]}
                />
              ),
            },
            {
              key: "versions",
              label: "Payroll Versions",
              children: <PayrollVersionsPanel idPhieuLuong={payslip.id_phieu_luong} />,
            },
          ]}
        />
      )}
    </Drawer>
  );
}

import { Drawer } from "antd";
import PayslipBreakdownContent from "./PayslipBreakdownContent";

export default function PayslipDrawer({
  open,
  payslip,
  periodLabel,
  isDark,
  onClose,
}: {
  open: boolean;
  payslip: any;
  periodLabel: string;
  isDark: boolean;
  onClose: () => void;
}) {
  const border = isDark ? "#334155" : "#dbe3ee";
  const page = isDark ? "#020617" : "#f3f6fa";

  return (
    <Drawer
      open={open}
      onClose={onClose}
      width="min(1240px, calc(100vw - 48px))"
      rootClassName="payroll-drawer"
      zIndex={99950}
      title={payslip ? `Phiếu lương - ${payslip.ten_nhan_vien || payslip.cccd_nv}` : "Phiếu lương"}
      styles={{
        header: { borderBottom: `1px solid ${border}` },
        body: { background: page, padding: 24 },
      }}
    >
      <PayslipBreakdownContent payslip={payslip} periodLabel={periodLabel} isDark={isDark} />
    </Drawer>
  );
}

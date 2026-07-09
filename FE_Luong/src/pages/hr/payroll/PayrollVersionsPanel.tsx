import { useEffect, useState } from "react";
import { Button, Empty, Space, Table, Typography, message } from "antd";
import dayjs from "dayjs";
import { PayrollAPI } from "../../../services/api.bangluong";
import { getPayrollErrorMessage } from "../../../utils/payrollErrorMap";
import { PayrollStatusBadge } from "../../../components/payroll/statusMaps";
import PayrollVersionCompare from "./PayrollVersionCompare";

const { Text } = Typography;
const formatDateTime = (value?: string | null) => (value ? dayjs(value).format("DD/MM/YYYY HH:mm") : "--");
const money = (value?: number) => new Intl.NumberFormat("vi-VN").format(Number(value || 0));

// Shared by the Payroll List detail Drawer's "Payroll Versions" tab and the
// standalone Payroll Version tab — same version-list + compare-any-two-rows
// behavior for a given payslip (phieu_luong).
export default function PayrollVersionsPanel({ idPhieuLuong }: { idPhieuLuong?: string }) {
  const [messageApi, contextHolder] = message.useMessage();
  const [versions, setVersions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareResult, setCompareResult] = useState<any>(null);
  const [comparing, setComparing] = useState(false);

  const load = async () => {
    if (!idPhieuLuong) {
      setVersions([]);
      return;
    }
    setLoading(true);
    try {
      const res = await PayrollAPI.getPhienBanList(idPhieuLuong);
      setVersions(res.data?.data || []);
    } catch (error) {
      messageApi.error(getPayrollErrorMessage(error, "Không tải được lịch sử phiên bản"));
      setVersions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setCompareIds([]);
    setCompareResult(null);
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idPhieuLuong]);

  const runCompare = async () => {
    if (compareIds.length !== 2) return;
    setComparing(true);
    try {
      const res = await PayrollAPI.comparePhienBan(compareIds[0], compareIds[1]);
      setCompareResult(res.data?.data);
    } catch (error) {
      messageApi.error(getPayrollErrorMessage(error, "Không so sánh được phiên bản"));
    } finally {
      setComparing(false);
    }
  };

  return (
    <Space direction="vertical" size={14} style={{ width: "100%" }}>
      {contextHolder}
      <Table
        rowKey="id_phien_ban"
        loading={loading}
        dataSource={versions}
        pagination={{ pageSize: 8 }}
        rowSelection={{
          type: "checkbox",
          selectedRowKeys: compareIds,
          onChange: (keys) => setCompareIds(keys.slice(-2) as string[]),
        }}
        locale={{ emptyText: <Empty description="Chưa có phiên bản nào cho phiếu lương này" /> }}
        columns={[
          { title: "Phiên bản", dataIndex: "so_phien_ban", width: 90 },
          { title: "Trạng thái", dataIndex: "trang_thai", width: 120, render: (v) => <PayrollStatusBadge kind="version" value={v} /> },
          { title: "Lý do điều chỉnh", dataIndex: "ly_do", ellipsis: true, render: (v) => v || "--" },
          { title: "Người tạo", dataIndex: "ten_nguoi_tao", width: 150, render: (v) => v || "--" },
          { title: "Thực lĩnh", dataIndex: "luong_thuc_linh", width: 130, render: money },
          { title: "Thời gian tạo", dataIndex: "created_at", width: 160, render: formatDateTime },
        ]}
      />
      <Space>
        <Text type="secondary">Chọn đúng 2 phiên bản để so sánh (đã chọn {compareIds.length}/2).</Text>
        <Button type="primary" disabled={compareIds.length !== 2} loading={comparing} onClick={runCompare}>
          Compare Versions
        </Button>
      </Space>
      {compareResult && <PayrollVersionCompare result={compareResult} />}
    </Space>
  );
}

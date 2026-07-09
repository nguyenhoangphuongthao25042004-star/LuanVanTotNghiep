import { useEffect, useState } from "react";
import { Col, Empty, Row, Select, Typography, message } from "antd";
import { PayrollAPI } from "../../../services/api.bangluong";
import { getPayrollErrorMessage } from "../../../utils/payrollErrorMap";
import PayrollVersionsPanel from "./PayrollVersionsPanel";
import type { KyLuong } from "./PayrollManagementPage";

const { Text } = Typography;

interface Props {
  period?: KyLuong;
}

export default function PayrollVersionTab({ period }: Props) {
  const [messageApi, contextHolder] = message.useMessage();
  const [payslips, setPayslips] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState<string | undefined>();

  useEffect(() => {
    const load = async () => {
      if (!period?.id_ky_luong) {
        setPayslips([]);
        setSelectedId(undefined);
        return;
      }
      try {
        const res = await PayrollAPI.listPayslips({ id_ky_luong: period.id_ky_luong });
        const rows = res.data?.data || [];
        setPayslips(rows);
        setSelectedId(rows[0]?.id_phieu_luong);
      } catch (error) {
        messageApi.error(getPayrollErrorMessage(error, "Không tải được danh sách phiếu lương"));
      }
    };
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period?.id_ky_luong]);

  return (
    <div>
      {contextHolder}
      <Row gutter={[12, 12]} style={{ marginBottom: 16 }} align="middle">
        <Col xs={24} md={10}>
          <Text strong style={{ display: "block", marginBottom: 6 }}>
            Chọn phiếu lương để xem lịch sử phiên bản
          </Text>
          <Select
            showSearch
            style={{ width: "100%" }}
            placeholder="Chọn nhân viên"
            value={selectedId}
            onChange={setSelectedId}
            optionFilterProp="label"
            options={payslips.map((item) => ({
              value: item.id_phieu_luong,
              label: `${item.ten_nhan_vien || item.cccd_nv} - ${item.id_phieu_luong}`,
            }))}
          />
        </Col>
      </Row>

      {selectedId ? (
        <PayrollVersionsPanel idPhieuLuong={selectedId} />
      ) : (
        <Empty description="Chưa có phiếu lương nào trong kỳ này" />
      )}
    </div>
  );
}

import { useEffect, useState } from "react";
import { Button, Card, Col, Drawer, Form, InputNumber, Progress, Row, Space, Table, Typography, message } from "antd";
import { CalendarOutlined, CheckCircleOutlined, FieldTimeOutlined, HistoryOutlined, ReloadOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useTheme } from "../../../context/giaodiencontext";
import { LeaveAPI } from "../../../services/api.nghiphep";
import { getNghiPhepNamReport } from "../../../services/api.baocaonhansu";
import { getLeaveErrorMessage } from "../../../utils/leaveErrorMap";
import { LeaveStatusBadge } from "../../../components/leave/statusMaps";
import StatTile from "../../../components/common/StatTile";
import EmptyState from "../../../components/common/EmptyState";

const { Text } = Typography;
const numberValue = (value: any) => Number(value || 0);
const formatDateTime = (value?: string) => (value ? dayjs(value).format("DD/MM/YYYY HH:mm") : "--");

// Phase 7: HR chỉ xem báo cáo hạn mức — điều chỉnh (adjustHanMuc) đã bị gỡ
// khỏi UI theo yêu cầu "HR chỉ theo dõi". Backend endpoint vẫn còn nhưng
// không còn lối vào từ giao diện này.
export default function LeaveBalanceTab() {
  const { isDark } = useTheme();
  const [messageApi, contextHolder] = message.useMessage();
  const [reportForm] = Form.useForm();
  const [reportItems, setReportItems] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [historyRecord, setHistoryRecord] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const colors = {
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
  };

  const fetchReport = async () => {
    setLoading(true);
    try {
      const reportRes = await getNghiPhepNamReport(reportForm.getFieldsValue());
      setReportItems(reportRes.data?.data?.items || []);
      setSummary(reportRes.data?.data?.summary || {});
    } catch (error) {
      messageApi.error(getLeaveErrorMessage(error, "Không tải được dữ liệu hạn mức nghỉ phép"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reportForm.setFieldsValue({ nam: new Date().getFullYear() });
    void fetchReport();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openHistory = async (record: any) => {
    setHistoryRecord(record);
    setHistoryLoading(true);
    try {
      const res = await LeaveAPI.getLichSuDieuChinhHanMuc({ cccd_nv: record.nhan_vien?.cccd });
      setHistory(res.data?.data || []);
    } catch (error) {
      messageApi.error(getLeaveErrorMessage(error, "Không tải được lịch sử điều chỉnh"));
    } finally {
      setHistoryLoading(false);
    }
  };

  return (
    <div>
      {contextHolder}
      <Space direction="vertical" size={16} style={{ width: "100%" }}>
        <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Row justify="space-between" align="middle" gutter={[16, 16]}>
            <Col>
              <Text type="secondary">Theo dõi hạn mức, số ngày đã nghỉ và còn lại của từng nhân viên theo năm.</Text>
            </Col>
            <Col>
              <Form form={reportForm} layout="inline">
                <Form.Item name="nam">
                  <InputNumber min={1900} addonBefore="Năm" />
                </Form.Item>
                <Button icon={<ReloadOutlined />} onClick={fetchReport} loading={loading}>
                  Tải dữ liệu
                </Button>
              </Form>
            </Col>
          </Row>
        </Card>

        <Row gutter={[16, 16]}>
          <Col xs={24} md={6}>
            <StatTile isDark={isDark} color="#2563eb" icon={<FieldTimeOutlined />} title="Hạn mức" value={summary.tong_han_muc || 0} />
          </Col>
          <Col xs={24} md={6}>
            <StatTile isDark={isDark} color="#0d9488" icon={<CalendarOutlined />} title="Được nghỉ" value={summary.tong_ngay_duoc_nghi || 0} />
          </Col>
          <Col xs={24} md={6}>
            <StatTile isDark={isDark} color="#d97706" icon={<CheckCircleOutlined />} title="Đã nghỉ" value={summary.tong_ngay_da_nghi || 0} />
          </Col>
          <Col xs={24} md={6}>
            <StatTile isDark={isDark} color="#7c3aed" icon={<HistoryOutlined />} title="Còn lại" value={summary.tong_ngay_con_lai || 0} />
          </Col>
        </Row>

        <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Table
            rowKey="id_han_muc"
            loading={loading}
            dataSource={reportItems}
            scroll={{ x: 1000 }}
            locale={{ emptyText: <EmptyState message="Không có dữ liệu hạn mức" /> }}
            pagination={{ pageSize: 10, showSizeChanger: true }}
            columns={[
              { title: "Nhân viên", render: (_, r: any) => r.nhan_vien?.ho_ten || "--" },
              { title: "CCCD", render: (_, r: any) => r.nhan_vien?.cccd || "--" },
              { title: "Loại nghỉ", render: (_, r: any) => r.loai_nghi_phep?.ten_loai || "--" },
              { title: "Được nghỉ", dataIndex: "so_ngay_duoc_nghi" },
              { title: "Đã nghỉ", dataIndex: "so_ngay_da_nghi" },
              { title: "Còn lại", dataIndex: "so_ngay_con_lai" },
              {
                title: "Tỷ lệ dùng",
                render: (_, record: any) => {
                  const total = numberValue(record.so_ngay_duoc_nghi);
                  const used = numberValue(record.so_ngay_da_nghi);
                  const percent = total > 0 ? Math.round((used / total) * 100) : 0;
                  return <Progress percent={percent} size="small" />;
                },
              },
              { title: "Ghi chú", dataIndex: "ghi_chu" },
              {
                title: "Thao tác",
                fixed: "right",
                width: 120,
                render: (_, record: any) => (
                  <Button size="small" icon={<HistoryOutlined />} onClick={() => openHistory(record)}>
                    Lịch sử
                  </Button>
                ),
              },
            ]}
          />
        </Card>
      </Space>

      <Drawer
        open={Boolean(historyRecord)}
        width={560}
        title={`Lịch sử điều chỉnh hạn mức - ${historyRecord?.nhan_vien?.ho_ten || ""}`}
        onClose={() => setHistoryRecord(null)}
        loading={historyLoading}
      >
        <Table
          rowKey="id_lich_su"
          dataSource={history}
          pagination={{ pageSize: 10 }}
          locale={{ emptyText: <EmptyState message="Chưa có lịch sử điều chỉnh" /> }}
          columns={[
            {
              title: "Loại",
              dataIndex: "loai_dieu_chinh",
              render: (v) => <LeaveStatusBadge kind="adjustment" value={v} />,
            },
            { title: "Số ngày", dataIndex: "so_ngay_dieu_chinh" },
            { title: "Trước", dataIndex: "so_ngay_con_lai_truoc" },
            { title: "Sau", dataIndex: "so_ngay_con_lai_sau" },
            { title: "Lý do", dataIndex: "ly_do" },
            { title: "Thời gian", dataIndex: "created_at", render: formatDateTime },
          ]}
        />
      </Drawer>
    </div>
  );
}

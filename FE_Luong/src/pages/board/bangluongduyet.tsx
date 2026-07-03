import { CheckCircleOutlined, CloseCircleOutlined, EyeOutlined, ReloadOutlined } from "@ant-design/icons";
import { Button, Card, Col, Descriptions, Drawer, Empty, Form, Input, Row, Space, Statistic, Table, Tag, Typography, message } from "antd";
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import FormModalLayout from "../../components/common/bocucmodalbieumau";
import { useTheme } from "../../context/giaodiencontext";
import { PayrollAPI } from "../../services/api.bangluong";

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
  SUBMITTED: "Chờ Giám đốc duyệt",
  LOCKED: "Đã khóa chính thức",
};

const money = (value?: number) => new Intl.NumberFormat("vi-VN").format(Number(value || 0));
const fmtDate = (value?: string) => (value ? dayjs(value).format("DD/MM/YYYY") : "--");
const periodTitle = (period?: any) => (period ? `tháng ${period.thang}/${period.nam}` : "tháng --/----");

export default function BoardPayrollApprovalPage() {
  const { isDark } = useTheme();
  const [form] = Form.useForm();
  const [periods, setPeriods] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState<string>();
  const [detail, setDetail] = useState<any>(null);
  const [selectedPayslip, setSelectedPayslip] = useState<any>(null);
  const [rejectOpen, setRejectOpen] = useState(false);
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

  const currentPeriod = detail || periods.find((item) => item.id_ky_luong === selectedId);
  const payslips = detail?.phieu_luong || [];
  const stats = useMemo(() => ({
    employees: payslips.length,
    gross: payslips.reduce((sum: number, item: any) => sum + Number(item.tong_thu_nhap || 0), 0),
    net: payslips.reduce((sum: number, item: any) => sum + Number(item.luong_thuc_linh || 0), 0),
    tax: payslips.reduce((sum: number, item: any) => sum + Number(item.thue_tncn || 0), 0),
    insurance: payslips.reduce((sum: number, item: any) => sum + Number(item.tien_bao_hiem || 0), 0),
  }), [payslips]);

  const loadPeriods = async () => {
    setLoading(true);
    try {
      const res = await PayrollAPI.listPeriods();
      const data = res.data?.data || [];
      setPeriods(data);
      const first = data.find((item: any) => item.trang_thai === "SUBMITTED") || data[0];
      if (!selectedId && first) setSelectedId(first.id_ky_luong);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tải được kỳ lương");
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
      messageApi.error(error.response?.data?.message || "Không tải được chi tiết bảng lương");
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
  }, [selectedId]);

  const approve = async () => {
    if (!selectedId) return;
    setSaving(true);
    try {
      await PayrollAPI.approvePeriod(selectedId);
      messageApi.success("Đã duyệt và khóa kỳ lương");
      await loadPeriods();
      await loadDetail(selectedId);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không duyệt được kỳ lương");
    } finally {
      setSaving(false);
    }
  };

  const reject = async (values: any) => {
    if (!selectedId) return;
    setSaving(true);
    try {
      await PayrollAPI.rejectPeriod(selectedId, values);
      messageApi.success("Đã trả kỳ lương về HR");
      setRejectOpen(false);
      form.resetFields();
      await loadPeriods();
      await loadDetail(selectedId);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không từ chối được kỳ lương");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      {contextHolder}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={6}>
          <Card style={{ borderRadius: 8, borderColor: colors.border, background: colors.card }}>
            <Text strong style={{ color: colors.text, display: "block", marginBottom: 12 }}>Kỳ lương cần xem xét</Text>
            <Space direction="vertical" size={8} style={{ width: "100%" }}>
              {periods.map((item) => {
                const active = item.id_ky_luong === selectedId;
                return (
                  <button
                    key={item.id_ky_luong}
                    type="button"
                    onClick={() => setSelectedId(item.id_ky_luong)}
                    style={{
                      width: "100%",
                      textAlign: "left",
                      padding: "12px 14px",
                      borderRadius: 8,
                      border: `1px solid ${active ? "#2563eb" : colors.border}`,
                      background: active ? (isDark ? "#1e3a8a" : "#eff6ff") : colors.soft,
                      cursor: "pointer",
                    }}
                  >
                    <Text strong style={{ display: "block", color: colors.text }}>{item.ten_ky_luong || `Bảng lương ${periodTitle(item)}`}</Text>
                    <Space size={8} wrap>
                      <Tag color={statusColor[item.trang_thai]}>{statusText[item.trang_thai] || item.trang_thai}</Tag>
                      <Text style={{ color: colors.sub, fontSize: 12 }}>Gửi {fmtDate(item.ngay_gui_duyet)}</Text>
                    </Space>
                  </button>
                );
              })}
              {periods.length === 0 && <Empty description="Chưa có kỳ lương" />}
            </Space>
          </Card>
        </Col>

        <Col xs={24} lg={18}>
          <Space direction="vertical" size={16} style={{ width: "100%" }}>
            <Card style={{ borderRadius: 8, borderColor: colors.border, background: colors.card }}>
              <Row justify="space-between" align="middle" gutter={[16, 16]}>
                <Col>
                  <Title level={3} style={{ margin: 0, color: colors.text }}>Duyệt bảng lương {periodTitle(currentPeriod)}</Title>
                  <Text style={{ color: colors.sub }}>
                    Giám đốc xem tổng quỹ lương, danh sách phiếu lương và duyệt để khóa phát hành chính thức hoặc trả về HR.
                  </Text>
                </Col>
                <Col>
                  <Space wrap>
                    <Button icon={<ReloadOutlined />} onClick={() => selectedId ? loadDetail(selectedId) : loadPeriods()}>Tải lại</Button>
                    <Button danger icon={<CloseCircleOutlined />} disabled={currentPeriod?.trang_thai !== "SUBMITTED"} loading={saving} onClick={() => setRejectOpen(true)}>Từ chối</Button>
                    <Button type="primary" icon={<CheckCircleOutlined />} disabled={currentPeriod?.trang_thai !== "SUBMITTED"} loading={saving} onClick={approve}>Duyệt</Button>
                  </Space>
                </Col>
              </Row>
            </Card>

            <Row gutter={[16, 16]}>
              <Col xs={12} xl={5}><Card style={{ borderRadius: 8 }}><Statistic title="Nhân viên" value={stats.employees} /></Card></Col>
              <Col xs={12} xl={5}><Card style={{ borderRadius: 8 }}><Statistic title="Tổng thu nhập" value={money(stats.gross)} suffix="VND" /></Card></Col>
              <Col xs={12} xl={5}><Card style={{ borderRadius: 8 }}><Statistic title="Quỹ lương thực lãnh" value={money(stats.net)} suffix="VND" valueStyle={{ color: "#16a34a" }} /></Card></Col>
              <Col xs={12} xl={4}><Card style={{ borderRadius: 8 }}><Statistic title="Thuế" value={money(stats.tax)} suffix="VND" /></Card></Col>
              <Col xs={12} xl={5}><Card style={{ borderRadius: 8 }}><Statistic title="Bảo hiểm" value={money(stats.insurance)} suffix="VND" /></Card></Col>
            </Row>

            <Card title={`Danh sách bảng lương ${periodTitle(currentPeriod)}`} style={{ borderRadius: 8, borderColor: colors.border, background: colors.card }}>
              <Table
                rowKey="id_phieu_luong"
                loading={loading}
                dataSource={payslips}
                scroll={{ x: 1350 }}
                locale={{ emptyText: <Empty description="Kỳ lương chưa có phiếu lương" /> }}
                columns={[
                  { title: "Mã NV", dataIndex: "cccd_nv", fixed: "left", width: 130 },
                  { title: "Nhân viên", fixed: "left", width: 230, render: (_: any, r: any) => <Space direction="vertical" size={0}><Text strong>{r.ten_nhan_vien || r.cccd_nv}</Text><Text type="secondary">{r.ten_chuc_vu || "--"} · {r.ten_phong_ban || "--"}</Text></Space> },
                  { title: "P1", dataIndex: "p1", align: "right", width: 120, render: (v) => money(v) },
                  { title: "P2", dataIndex: "p2", align: "right", width: 120, render: (v) => money(v) },
                  { title: "P3", dataIndex: "p3", align: "right", width: 120, render: (v) => money(v) },
                  { title: "Tổng thu nhập", dataIndex: "tong_thu_nhap", align: "right", width: 150, render: (v) => money(v) },
                  { title: "Thuế", dataIndex: "thue_tncn", align: "right", width: 120, render: (v) => money(v) },
                  { title: "Bảo hiểm", dataIndex: "tien_bao_hiem", align: "right", width: 120, render: (v) => money(v) },
                  { title: "Lương thực lãnh", dataIndex: "luong_thuc_linh", align: "right", fixed: "right", width: 180, render: (v) => <Text strong style={{ color: "#16a34a" }}>{money(v)} VND</Text> },
                  { title: "Chi tiết", fixed: "right", width: 100, render: (_: any, r: any) => <Button icon={<EyeOutlined />} onClick={() => setSelectedPayslip(r)}>Xem</Button> },
                ]}
              />
            </Card>
          </Space>
        </Col>
      </Row>

      <Drawer open={Boolean(selectedPayslip)} width={760} zIndex={99900} title="Chi tiết phiếu lương" onClose={() => setSelectedPayslip(null)}>
        {selectedPayslip && (
          <Space direction="vertical" size={16} style={{ width: "100%" }}>
            <Card
              style={{
                borderRadius: 8,
                borderColor: isDark ? "#14532d" : "#bbf7d0",
                background: isDark ? "#052e16" : "#f0fdf4",
              }}
            >
              <Space direction="vertical" size={4} style={{ width: "100%", textAlign: "center" }}>
                <Text strong style={{ color: isDark ? "#86efac" : "#166534" }}>Lương thực lãnh</Text>
                <Title level={2} style={{ margin: 0, color: "#16a34a" }}>
                  {money(selectedPayslip.luong_thuc_linh)} VND
                </Title>
              </Space>
            </Card>

            <Descriptions bordered column={1} size="small">
              <Descriptions.Item label="Nhân viên">{selectedPayslip.ten_nhan_vien || selectedPayslip.cccd_nv}</Descriptions.Item>
              <Descriptions.Item label="P1/P2/P3">{money(selectedPayslip.p1)} / {money(selectedPayslip.p2)} / {money(selectedPayslip.p3)} VND</Descriptions.Item>
              <Descriptions.Item label="Ngày công">{selectedPayslip.so_ngay_cong_thuc_te}/{selectedPayslip.so_ngay_cong_chuan}</Descriptions.Item>
              <Descriptions.Item label="OT">{selectedPayslip.so_gio_ot_thuc_te || 0} giờ · {money(selectedPayslip.tong_tien_ot)} VND</Descriptions.Item>
              <Descriptions.Item label="Tổng thu nhập">{money(selectedPayslip.tong_thu_nhap)} VND</Descriptions.Item>
              <Descriptions.Item label="Bảo hiểm">{money(selectedPayslip.tien_bao_hiem)} VND</Descriptions.Item>
              <Descriptions.Item label="Thuế TNCN">{money(selectedPayslip.thue_tncn)} VND</Descriptions.Item>
              <Descriptions.Item label="Khấu trừ">{money(selectedPayslip.tong_khau_tru)} VND</Descriptions.Item>
            </Descriptions>
          </Space>
        )}
      </Drawer>

      <FormModalLayout open={rejectOpen} setOpen={setRejectOpen} isDark={isDark} title="Từ chối bảng lương" width={620} loading={saving} onSubmit={() => form.submit()} submitText="Trả về HR">
        <Form form={form} layout="vertical" onFinish={reject}>
          <Form.Item name="ly_do_tu_choi" label="Lý do trả về HR" rules={[{ required: true, message: "Nhập lý do từ chối" }]}>
            <Input.TextArea rows={4} placeholder="Ví dụ: Kiểm tra lại OT và khấu trừ của phòng Marketing" />
          </Form.Item>
        </Form>
      </FormModalLayout>
    </div>
  );
}

import {
  Alert,
  Button,
  Card,
  Col,
  Descriptions,
  Form,
  Input,
  InputNumber,
  Row,
  Space,
  Table,
  message,
} from "antd";
import {
  EyeOutlined,
  ReloadOutlined,
  SendOutlined,
  TrophyOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  WalletOutlined,
} from "@ant-design/icons";
import { useEffect, useMemo, useState } from "react";
import FormModalLayout from "../../components/common/bocucmodalbieumau";
import { useTheme } from "../../context/giaodiencontext";
import { P3API } from "../../services/api.p3";
import PageHeader from "../../components/common/PageHeader";
import StatTile from "../../components/common/StatTile";
import StatusBadge from "../../components/common/StatusBadge";
import EmptyState from "../../components/common/EmptyState";
import { getP3StatusKey, p3StatusColorMap, p3StatusLabelMap } from "../../types/p3";

const money = (v?: number) => new Intl.NumberFormat("vi-VN").format(Number(v || 0));

export default function EmployeeP3KpiPage() {
  const { isDark } = useTheme();
  const [form] = Form.useForm();
  const [items, setItems] = useState<any[]>([]);
  const [detail, setDetail] = useState<any>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [filters, setFilters] = useState<any>({ nam: new Date().getFullYear(), thang: new Date().getMonth() + 1 });
  const [loading, setLoading] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
  };

  const current = useMemo(() => items[0], [items]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Backend đã tự lọc chỉ trả về KPI của chính mình ở trạng thái APPROVED/LOCKED — không
      // cần FE tự đoán trạng thái nào "được xem" như bản cũ.
      const res = await P3API.listGanKpi(filters);
      setItems(res.data?.data || []);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tải được KPI P3 của bạn");
    } finally {
      setLoading(false);
    }
  };

  const submitFeedback = async (values: any) => {
    if (!detail?.id) return;
    setLoading(true);
    try {
      await P3API.feedbackGanKpi(detail.id, values);
      messageApi.success("Đã gửi phản hồi KPI");
      setFeedbackOpen(false);
      form.resetFields();
      await openDetail(detail);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không gửi được phản hồi KPI");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, [filters.nam, filters.thang]);

  const openDetail = async (record: any) => {
    setLoading(true);
    try {
      const res = await P3API.getGanKpiDetail(record.id);
      setDetail(res.data?.data || record);
      setDetailOpen(true);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tải được chi tiết KPI P3");
    } finally {
      setLoading(false);
    }
  };

  const openFeedback = async (record: any) => {
    if (record.trang_thai !== "LOCKED") {
      messageApi.info("Chỉ gửi phản hồi khi KPI đã hoàn thành (đã chấm điểm)");
      return;
    }
    await openDetail(record);
    setFeedbackOpen(true);
  };

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      {contextHolder}
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <PageHeader
          isDark={isDark}
          icon={<TrophyOutlined />}
          title="KPI P3 của tôi"
          subtitle="Xem KPI đã được Giám đốc duyệt và theo dõi tiến độ. Không thể tự sửa KPI."
          extra={
            <Space wrap>
              <InputNumber min={2000} max={2200} value={filters.nam} onChange={(v) => setFilters((p: any) => ({ ...p, nam: v }))} />
              <InputNumber min={1} max={12} value={filters.thang} onChange={(v) => setFilters((p: any) => ({ ...p, thang: v }))} />
              <Button icon={<ReloadOutlined />} onClick={fetchData}>Tải lại</Button>
            </Space>
          }
        />

        <Row gutter={[16, 16]}>
          <Col xs={24} md={6}><StatTile isDark={isDark} color="#2563eb" icon={<CalendarOutlined />} title="Tháng" value={`${filters.thang}/${filters.nam}`} /></Col>
          <Col xs={24} md={6}>
            <StatTile
              isDark={isDark}
              color="#0d9488"
              icon={<CheckCircleOutlined />}
              title="Trạng thái"
              value={current ? p3StatusLabelMap[getP3StatusKey(current)] : "Chưa có KPI"}
            />
          </Col>
          <Col xs={24} md={6}><StatTile isDark={isDark} color="#7c3aed" icon={<TrophyOutlined />} title="Điểm KPI" value={current?.tong_diem ?? "--"} /></Col>
          <Col xs={24} md={6}><StatTile isDark={isDark} color="#d97706" icon={<WalletOutlined />} title="P3 thực nhận" value={`${money(current?.luong_p3_thuc_nhan)} VND`} /></Col>
        </Row>

        <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Table
            rowKey="id"
            loading={loading}
            dataSource={items}
            locale={{ emptyText: <EmptyState message="Chưa có KPI nào cho tháng này" description="KPI chỉ xuất hiện sau khi Giám đốc duyệt." /> }}
            scroll={{ x: 900 }}
            columns={[
              { title: "Nhân viên", dataIndex: "ten_nhan_vien" },
              { title: "Phòng ban", dataIndex: "nhan_vien_phong_ban", render: (v) => v || "--" },
              { title: "Chức vụ", dataIndex: "nhan_vien_chuc_vu", render: (v) => v || "--" },
              { title: "Điểm", dataIndex: "tong_diem", render: (v) => v ?? "--" },
              { title: "P3 thực nhận", dataIndex: "luong_p3_thuc_nhan", render: (v) => `${money(v)} VND` },
              {
                title: "Trạng thái",
                render: (_, record) => (
                  <StatusBadge value={getP3StatusKey(record)} labelMap={p3StatusLabelMap} colorMap={p3StatusColorMap} />
                ),
              },
              {
                title: "Thao tác",
                fixed: "right",
                width: 190,
                render: (_, record) => (
                  <Space>
                    <Button icon={<EyeOutlined />} onClick={() => openDetail(record)}>Xem</Button>
                    <Button type="primary" icon={<SendOutlined />} disabled={record.trang_thai !== "LOCKED"} onClick={() => openFeedback(record)}>
                      Phản hồi
                    </Button>
                  </Space>
                ),
              },
            ]}
          />
        </Card>
      </Space>

      <FormModalLayout
        open={detailOpen}
        setOpen={setDetailOpen}
        isDark={isDark}
        title="Chi tiết KPI P3 của tôi"
        width={900}
        onSubmit={() => (detail?.trang_thai === "LOCKED" ? setFeedbackOpen(true) : setDetailOpen(false))}
        submitText={detail?.trang_thai === "LOCKED" ? "Phản hồi" : "Đóng"}
      >
        <Descriptions bordered size="small" column={2} style={{ marginBottom: 16 }}>
          <Descriptions.Item label="Nhân viên">{detail?.ten_nhan_vien}</Descriptions.Item>
          <Descriptions.Item label="Tháng">{filters.thang}/{filters.nam}</Descriptions.Item>
          <Descriptions.Item label="Điểm KPI">{detail?.tong_diem ?? "--"}</Descriptions.Item>
          <Descriptions.Item label="P3 thực nhận">{money(detail?.luong_p3_thuc_nhan)} VND</Descriptions.Item>
        </Descriptions>
        {detail?.trang_thai === "LOCKED" ? (
          <Alert
            showIcon
            type="warning"
            message="KPI đã hoàn thành"
            description="Nếu không đồng ý với điểm đạt hoặc kết quả, hãy bấm Phản hồi để gửi kiến nghị cho trưởng phòng."
            style={{ marginBottom: 16 }}
          />
        ) : null}
        <Table
          rowKey="id"
          pagination={false}
          dataSource={detail?.chi_tiet || []}
          columns={[
            { title: "KPI", dataIndex: "ten_kpi_snapshot" },
            { title: "Trọng số", dataIndex: "trong_so_snapshot", render: (v) => `${v || 0}%` },
            { title: "Chỉ tiêu", dataIndex: "diem_target" },
            { title: "Điểm đạt", dataIndex: "diem_dat", render: (v) => v ?? "--" },
            { title: "Ghi chú", dataIndex: "ghi_chu", render: (v) => v || "--" },
          ]}
        />
        {Array.isArray(detail?.phan_hoi) && (
          <Card title="Phản hồi KPI của tôi" style={{ marginTop: 16, borderRadius: 18 }}>
            <Table
              rowKey={(row: any) => row.id_phan_hoi}
              size="small"
              pagination={false}
              dataSource={detail?.phan_hoi || []}
              locale={{ emptyText: <EmptyState message="Chưa có phản hồi KPI" /> }}
              columns={[
                { title: "Nội dung", dataIndex: "noi_dung", ellipsis: true },
                { title: "Trạng thái", dataIndex: "trang_thai" },
                { title: "Trưởng phòng phản hồi", dataIndex: "phan_hoi_quan_ly", ellipsis: true, render: (value) => value || "--" },
              ]}
            />
          </Card>
        )}
      </FormModalLayout>

      <FormModalLayout open={feedbackOpen} setOpen={setFeedbackOpen} isDark={isDark} title="Phản hồi KPI P3" width={640} loading={loading} onSubmit={() => form.submit()} submitText="Gửi phản hồi">
        <Form form={form} layout="vertical" onFinish={submitFeedback}>
          <Form.Item name="noi_dung" label="Nội dung phản hồi" rules={[{ required: true, message: "Nhập nội dung phản hồi" }]}>
            <Input.TextArea rows={5} placeholder="Ghi rõ tiêu chí hoặc điểm KPI cần trưởng phòng kiểm tra lại..." />
          </Form.Item>
        </Form>
      </FormModalLayout>
    </div>
  );
}

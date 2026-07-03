import {
  Button,
  Card,
  Col,
  Descriptions,
  Empty,
  InputNumber,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import { EyeOutlined, FileTextOutlined, ReloadOutlined } from "@ant-design/icons";
import { useEffect, useMemo, useState } from "react";
import FormModalLayout from "../../components/common/bocucmodalbieumau";
import { useTheme } from "../../context/giaodiencontext";
import { GetData_PB } from "../../services/api.HR.PB";
import { P3API } from "../../services/api.p3";

const { Title, Text } = Typography;
const money = (v?: number) => new Intl.NumberFormat("vi-VN").format(Number(v || 0));

export default function HRP3KpiPage() {
  const { isDark } = useTheme();
  const [departments, setDepartments] = useState<any[]>([]);
  const [report, setReport] = useState<any[]>([]);
  const [detail, setDetail] = useState<any>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [filters, setFilters] = useState<any>({ nam: new Date().getFullYear(), thang: new Date().getMonth() + 1 });
  const [loading, setLoading] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
    text: isDark ? "#f8fafc" : "#0f172a",
    sub: isDark ? "#94a3b8" : "#64748b",
  };

  const stats = useMemo(
    () => ({
      departments: departments.length,
      evaluated: report.length,
      totalP3: report.reduce((sum, item) => sum + Number(item.luong_p3_thuc_nhan || 0), 0),
    }),
    [departments.length, report],
  );

  const deptOptions = departments.map((item: any) => ({ value: item.id_pb, label: item.ten_pb }));

  const fetchData = async () => {
    setLoading(true);
    try {
      const [pbRes, reportRes] = await Promise.all([
        GetData_PB(),
        P3API.getMonthlyReport(filters),
      ]);
      setDepartments(pbRes.data?.data || []);
      setReport(reportRes.data?.data || []);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tải được dữ liệu P3");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, [filters.nam, filters.thang, filters.id_pb, filters.id_chuc_vu]);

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

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      {contextHolder}
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Row justify="space-between" align="middle" gutter={[16, 16]}>
            <Col>
              <Space size={14}>
                <div style={{ width: 54, height: 54, borderRadius: 14, display: "grid", placeItems: "center", background: "#2563eb", color: "#fff", fontSize: 22 }}>
                  <FileTextOutlined />
                </div>
                <Space direction="vertical" size={2}>
                  <Title level={3} style={{ margin: 0, color: colors.text }}>Kết quả KPI P3 cuối tháng</Title>
                  <Text style={{ color: colors.sub }}>HR xem danh sách KPI P3 đã chấm theo từng phòng ban và từng nhân viên.</Text>
                </Space>
              </Space>
            </Col>
            <Col><Button icon={<ReloadOutlined />} onClick={fetchData}>Tải lại</Button></Col>
          </Row>
        </Card>

        <Row gutter={[16, 16]}>
          <Col xs={24} md={6}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="Phòng ban" value={stats.departments} /></Card></Col>
          <Col xs={24} md={6}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="Tháng" value={`${filters.thang}/${filters.nam}`} /></Card></Col>
          <Col xs={24} md={6}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="Đã chấm tháng" value={stats.evaluated} /></Card></Col>
          <Col xs={24} md={6}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="Tổng P3" value={money(stats.totalP3)} suffix="VND" /></Card></Col>
        </Row>

        <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Space direction="vertical" size={14} style={{ width: "100%" }}>
            <Row gutter={[12, 12]}>
              <Col xs={24} md={5}><InputNumber min={2000} max={2200} value={filters.nam} onChange={(v) => setFilters((p: any) => ({ ...p, nam: v }))} style={{ width: "100%" }} /></Col>
              <Col xs={24} md={5}><InputNumber min={1} max={12} value={filters.thang} onChange={(v) => setFilters((p: any) => ({ ...p, thang: v }))} style={{ width: "100%" }} /></Col>
              <Col xs={24} md={8}><Select allowClear placeholder="Phòng ban" value={filters.id_pb} onChange={(v) => setFilters((p: any) => ({ ...p, id_pb: v }))} options={deptOptions} style={{ width: "100%" }} /></Col>
            </Row>
            <Table
              rowKey="id"
              loading={loading}
              dataSource={report}
              locale={{ emptyText: <Empty description="Chưa có kết quả KPI P3 đã được Ban Giám đốc duyệt" /> }}
              scroll={{ x: 1200 }}
              columns={[
                { title: "Nhân viên", dataIndex: "ten_nhan_vien" },
                { title: "Phòng ban", dataIndex: "nhan_vien_phong_ban" },
                { title: "Chức vụ", dataIndex: "nhan_vien_chuc_vu" },
                { title: "Điểm KPI", dataIndex: "tong_diem" },
                { title: "Hệ số KPI", dataIndex: "he_so_kpi" },
                { title: "P3 tối đa", dataIndex: "luong_p3_toi_da_snapshot", render: (v) => `${money(v)} VND` },
                { title: "P3 thực nhận", dataIndex: "luong_p3_thuc_nhan", render: (v) => `${money(v)} VND` },
                { title: "Trạng thái", dataIndex: "trang_thai", render: () => <Tag color="blue">Đã chấm</Tag> },
                { title: "Chi tiết", render: (_, record) => <Button icon={<EyeOutlined />} onClick={() => openDetail(record)}>Xem</Button> },
              ]}
            />
          </Space>
        </Card>
      </Space>

      <FormModalLayout
        open={detailOpen}
        setOpen={setDetailOpen}
        isDark={isDark}
        title="Chi tiết KPI P3 nhân viên"
        width={900}
        onSubmit={() => setDetailOpen(false)}
        submitText="Đóng"
      >
        <Descriptions bordered size="small" column={2} style={{ marginBottom: 16 }}>
          <Descriptions.Item label="Nhân viên">{detail?.ten_nhan_vien}</Descriptions.Item>
          <Descriptions.Item label="Phòng ban">{detail?.ten_phong_ban || detail?.nhan_vien_phong_ban}</Descriptions.Item>
          <Descriptions.Item label="Điểm KPI">{detail?.tong_diem ?? "--"}</Descriptions.Item>
          <Descriptions.Item label="P3 thực nhận">{money(detail?.luong_p3_thuc_nhan)} VND</Descriptions.Item>
        </Descriptions>
        <Table
          rowKey="id"
          pagination={false}
          dataSource={detail?.chi_tiet || []}
          columns={[
            { title: "KPI", dataIndex: "ten_kpi_snapshot" },
            { title: "Trọng số", dataIndex: "trong_so_snapshot", render: (v) => `${v || 0}%` },
            { title: "Target", dataIndex: "diem_target" },
            { title: "Điểm đạt", dataIndex: "diem_dat" },
            { title: "Điểm quy đổi", dataIndex: "diem_quy_doi" },
            { title: "Ghi chú", dataIndex: "ghi_chu", render: (v) => v || "--" },
          ]}
        />
      </FormModalLayout>
    </div>
  );
}

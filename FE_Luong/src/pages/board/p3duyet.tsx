import {
  Button,
  Card,
  Col,
  Descriptions,
  Empty,
  Form,
  Input,
  InputNumber,
  Modal,
  Row,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import { AuditOutlined, CheckCircleOutlined, CloseCircleOutlined, EyeOutlined, ReloadOutlined } from "@ant-design/icons";
import { useEffect, useMemo, useState } from "react";
import FormModalLayout from "../../components/common/bocucmodalbieumau";
import { useTheme } from "../../context/giaodiencontext";
import { P3API } from "../../services/api.p3";

const { Title, Text } = Typography;
const money = (v?: number) => new Intl.NumberFormat("vi-VN").format(Number(v || 0));
const statusColor: Record<string, string> = {
  DRAFT: "default",
  PUBLICIZED: "blue",
  DEPARTMENT_LOCKED: "purple",
  SUBMITTED: "gold",
  LOCKED: "green",
  REJECTED: "red",
};

export default function BoardP3ApprovalPage() {
  const { isDark } = useTheme();
  const [rejectForm] = Form.useForm();
  const [items, setItems] = useState<any[]>([]);
  const [detail, setDetail] = useState<any>(null);
  const [rejectTarget, setRejectTarget] = useState<any>(null);
  const [filters, setFilters] = useState<any>({ nam: new Date().getFullYear(), thang: new Date().getMonth() + 1 });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
    text: isDark ? "#f8fafc" : "#0f172a",
    sub: isDark ? "#94a3b8" : "#64748b",
  };

  const pendingItems = useMemo(() => items.filter((item) => item.trang_thai === "SUBMITTED"), [items]);
  const stats = useMemo(
    () => ({
      submitted: pendingItems.length,
      locked: items.filter((item) => item.trang_thai === "LOCKED").length,
      departmentLocked: items.filter((item) => item.trang_thai === "DEPARTMENT_LOCKED").length,
      totalP3: items.reduce((sum, item) => sum + Number(item.luong_p3_thuc_nhan || 0), 0),
    }),
    [items, pendingItems],
  );

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await P3API.listGanKpi(filters);
      setItems(res.data?.data || []);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tải được bảng duyệt P3");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, [filters.nam, filters.thang]);

  const openDetail = async (record: any) => {
    setDetail(record);
    try {
      const res = await P3API.getGanKpiDetail(record.id);
      setDetail(res.data?.data || record);
    } catch {
      messageApi.error("Không tải được chi tiết KPI");
    }
  };

  const approve = async (record = detail) => {
    if (!record) return;
    setSaving(true);
    try {
      await P3API.approveGanKpi(record.id);
      messageApi.success("Đã duyệt và khóa KPI P3");
      setDetail(null);
      await fetchData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không cập nhật được KPI");
    } finally {
      setSaving(false);
    }
  };

  const approveAll = () => {
    if (!pendingItems.length) {
      messageApi.info("Không có KPI đang chờ duyệt");
      return;
    }
    Modal.confirm({
      title: "Duyệt toàn bộ bảng KPI P3 tháng?",
      content: `Sẽ duyệt ${pendingItems.length} dòng KPI đang chờ trong tháng ${filters.thang}/${filters.nam}.`,
      okText: "Duyệt hết",
      cancelText: "Hủy",
      zIndex: 9991001,
      onOk: async () => {
        setSaving(true);
        try {
          await P3API.approveGanKpiBatch({ ids: pendingItems.map((item) => item.id) });
          messageApi.success(`Đã duyệt ${pendingItems.length} KPI P3`);
          await fetchData();
        } catch (error: any) {
          messageApi.error(error.response?.data?.message || "Không duyệt được toàn bộ bảng");
        } finally {
          setSaving(false);
        }
      },
    });
  };

  const openReject = (record: any = detail) => {
    if (!record) return;
    rejectForm.resetFields();
    setRejectTarget(record);
  };

  const openRejectAll = () => {
    if (!pendingItems.length) {
      messageApi.info("Khong co KPI dang cho duyet");
      return;
    }
    rejectForm.resetFields();
    setRejectTarget({ batch: true });
  };

  const submitReject = async (values: any) => {
    if (!rejectTarget) return;
    setSaving(true);
    try {
      const payload = { phan_hoi_giam_doc: values.phan_hoi_giam_doc };
      if (rejectTarget.batch) {
        await P3API.rejectGanKpiBatch({ ids: pendingItems.map((item) => item.id), ...payload });
        messageApi.success(`Đã gửi phản hồi ${pendingItems.length} KPI P3 cho trưởng phòng`);
      } else {
        await P3API.rejectGanKpi(rejectTarget.id, payload);
        messageApi.success("Đã gửi phản hồi KPI P3 cho trưởng phòng");
      }
      setRejectTarget(null);
      setDetail(null);
      await fetchData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không gửi được phản hồi KPI");
    } finally {
      setSaving(false);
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
                <div style={{ width: 54, height: 54, borderRadius: 14, display: "grid", placeItems: "center", background: "#7c3aed", color: "#fff", fontSize: 22 }}>
                  <AuditOutlined />
                </div>
                <Space direction="vertical" size={2}>
                  <Title level={3} style={{ margin: 0, color: colors.text }}>Duyệt KPI P3</Title>
                  <Text style={{ color: colors.sub }}>Ban giám đốc chỉ duyệt KPI đã được trưởng phòng chốt phòng ban và gửi lên. Duyệt xong KPI chuyển LOCKED.</Text>
                </Space>
              </Space>
            </Col>
            <Col>
              <Space>
                <InputNumber min={2000} max={2200} value={filters.nam} onChange={(v) => setFilters((p: any) => ({ ...p, nam: v }))} />
                <InputNumber min={1} max={12} value={filters.thang} onChange={(v) => setFilters((p: any) => ({ ...p, thang: v }))} />
                <Button icon={<ReloadOutlined />} onClick={fetchData}>Tải lại</Button>
                <Button danger icon={<CloseCircleOutlined />} loading={saving} onClick={openRejectAll}>Phản hồi trưởng phòng ({pendingItems.length})</Button>
                <Button type="primary" icon={<CheckCircleOutlined />} loading={saving} onClick={approveAll}>Duyệt hết ({pendingItems.length})</Button>
              </Space>
            </Col>
          </Row>
        </Card>

        <Row gutter={[16, 16]}>
          <Col xs={24} md={6}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="Chờ duyệt" value={stats.submitted} /></Card></Col>
          <Col xs={24} md={6}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="Đã chốt phòng" value={stats.departmentLocked} /></Card></Col>
          <Col xs={24} md={6}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="Đã khóa" value={stats.locked} /></Card></Col>
          <Col xs={24} md={6}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="P3 thực nhận" value={money(stats.totalP3)} suffix="VND" /></Card></Col>
        </Row>

        <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Table
            rowKey="id"
            loading={loading}
            dataSource={items}
            locale={{ emptyText: <Empty description="Chưa có KPI P3 trong tháng" /> }}
            scroll={{ x: 1100 }}
            columns={[
              { title: "Mã", dataIndex: "id" },
              { title: "Nhân viên", dataIndex: "ten_nhan_vien" },
              { title: "Phòng ban", dataIndex: "nhan_vien_phong_ban" },
              { title: "Chức vụ", dataIndex: "nhan_vien_chuc_vu" },
              { title: "Trưởng phòng", dataIndex: "ten_truong_phong" },
              { title: "Điểm", dataIndex: "tong_diem" },
              { title: "Hệ số", dataIndex: "he_so_kpi" },
              { title: "P3 thực nhận", dataIndex: "luong_p3_thuc_nhan", render: (v) => `${money(v)} VND` },
              { title: "Trạng thái", dataIndex: "trang_thai", render: (v) => <Tag color={statusColor[v]}>{v}</Tag> },
              { title: "Phản hồi BGD", dataIndex: "phan_hoi_giam_doc", ellipsis: true, render: (v) => v || "--" },
              { title: "Thao tác", fixed: "right", render: (_, r) => <Button icon={<EyeOutlined />} onClick={() => openDetail(r)}>Xem</Button> },
            ]}
          />
        </Card>
      </Space>

      <FormModalLayout
        open={Boolean(detail)}
        setOpen={(next) => !next && setDetail(null)}
        isDark={isDark}
        title="Chi tiết KPI P3"
        width={980}
        submitText="Đóng"
        onSubmit={() => setDetail(null)}
        extraFooter={
          detail?.trang_thai === "SUBMITTED" ? (
            <>
              <Button danger icon={<CloseCircleOutlined />} loading={saving} onClick={() => openReject()}>Gửi phản hồi trưởng phòng</Button>
              <Button type="primary" icon={<CheckCircleOutlined />} loading={saving} onClick={() => approve()}>Duyệt</Button>
            </>
          ) : null
        }
      >
        {detail && (
          <Space direction="vertical" size={14} style={{ width: "100%" }}>
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="Nhân viên">{detail.ten_nhan_vien}</Descriptions.Item>
              <Descriptions.Item label="Phòng ban">{detail.nhan_vien_phong_ban || "--"}</Descriptions.Item>
              <Descriptions.Item label="Chức vụ">{detail.nhan_vien_chuc_vu || "--"}</Descriptions.Item>
              <Descriptions.Item label="Trưởng phòng">{detail.ten_truong_phong || "--"}</Descriptions.Item>
              <Descriptions.Item label="Tháng">{detail.thang}/{detail.nam}</Descriptions.Item>
              <Descriptions.Item label="Trạng thái"><Tag color={statusColor[detail.trang_thai]}>{detail.trang_thai}</Tag></Descriptions.Item>
              <Descriptions.Item label="Điểm KPI">{detail.tong_diem || "--"}</Descriptions.Item>
              <Descriptions.Item label="Hệ số KPI">{detail.he_so_kpi || "--"}</Descriptions.Item>
              <Descriptions.Item label="Phản hồi BGD" span={2}>{detail.phan_hoi_giam_doc || "--"}</Descriptions.Item>
            </Descriptions>
            <Table
              rowKey="id"
              size="small"
              pagination={false}
              dataSource={detail.chi_tiet || []}
              columns={[
                { title: "KPI", dataIndex: "ten_kpi_snapshot" },
                { title: "Trọng số", dataIndex: "trong_so_snapshot" },
                { title: "Target", dataIndex: "diem_target" },
                { title: "Điểm đạt", dataIndex: "diem_dat" },
                { title: "Điểm quy đổi", dataIndex: "diem_quy_doi" },
              ]}
            />
          </Space>
        )}
      </FormModalLayout>

      <FormModalLayout
        open={Boolean(rejectTarget)}
        setOpen={(next) => !next && setRejectTarget(null)}
        isDark={isDark}
        title={rejectTarget?.batch ? "Gửi phản hồi bảng KPI P3 cho trưởng phòng" : "Gửi phản hồi KPI P3 cho trưởng phòng"}
        width={680}
        loading={saving}
        onSubmit={() => rejectForm.submit()}
        submitText="Gửi phản hồi"
      >
        <Form form={rejectForm} layout="vertical" onFinish={submitReject}>
          <Form.Item
            name="phan_hoi_giam_doc"
            label="Phản hồi của ban giám đốc"
            rules={[{ required: true, message: "Nhập phản hồi để trưởng phòng điều chỉnh lại bảng KPI" }]}
          >
            <Input.TextArea rows={5} maxLength={2000} showCount placeholder="Nội dung cần trưởng phòng xem và điều chỉnh lại bảng KPI..." />
          </Form.Item>
        </Form>
      </FormModalLayout>
    </div>
  );
}

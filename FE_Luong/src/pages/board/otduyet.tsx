import { CheckCircleOutlined, CloseCircleOutlined, ClockCircleOutlined, EyeOutlined, ReloadOutlined, SearchOutlined } from "@ant-design/icons";
import { Button, Card, Col, DatePicker, Descriptions, Drawer, Empty, Form, Input, Row, Select, Space, Statistic, Table, Tag, Typography, message } from "antd";
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import FormModalLayout from "../../components/common/bocucmodalbieumau";
import { useTheme } from "../../context/giaodiencontext";
import { AttendanceAPI } from "../../services/api.chamcong";

const { Title, Text } = Typography;

const statusColor: Record<string, string> = {
  PENDING: "gold",
  APPROVED: "green",
  REJECTED: "red",
};

const statusText: Record<string, string> = {
  PENDING: "Chờ duyệt",
  APPROVED: "Đã duyệt",
  REJECTED: "Từ chối",
};

const fmtDate = (value?: string) => (value ? dayjs(value).format("DD/MM/YYYY") : "--");
const fmtTime = (value?: string) => value || "--";
const monthLabel = (filters: { thang: number; nam: number }) => `tháng ${filters.thang}/${filters.nam}`;

export default function BoardOtApprovalPage() {
  const { isDark } = useTheme();
  const [form] = Form.useForm();
  const [items, setItems] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [resolveTarget, setResolveTarget] = useState<any>(null);
  const [filters, setFilters] = useState({ thang: new Date().getMonth() + 1, nam: new Date().getFullYear(), q: "", trang_thai: "ALL" });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#111827" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
    text: isDark ? "#f8fafc" : "#0f172a",
    sub: isDark ? "#94a3b8" : "#64748b",
  };

  const filteredItems = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    return items.filter((item) => {
      const matchStatus = filters.trang_thai === "ALL" || item.trang_thai === filters.trang_thai;
      const matchKeyword =
        !q ||
        [item.id_don_ot, item.cccd_nv, item.nhan_vien?.ho_ten, item.nhan_vien?.quyet_dinh_nhan_su?.[0]?.phong_ban?.ten_pb, item.ly_do, item.phan_hoi]
          .some((value) => String(value || "").toLowerCase().includes(q));
      return matchStatus && matchKeyword;
    });
  }, [items, filters.q, filters.trang_thai]);

  const stats = useMemo(
    () => ({
      total: items.length,
      pending: items.filter((item) => item.trang_thai === "PENDING").length,
      approved: items.filter((item) => item.trang_thai === "APPROVED").length,
      rejected: items.filter((item) => item.trang_thai === "REJECTED").length,
      hours: items.filter((item) => item.trang_thai === "APPROVED").reduce((sum, item) => sum + Number(item.so_gio_dang_ky || 0), 0),
    }),
    [items],
  );

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await AttendanceAPI.getBoardDonOt({ thang: filters.thang, nam: filters.nam });
      setItems(res.data?.data || []);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tải được danh sách OT cần Ban giám đốc duyệt");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, [filters.thang, filters.nam]);

  const openResolve = (record: any, result: "APPROVED" | "REJECTED") => {
    form.resetFields();
    form.setFieldsValue({ trang_thai: result, phan_hoi: result === "APPROVED" ? "Đồng ý duyệt OT." : undefined });
    setResolveTarget(record);
  };

  const submitResolve = async (values: any) => {
    if (!resolveTarget) return;
    setSaving(true);
    try {
      await AttendanceAPI.boardResolveOt(resolveTarget.id_don_ot, values);
      messageApi.success(values.trang_thai === "APPROVED" ? "Đã duyệt đơn OT" : "Đã từ chối đơn OT");
      setResolveTarget(null);
      setSelected(null);
      await fetchData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không xử lý được đơn OT");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      {contextHolder}
      <Space direction="vertical" size={16} style={{ width: "100%" }}>
        <Card style={{ borderRadius: 8, borderColor: colors.border, background: colors.card }}>
          <Row justify="space-between" align="middle" gutter={[16, 16]}>
            <Col>
              <Space size={14}>
                <div style={{ width: 48, height: 48, borderRadius: 8, display: "grid", placeItems: "center", background: "#2563eb", color: "#fff", fontSize: 22 }}>
                  <ClockCircleOutlined />
                </div>
                <Space direction="vertical" size={2}>
                  <Title level={3} style={{ margin: 0, color: colors.text }}>Duyệt OT trưởng phòng</Title>
                  <Text style={{ color: colors.sub }}>Ban giám đốc xem và xử lý các đơn tăng ca được route lên cấp GIAM_DOC.</Text>
                </Space>
              </Space>
            </Col>
            <Col>
              <Space wrap>
                <DatePicker
                  picker="month"
                  value={dayjs(`${filters.nam}-${String(filters.thang).padStart(2, "0")}-01`)}
                  format="MM/YYYY"
                  onChange={(value) => value && setFilters((prev) => ({ ...prev, thang: value.month() + 1, nam: value.year() }))}
                />
                <Button icon={<ReloadOutlined />} loading={loading} onClick={fetchData}>Tải lại</Button>
              </Space>
            </Col>
          </Row>
        </Card>

        <Row gutter={[16, 16]}>
          <Col xs={12} lg={6}><Card style={{ borderRadius: 8 }}><Statistic title="Tổng đơn" value={stats.total} /></Card></Col>
          <Col xs={12} lg={6}><Card style={{ borderRadius: 8 }}><Statistic title="Chờ duyệt" value={stats.pending} valueStyle={{ color: "#d97706" }} /></Card></Col>
          <Col xs={12} lg={6}><Card style={{ borderRadius: 8 }}><Statistic title="Đã duyệt" value={stats.approved} valueStyle={{ color: "#16a34a" }} /></Card></Col>
          <Col xs={12} lg={6}><Card style={{ borderRadius: 8 }}><Statistic title="Giờ OT đã duyệt" value={stats.hours} suffix="h" /></Card></Col>
        </Row>

        <Card style={{ borderRadius: 8, borderColor: colors.border, background: colors.card }}>
          <Row gutter={[12, 12]} justify="space-between" align="middle" style={{ marginBottom: 14 }}>
            <Col>
              <Space wrap>
                <Input
                  prefix={<SearchOutlined />}
                  placeholder="Tìm trưởng phòng, phòng ban, lý do"
                  value={filters.q}
                  onChange={(event) => setFilters((prev) => ({ ...prev, q: event.target.value }))}
                  style={{ width: 280 }}
                />
                <Select
                  value={filters.trang_thai}
                  onChange={(value) => setFilters((prev) => ({ ...prev, trang_thai: value }))}
                  style={{ width: 160 }}
                  options={[
                    { value: "ALL", label: "Tất cả trạng thái" },
                    { value: "PENDING", label: "Chờ duyệt" },
                    { value: "APPROVED", label: "Đã duyệt" },
                    { value: "REJECTED", label: "Từ chối" },
                  ]}
                />
              </Space>
            </Col>
            <Col>
              <Tag color={stats.pending ? "gold" : "default"}>{stats.pending} đơn đang chờ</Tag>
            </Col>
          </Row>

          <Table
            rowKey="id_don_ot"
            loading={loading}
            dataSource={filteredItems}
            scroll={{ x: 1120 }}
            pagination={{ pageSize: 10 }}
            locale={{ emptyText: <Empty description={`Không có đơn OT trưởng phòng ${monthLabel(filters)}`} /> }}
            columns={[
              {
                title: "Trưởng phòng",
                fixed: "left",
                width: 220,
                render: (_: any, record: any) => (
                  <Space direction="vertical" size={0}>
                    <Text strong>{record.nhan_vien?.ho_ten || record.cccd_nv}</Text>
                    <Text type="secondary">{record.cccd_nv}</Text>
                  </Space>
                ),
              },
              { title: "Ngày OT", dataIndex: "ngay", width: 120, render: fmtDate },
              { title: "Bắt đầu", dataIndex: "gio_bat_dau", align: "center", width: 90, render: fmtTime },
              { title: "Kết thúc", dataIndex: "gio_ket_thuc", align: "center", width: 90, render: fmtTime },
              { title: "Giờ đăng ký", dataIndex: "so_gio_dang_ky", align: "center", width: 110, render: (value) => `${value || 0}h` },
              { title: "Lý do", dataIndex: "ly_do", ellipsis: true },
              { title: "Trạng thái", dataIndex: "trang_thai", width: 120, render: (value) => <Tag color={statusColor[value]}>{statusText[value] || value}</Tag> },
              { title: "Phản hồi", dataIndex: "phan_hoi", ellipsis: true, render: (value) => value || "--" },
              {
                title: "Thao tác",
                fixed: "right",
                width: 220,
                render: (_: any, record: any) => (
                  <Space>
                    <Button size="small" icon={<EyeOutlined />} onClick={() => setSelected(record)}>Xem</Button>
                    <Button size="small" type="primary" icon={<CheckCircleOutlined />} disabled={record.trang_thai !== "PENDING"} onClick={() => openResolve(record, "APPROVED")} />
                    <Button size="small" danger icon={<CloseCircleOutlined />} disabled={record.trang_thai !== "PENDING"} onClick={() => openResolve(record, "REJECTED")} />
                  </Space>
                ),
              },
            ]}
          />
        </Card>
      </Space>

      <Drawer open={Boolean(selected)} width={720} zIndex={99900} title="Chi tiết đơn OT trưởng phòng" onClose={() => setSelected(null)}>
        {selected && (
          <Space direction="vertical" size={16} style={{ width: "100%" }}>
            <Descriptions bordered column={1} size="small">
              <Descriptions.Item label="Người đăng ký">{selected.nhan_vien?.ho_ten || selected.cccd_nv}</Descriptions.Item>
              <Descriptions.Item label="Ngày OT">{fmtDate(selected.ngay)}</Descriptions.Item>
              <Descriptions.Item label="Khung giờ">{fmtTime(selected.gio_bat_dau)} - {fmtTime(selected.gio_ket_thuc)}</Descriptions.Item>
              <Descriptions.Item label="Số giờ">{selected.so_gio_dang_ky || 0} giờ</Descriptions.Item>
              <Descriptions.Item label="Cấp duyệt">{selected.cap_duyet || "GIAM_DOC"}</Descriptions.Item>
              <Descriptions.Item label="Lý do">{selected.ly_do || "--"}</Descriptions.Item>
              <Descriptions.Item label="Trạng thái"><Tag color={statusColor[selected.trang_thai]}>{statusText[selected.trang_thai] || selected.trang_thai}</Tag></Descriptions.Item>
              <Descriptions.Item label="Phản hồi">{selected.phan_hoi || "--"}</Descriptions.Item>
            </Descriptions>
            <Space style={{ width: "100%", justifyContent: "flex-end" }}>
              <Button danger icon={<CloseCircleOutlined />} disabled={selected.trang_thai !== "PENDING"} onClick={() => openResolve(selected, "REJECTED")}>Từ chối</Button>
              <Button type="primary" icon={<CheckCircleOutlined />} disabled={selected.trang_thai !== "PENDING"} onClick={() => openResolve(selected, "APPROVED")}>Duyệt OT</Button>
            </Space>
          </Space>
        )}
      </Drawer>

      <FormModalLayout
        open={Boolean(resolveTarget)}
        setOpen={(next) => !next && setResolveTarget(null)}
        isDark={isDark}
        title="Xử lý đơn OT trưởng phòng"
        width={620}
        loading={saving}
        onSubmit={() => form.submit()}
        submitText="Lưu xử lý"
      >
        <Form form={form} layout="vertical" onFinish={submitResolve}>
          <Text strong>{resolveTarget?.nhan_vien?.ho_ten || resolveTarget?.cccd_nv}</Text>
          <Form.Item name="trang_thai" label="Kết quả" rules={[{ required: true, message: "Chọn kết quả xử lý" }]} style={{ marginTop: 16 }}>
            <Select options={[{ value: "APPROVED", label: "Duyệt OT" }, { value: "REJECTED", label: "Từ chối" }]} />
          </Form.Item>
          <Form.Item name="phan_hoi" label="Phản hồi của Ban giám đốc" rules={[{ required: true, message: "Nhập phản hồi để lưu lịch sử xử lý" }]}>
            <Input.TextArea rows={4} maxLength={1000} showCount placeholder="Nhập ý kiến duyệt hoặc lý do từ chối..." />
          </Form.Item>
        </Form>
      </FormModalLayout>
    </div>
  );
}

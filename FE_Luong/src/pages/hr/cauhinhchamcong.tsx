import { EditOutlined, PlusOutlined, ReloadOutlined } from "@ant-design/icons";
import { Button, Card, Col, Empty, Form, Input, InputNumber, Row, Select, Space, Table, Tag, Typography, notification } from "antd";
import { useEffect, useMemo, useState } from "react";
import FormModalLayout from "../../components/common/bocucmodalbieumau";
import { useTheme } from "../../context/giaodiencontext";
import { AttendanceAPI } from "../../services/api.chamcong";

const { Title, Text } = Typography;

const statusColor: Record<string, string> = {
  HOAT_DONG: "green",
  TAM_DUNG: "default",
};

const defaultShift = {
  ma_ca: "HC",
  ten_ca: "Hành chính",
  gio_bat_dau: "08:00",
  gio_ket_thuc: "17:00",
  gio_bat_dau_nghi_trua: "12:00",
  gio_ket_thuc_nghi_trua: "13:00",
  gio_bat_dau_nua_sang: "08:00",
  gio_ket_thuc_nua_sang: "12:00",
  gio_bat_dau_nua_chieu: "13:00",
  gio_ket_thuc_nua_chieu: "17:00",
  so_gio_nghi_trua: 1,
  so_gio_chuan: 8,
  nguong_tinh_mot_cong: 8,
  nguong_tinh_nua_cong: 4,
  so_phut_cho_phep_di_muon: 0,
  trang_thai: "HOAT_DONG",
};

export default function HRChamCongConfigPage() {
  const { isDark } = useTheme();
  const [form] = Form.useForm();
  const [items, setItems] = useState<any[]>([]);
  const [editing, setEditing] = useState<any>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notificationApi, contextHolder] = notification.useNotification();

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#111827" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
    text: isDark ? "#f8fafc" : "#0f172a",
    sub: isDark ? "#94a3b8" : "#64748b",
  };

  const activeShift = useMemo(() => items.find((item) => item.trang_thai === "HOAT_DONG"), [items]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await AttendanceAPI.getWorkShifts();
      setItems(res.data?.data || []);
    } catch (error: any) {
      notificationApi.error({ message: "Không tải được cấu hình chấm công", description: error.response?.data?.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, []);

  const openCreate = () => {
    setEditing(null);
    form.setFieldsValue(defaultShift);
    setOpen(true);
  };

  const openEdit = (record: any) => {
    setEditing(record);
    form.setFieldsValue(record);
    setOpen(true);
  };

  const submit = async (values: any) => {
    setSaving(true);
    try {
      const payload = {
        ...values,
        ma_ca: String(values.ma_ca || "").trim().toUpperCase(),
      };
      if (editing) {
        await AttendanceAPI.updateWorkShift(editing.ma_ca, payload);
        notificationApi.success({ message: "Đã cập nhật ca làm việc" });
      } else {
        await AttendanceAPI.createWorkShift(payload);
        notificationApi.success({ message: "Đã tạo ca làm việc" });
      }
      setOpen(false);
      await fetchData();
    } catch (error: any) {
      notificationApi.error({ message: "Không lưu được cấu hình chấm công", description: error.response?.data?.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      {contextHolder}
      <Space direction="vertical" size={16} style={{ width: "100%" }}>
        <Card style={{ borderRadius: 8, borderColor: colors.border, background: colors.card }}>
          <Row gutter={[16, 16]} align="middle" justify="space-between">
            <Col>
              <Title level={3} style={{ margin: 0, color: colors.text }}>Cấu hình chấm công</Title>
              <Text style={{ color: colors.sub }}>Thiết lập giờ hành chính, khung nửa ngày, ngưỡng tính công và phút cho phép đi muộn.</Text>
            </Col>
            <Col>
              <Space wrap>
                <Button icon={<ReloadOutlined />} onClick={fetchData}>Tải lại</Button>
                <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>Thêm ca</Button>
              </Space>
            </Col>
          </Row>
        </Card>

        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}>
            <Card style={{ borderRadius: 8 }}>
              <Text type="secondary">Ca đang áp dụng</Text>
              <Title level={4} style={{ margin: "4px 0 0" }}>{activeShift?.ten_ca || "--"}</Title>
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card style={{ borderRadius: 8 }}>
              <Text type="secondary">Ngưỡng 1 công</Text>
              <Title level={4} style={{ margin: "4px 0 0" }}>{activeShift?.nguong_tinh_mot_cong ?? "--"} giờ</Title>
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card style={{ borderRadius: 8 }}>
              <Text type="secondary">Ngưỡng nửa công</Text>
              <Title level={4} style={{ margin: "4px 0 0" }}>{activeShift?.nguong_tinh_nua_cong ?? "--"} giờ</Title>
            </Card>
          </Col>
        </Row>

        <Card title="Danh sách ca làm việc" style={{ borderRadius: 8, borderColor: colors.border, background: colors.card }}>
          <Table
            rowKey="ma_ca"
            loading={loading}
            dataSource={items}
            scroll={{ x: 1200 }}
            locale={{ emptyText: <Empty description="Chưa có cấu hình ca làm việc" /> }}
            columns={[
              { title: "Mã ca", dataIndex: "ma_ca", fixed: "left", width: 90 },
              { title: "Tên ca", dataIndex: "ten_ca", width: 180 },
              { title: "Giờ làm", width: 150, render: (_: any, r: any) => `${r.gio_bat_dau || "--"} - ${r.gio_ket_thuc || "--"}` },
              { title: "Nghỉ trưa", width: 160, render: (_: any, r: any) => `${r.gio_bat_dau_nghi_trua || "--"} - ${r.gio_ket_thuc_nghi_trua || "--"}` },
              { title: "Nửa sáng", width: 150, render: (_: any, r: any) => `${r.gio_bat_dau_nua_sang || "--"} - ${r.gio_ket_thuc_nua_sang || "--"}` },
              { title: "Nửa chiều", width: 150, render: (_: any, r: any) => `${r.gio_bat_dau_nua_chieu || "--"} - ${r.gio_ket_thuc_nua_chieu || "--"}` },
              { title: "Chuẩn", dataIndex: "so_gio_chuan", align: "center", width: 90, render: (v) => `${v || 0}h` },
              { title: "1 công", dataIndex: "nguong_tinh_mot_cong", align: "center", width: 90, render: (v) => `${v || 0}h` },
              { title: "0.5 công", dataIndex: "nguong_tinh_nua_cong", align: "center", width: 100, render: (v) => `${v || 0}h` },
              { title: "Đi muộn", dataIndex: "so_phut_cho_phep_di_muon", align: "center", width: 100, render: (v) => `${v || 0}'` },
              { title: "Trạng thái", dataIndex: "trang_thai", width: 120, render: (v) => <Tag color={statusColor[v]}>{v}</Tag> },
              { title: "Sửa", fixed: "right", width: 90, render: (_: any, r: any) => <Button icon={<EditOutlined />} onClick={() => openEdit(r)} /> },
            ]}
          />
        </Card>
      </Space>

      <FormModalLayout open={open} setOpen={setOpen} isDark={isDark} title={editing ? "Cập nhật ca làm việc" : "Thêm ca làm việc"} width={820} loading={saving} onSubmit={() => form.submit()} submitText="Lưu cấu hình">
        <Form form={form} layout="vertical" onFinish={submit}>
          <Row gutter={14}>
            <Col xs={24} md={8}>
              <Form.Item name="ma_ca" label="Mã ca" rules={[{ required: true, message: "Nhập mã ca" }]}>
                <Input disabled={Boolean(editing)} placeholder="HC" />
              </Form.Item>
            </Col>
            <Col xs={24} md={16}>
              <Form.Item name="ten_ca" label="Tên ca" rules={[{ required: true, message: "Nhập tên ca" }]}>
                <Input placeholder="Hành chính" />
              </Form.Item>
            </Col>
            <Col xs={12} md={6}><Form.Item name="gio_bat_dau" label="Bắt đầu" rules={[{ required: true }]}><Input placeholder="08:00" /></Form.Item></Col>
            <Col xs={12} md={6}><Form.Item name="gio_ket_thuc" label="Kết thúc" rules={[{ required: true }]}><Input placeholder="17:00" /></Form.Item></Col>
            <Col xs={12} md={6}><Form.Item name="gio_bat_dau_nghi_trua" label="Nghỉ trưa từ"><Input placeholder="12:00" /></Form.Item></Col>
            <Col xs={12} md={6}><Form.Item name="gio_ket_thuc_nghi_trua" label="Nghỉ trưa đến"><Input placeholder="13:00" /></Form.Item></Col>
            <Col xs={12} md={6}><Form.Item name="gio_bat_dau_nua_sang" label="Nửa sáng từ"><Input placeholder="08:00" /></Form.Item></Col>
            <Col xs={12} md={6}><Form.Item name="gio_ket_thuc_nua_sang" label="Nửa sáng đến"><Input placeholder="12:00" /></Form.Item></Col>
            <Col xs={12} md={6}><Form.Item name="gio_bat_dau_nua_chieu" label="Nửa chiều từ"><Input placeholder="13:00" /></Form.Item></Col>
            <Col xs={12} md={6}><Form.Item name="gio_ket_thuc_nua_chieu" label="Nửa chiều đến"><Input placeholder="17:00" /></Form.Item></Col>
            <Col xs={12} md={6}><Form.Item name="so_gio_nghi_trua" label="Giờ nghỉ trưa"><InputNumber min={0} step={0.5} style={{ width: "100%" }} /></Form.Item></Col>
            <Col xs={12} md={6}><Form.Item name="so_gio_chuan" label="Giờ chuẩn"><InputNumber min={1} step={0.5} style={{ width: "100%" }} /></Form.Item></Col>
            <Col xs={12} md={6}><Form.Item name="nguong_tinh_mot_cong" label="Ngưỡng 1 công"><InputNumber min={1} step={0.5} style={{ width: "100%" }} /></Form.Item></Col>
            <Col xs={12} md={6}><Form.Item name="nguong_tinh_nua_cong" label="Ngưỡng 0.5 công"><InputNumber min={0} step={0.5} style={{ width: "100%" }} /></Form.Item></Col>
            <Col xs={12} md={6}><Form.Item name="so_phut_cho_phep_di_muon" label="Phút cho phép muộn"><InputNumber min={0} style={{ width: "100%" }} /></Form.Item></Col>
            <Col xs={12} md={6}>
              <Form.Item name="trang_thai" label="Trạng thái">
                <Select options={[{ value: "HOAT_DONG", label: "Hoạt động" }, { value: "TAM_DUNG", label: "Tạm dừng" }]} />
              </Form.Item>
            </Col>
            <Col span={24}><Form.Item name="ghi_chu" label="Ghi chú"><Input.TextArea rows={3} /></Form.Item></Col>
          </Row>
        </Form>
      </FormModalLayout>
    </div>
  );
}

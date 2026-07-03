import {
  Button,
  Card,
  Col,
  Form,
  Input,
  InputNumber,
  Popconfirm,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import { DeleteOutlined, PlusOutlined, SyncOutlined } from "@ant-design/icons";
import { useEffect, useMemo, useState } from "react";
import { useTheme } from "../../context/giaodiencontext";
import FormModalLayout from "../../components/common/bocucmodalbieumau";
import { DanhGiaAPI } from "../../services/api.danhgia";

const { Title, Text } = Typography;

const CauHinhHeSoDanhGia = () => {
  const { isDark } = useTheme();
  const [form] = Form.useForm();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState(false);

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
    text: isDark ? "#f8fafc" : "#111827",
    sub: isDark ? "#94a3b8" : "#64748b",
  };

  const activeConfig = useMemo(
    () => items.find((item) => item.trang_thai === "AP_DUNG"),
    [items]
  );

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await DanhGiaAPI.getCauHinhHeSo();
      setItems(res.data.data || []);
    } catch {
      message.error("Không tải được cấu hình hệ số");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreate = () => {
    form.resetFields();
    form.setFieldsValue({ trang_thai: "AP_DUNG" });
    setOpen(true);
  };

  const submit = async (values: any) => {
    setSaving(true);
    try {
      await DanhGiaAPI.createCauHinhHeSo(values);
      message.success("Thêm cấu hình hệ số thành công");
      setOpen(false);
      fetchData();
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Thêm cấu hình hệ số thất bại");
    } finally {
      setSaving(false);
    }
  };

  const softDelete = async (record: any) => {
    try {
      await DanhGiaAPI.deleteCauHinhHeSo(record.id);
      message.success("Đã ngưng áp dụng cấu hình hệ số");
      fetchData();
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Không xóa mềm được cấu hình hệ số");
    }
  };

  const recalculateAll = async () => {
    setLoading(true);
    try {
      await DanhGiaAPI.recalculateAllDanhGiaChucVu();
      message.success("Đã tính lại các đánh giá vị trí đang áp dụng");
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Không tính lại được dữ liệu");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <Card style={{ borderRadius: 22, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Row gutter={[16, 16]} justify="space-between" align="middle">
            <Col>
              <Title level={3} style={{ margin: 0, color: colors.text }}>
                Cấu hình hệ số đánh giá
              </Title>
              <Text style={{ color: colors.sub }}>
                Chỉ thêm cấu hình mới. Khi thêm cấu hình áp dụng, BE tự ngưng cấu hình cũ.
              </Text>
            </Col>
            <Col>
              <Space wrap>
                <Button icon={<SyncOutlined />} onClick={recalculateAll} style={{ borderRadius: 10 }}>
                  Tính lại đánh giá
                </Button>
                <Button type="primary" icon={<PlusOutlined />} onClick={openCreate} style={{ borderRadius: 10 }}>
                  Thêm cấu hình
                </Button>
              </Space>
            </Col>
          </Row>
        </Card>

        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}>
            <Card style={{ borderRadius: 20, background: colors.card }}>
              <Statistic title="Số cấu hình" value={items.length} />
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card style={{ borderRadius: 20, background: colors.card }}>
              <Statistic title="Đang áp dụng" value={activeConfig?.id || "--"} />
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card style={{ borderRadius: 20, background: colors.card }}>
              <Statistic title="Điểm tối đa" value={activeConfig?.diem_toi_da || 0} />
            </Card>
          </Col>
        </Row>

        <Card style={{ borderRadius: 22, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Table
            rowKey="id"
            loading={loading}
            dataSource={items}
            columns={[
              { title: "Mã cấu hình", dataIndex: "id", key: "id" },
              { title: "Điểm tối đa", dataIndex: "diem_toi_da", key: "diem_toi_da" },
              { title: "Hệ số min", dataIndex: "he_so_min", key: "he_so_min" },
              { title: "Hệ số max", dataIndex: "he_so_max", key: "he_so_max" },
              {
                title: "Trạng thái",
                dataIndex: "trang_thai",
                key: "trang_thai",
                render: (value: string) => (
                  <Tag color={value === "AP_DUNG" ? "green" : "default"}>
                    {value === "AP_DUNG" ? "Áp dụng" : "Ngưng áp dụng"}
                  </Tag>
                ),
              },
              {
                title: "Xóa mềm",
                key: "action",
                render: (_: any, record: any) => (
                  <Popconfirm
                    title="Ngưng áp dụng cấu hình này?"
                    onConfirm={() => softDelete(record)}
                    disabled={record.trang_thai !== "AP_DUNG"}
                  >
                    <Button
                      danger
                      icon={<DeleteOutlined />}
                      disabled={record.trang_thai !== "AP_DUNG"}
                      style={{ borderRadius: 10 }}
                    >
                      Ngưng áp dụng
                    </Button>
                  </Popconfirm>
                ),
              },
            ]}
          />
        </Card>
      </Space>

      <FormModalLayout
        open={open}
        setOpen={setOpen}
        isDark={isDark}
        title="Thêm cấu hình hệ số"
        subtitle="Cấu hình đã tạo không sửa trực tiếp; tạo bản mới để thay đổi chính sách."
        width={680}
        loading={saving}
        onSubmit={() => form.submit()}
        submitText="Thêm mới"
      >
        <Form form={form} layout="vertical" onFinish={submit}>
          <Form.Item name="id" label="Mã cấu hình" rules={[{ required: true, message: "Nhập mã cấu hình" }]}>
            <Input placeholder="VD: HS_2026" />
          </Form.Item>
          <Form.Item name="he_so_min" label="Hệ số min" rules={[{ required: true, message: "Nhập hệ số min" }]}>
            <InputNumber min={0.1} step={0.1} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="he_so_max" label="Hệ số max" rules={[{ required: true, message: "Nhập hệ số max" }]}>
            <InputNumber min={0.1} step={0.1} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="trang_thai" label="Trạng thái">
            <Select
              options={[
                { value: "AP_DUNG", label: "Áp dụng" },
                { value: "NGUNG_AP_DUNG", label: "Ngưng áp dụng" },
              ]}
            />
          </Form.Item>
        </Form>
      </FormModalLayout>
    </div>
  );
};

export default CauHinhHeSoDanhGia;

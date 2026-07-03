import {
  Button,
  Card,
  Col,
  Form,
  Input,
  InputNumber,
  Modal,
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
import { DeleteOutlined, EyeOutlined, PlusOutlined } from "@ant-design/icons";
import { useEffect, useMemo, useState } from "react";
import { useTheme } from "../../context/giaodiencontext";
import FormModalLayout from "../../components/common/bocucmodalbieumau";
import { DanhGiaAPI } from "../../services/api.danhgia";

const { Title, Text } = Typography;

const CauHinhLuongDanhGia = () => {
  const { isDark } = useTheme();
  const [form] = Form.useForm();
  const [items, setItems] = useState<any[]>([]);
  const [preview, setPreview] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
    text: isDark ? "#f8fafc" : "#111827",
    sub: isDark ? "#94a3b8" : "#64748b",
    soft: isDark ? "#111827" : "#f8fafc",
  };

  const activeConfig = useMemo(
    () => items.find((item) => item.trang_thai === "AP_DUNG"),
    [items]
  );

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await DanhGiaAPI.getCauHinhLuong();
      setItems(res.data.data || []);
    } catch {
      message.error("Không tải được cấu hình lương");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreate = () => {
    form.resetFields();
    form.setFieldsValue({
      trang_thai: "AP_DUNG",
    });
    setOpen(true);
  };

  const submit = async (values: any) => {
    setSaving(true);
    try {
      await DanhGiaAPI.createCauHinhLuong(values);
      message.success("Thêm cấu hình lương thành công");
      setOpen(false);
      fetchData();
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Thêm cấu hình lương thất bại");
    } finally {
      setSaving(false);
    }
  };

  const softDelete = async (record: any) => {
    try {
      await DanhGiaAPI.deleteCauHinhLuong(record.id);
      message.success("Đã ngưng áp dụng cấu hình lương");
      fetchData();
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Không xóa mềm được cấu hình lương");
    }
  };

  const openPreview = async (record: any) => {
    try {
      const res = await DanhGiaAPI.getBangBacLuongPreview(record.id);
      setPreview(res.data.data);
      setPreviewOpen(true);
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Không xem được bậc lương");
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <Card style={{ borderRadius: 22, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Row gutter={[16, 16]} justify="space-between" align="middle">
            <Col>
              <Title level={3} style={{ margin: 0, color: colors.text }}>
                Bậc lương P1
              </Title>
              <Text style={{ color: colors.sub }}>
                Quản lý biên độ và số bậc lương P1.
              </Text>
            </Col>
            <Col>
              <Space wrap>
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
              <Statistic
                title="Số bậc hiện tại"
                value={activeConfig?.so_bac || "--"}
              />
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
              {
                title: "Biên độ",
                dataIndex: "bien_do",
                key: "bien_do",
                render: (value: number) => `${value}%`,
              },
              { title: "Số bậc", dataIndex: "so_bac", key: "so_bac" },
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
                title: "Thao tác",
                key: "action",
                render: (_: any, record: any) => (
                  <Space>
                    <Button icon={<EyeOutlined />} onClick={() => openPreview(record)} style={{ borderRadius: 10 }}>
                      Xem bậc
                    </Button>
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
                  </Space>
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
        title="Thêm cấu hình bậc lương"
        subtitle="Cấu hình đã tạo không sửa trực tiếp; tạo bản mới để thay đổi biên độ hoặc số bậc."
        width={720}
        loading={saving}
        onSubmit={() => form.submit()}
        submitText="Thêm mới"
      >
        <Form form={form} layout="vertical" onFinish={submit}>
          <Form.Item name="id" label="Mã cấu hình" rules={[{ required: true, message: "Nhập mã cấu hình" }]}>
            <Input placeholder="VD: LUONG_2026" />
          </Form.Item>
          <Form.Item name="bien_do" label="Biên độ (%)" rules={[{ required: true, message: "Nhập biên độ" }]}>
            <InputNumber min={0} max={100} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="so_bac" label="Số bậc" rules={[{ required: true, message: "Nhập số bậc" }]}>
            <InputNumber min={3} step={2} style={{ width: "100%" }} />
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

      <Modal
        title="Preview bậc lương"
        open={previewOpen}
        onCancel={() => setPreviewOpen(false)}
        footer={null}
        centered
        width={620}
        zIndex={9998}
        styles={{
          mask: {
            backdropFilter: "blur(10px)",
            background: isDark ? "rgba(2,6,23,0.7)" : "rgba(15,23,42,0.35)",
          },
        }}
      >
        <Space direction="vertical" size={14} style={{ width: "100%" }}>
          {preview?.cau_hinh_luong && (
            <div style={{ padding: 14, borderRadius: 14, background: colors.soft }}>
              <Text strong>{preview.cau_hinh_luong.id}</Text>
              <br />
              <Text type="secondary">
                Bậc giữa: {preview.bac_giua} - Bước nhảy: {preview.buoc_nhay}%
              </Text>
            </div>
          )}
          <Table
            rowKey="bac"
            pagination={false}
            dataSource={preview?.bang_bac || []}
            columns={[
              { title: "Bậc", dataIndex: "bac", key: "bac" },
              {
                title: "Tỷ lệ",
                dataIndex: "ty_le",
                key: "ty_le",
                render: (value: number) => `${value}%`,
              },
            ]}
          />
        </Space>
      </Modal>
    </div>
  );
};

export default CauHinhLuongDanhGia;

import {
  Button,
  Card,
  Col,
  Form,
  Input,
  InputNumber,
  Popconfirm,
  Progress,
  Row,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import { useEffect, useMemo, useState } from "react";
import { useTheme } from "../../context/giaodiencontext";
import FormModalLayout from "../../components/common/bocucmodalbieumau";
import { DanhGiaAPI } from "../../services/api.danhgia";

const { Title, Text } = Typography;

const CauHinhNhomDanhGia = () => {
  const { isDark } = useTheme();
  const [form] = Form.useForm();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
    text: isDark ? "#f8fafc" : "#111827",
    sub: isDark ? "#94a3b8" : "#64748b",
    soft: isDark ? "#111827" : "#f8fafc",
  };

  const totalWeight = useMemo(
    () => items.reduce((sum, item) => sum + Number(item.trong_so || 0), 0),
    [items]
  );

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await DanhGiaAPI.getNhom();
      setItems(res.data.data || []);
    } catch {
      message.error("Không tải được nhóm đánh giá");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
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
      if (editing) {
        await DanhGiaAPI.updateNhom(editing.id, values);
        message.success("Cập nhật nhóm đánh giá thành công");
      } else {
        await DanhGiaAPI.createNhom(values);
        message.success("Thêm nhóm đánh giá thành công");
      }
      setOpen(false);
      fetchData();
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Lưu nhóm đánh giá thất bại");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    try {
      await DanhGiaAPI.deleteNhom(id);
      message.success("Xóa nhóm đánh giá thành công");
      fetchData();
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Không thể xóa nhóm đánh giá");
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <Card style={{ borderRadius: 22, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Row gutter={[16, 16]} justify="space-between" align="middle">
            <Col>
              <Title level={3} style={{ margin: 0, color: colors.text }}>
                Cấu hình nhóm đánh giá
              </Title>
              <Text style={{ color: colors.sub }}>
                Thiết lập nhóm tiêu chí và trọng số dùng trong form đánh giá vị trí.
              </Text>
            </Col>
            <Col>
              <Button type="primary" icon={<PlusOutlined />} onClick={openCreate} style={{ borderRadius: 10 }}>
                Thêm nhóm
              </Button>
            </Col>
          </Row>
        </Card>

        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}>
            <Card style={{ borderRadius: 20, background: colors.card }}>
              <Statistic title="Số nhóm" value={items.length} />
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card style={{ borderRadius: 20, background: colors.card }}>
              <Statistic title="Tổng trọng số" value={totalWeight} suffix="%" />
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card style={{ borderRadius: 20, background: colors.card }}>
              <Text style={{ color: colors.sub }}>Cân bằng trọng số</Text>
              <Progress percent={Math.min(totalWeight, 100)} status={totalWeight === 100 ? "success" : "active"} />
            </Card>
          </Col>
        </Row>

        <Card style={{ borderRadius: 22, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Table
            rowKey="id"
            loading={loading}
            dataSource={items}
            columns={[
              { title: "Mã nhóm", dataIndex: "id", key: "id" },
              { title: "Tên nhóm", dataIndex: "ten_nhom", key: "ten_nhom" },
              {
                title: "Trọng số",
                dataIndex: "trong_so",
                key: "trong_so",
                render: (value: number) => <Tag color="purple">{value}%</Tag>,
              },
              {
                title: "Số tiêu chí/cấp độ",
                dataIndex: "so_luong_tieu_chi_cap_do",
                key: "so_luong_tieu_chi_cap_do",
              },
              {
                title: "Thao tác",
                key: "action",
                render: (_: any, record: any) => (
                  <Space>
                    <Button icon={<EditOutlined />} onClick={() => openEdit(record)} style={{ borderRadius: 10 }}>
                      Sửa
                    </Button>
                    <Popconfirm title="Xóa nhóm đánh giá này?" onConfirm={() => remove(record.id)}>
                      <Button danger icon={<DeleteOutlined />} style={{ borderRadius: 10 }}>
                        Xóa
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
        title={editing ? "Cập nhật nhóm đánh giá" : "Thêm nhóm đánh giá"}
        subtitle="Mỗi nhóm có trọng số riêng. Tổng trọng số nên bằng 100% để kết quả đánh giá dễ kiểm soát."
        width={680}
        loading={saving}
        onSubmit={() => form.submit()}
        submitText={editing ? "Cập nhật" : "Thêm mới"}
      >
        <Form form={form} layout="vertical" onFinish={submit}>
          <Form.Item name="id" label="Mã nhóm" rules={[{ required: !editing, message: "Nhập mã nhóm" }]}>
            <Input disabled={!!editing} placeholder="VD: NHOM_KINH_NGHIEM" />
          </Form.Item>
          <Form.Item name="ten_nhom" label="Tên nhóm" rules={[{ required: true, message: "Nhập tên nhóm" }]}>
            <Input />
          </Form.Item>
          <Form.Item name="trong_so" label="Trọng số (%)" rules={[{ required: true, message: "Nhập trọng số" }]}>
            <InputNumber min={0} max={100} style={{ width: "100%" }} />
          </Form.Item>
        </Form>
      </FormModalLayout>
    </div>
  );
};

export default CauHinhNhomDanhGia;

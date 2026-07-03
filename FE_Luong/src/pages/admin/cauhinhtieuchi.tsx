import {
  Badge,
  Button,
  Card,
  Col,
  Descriptions,
  Empty,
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
import {
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  PlusOutlined,
  UnorderedListOutlined,
} from "@ant-design/icons";
import { useEffect, useMemo, useState } from "react";
import { useTheme } from "../../context/giaodiencontext";
import FormModalLayout from "../../components/common/bocucmodalbieumau";
import { DanhGiaAPI } from "../../services/api.danhgia";

const { Title, Text } = Typography;

const CauHinhTieuChiDanhGia = () => {
  const { isDark } = useTheme();
  const [form] = Form.useForm();
  const [groups, setGroups] = useState<any[]>([]);
  const [criteria, setCriteria] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<any>(null);
  const [editing, setEditing] = useState<any>(null);

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
    text: isDark ? "#f8fafc" : "#111827",
    sub: isDark ? "#94a3b8" : "#64748b",
    soft: isDark ? "#111827" : "#f8fafc",
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [groupRes, criteriaRes] = await Promise.all([
        DanhGiaAPI.getNhom(),
        DanhGiaAPI.getTieuChi(),
      ]);
      setGroups(groupRes.data.data || []);
      setCriteria(criteriaRes.data.data || []);
    } catch {
      message.error("Không tải được cấu hình tiêu chí đánh giá");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const criteriaByGroup = useMemo(() => {
    const map = new Map<string, any[]>();
    for (const item of criteria) {
      const key = item.id_nhom || "KHAC";
      map.set(key, [...(map.get(key) || []), item]);
    }
    return map;
  }, [criteria]);

  const groupStats = useMemo(
    () =>
      groups.map((group) => {
        const rows = criteriaByGroup.get(group.id) || [];
        const codeCount = new Set(rows.map((item) => item.ma_tieu_chi)).size;
        return { ...group, rows, codeCount };
      }),
    [groups, criteriaByGroup]
  );

  const openDetail = (group: any) => {
    setSelectedGroup(group);
    setDetailOpen(true);
  };

  const openCreate = (group?: any) => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({ id_nhom: group?.id || selectedGroup?.id });
    setFormOpen(true);
  };

  const openEdit = (record: any) => {
    setEditing(record);
    form.setFieldsValue(record);
    setFormOpen(true);
  };

  const submit = async (values: any) => {
    setSaving(true);
    try {
      if (editing) {
        await DanhGiaAPI.updateTieuChi(editing.id, values);
        message.success("Cập nhật tiêu chí thành công");
      } else {
        await DanhGiaAPI.createTieuChi(values);
        message.success("Thêm tiêu chí thành công");
      }
      setFormOpen(false);
      await fetchData();
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Lưu tiêu chí thất bại");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    try {
      await DanhGiaAPI.deleteTieuChi(id);
      message.success("Xóa tiêu chí thành công");
      fetchData();
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Không thể xóa tiêu chí");
    }
  };

  const selectedRows = selectedGroup
    ? criteriaByGroup.get(selectedGroup.id) || []
    : [];

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <Card
          style={{
            borderRadius: 22,
            border: `1px solid ${colors.border}`,
            background: colors.card,
          }}
        >
          <Row gutter={[16, 16]} justify="space-between" align="middle">
            <Col>
              <Title level={3} style={{ margin: 0, color: colors.text }}>
                Cấu hình tiêu chí đánh giá
              </Title>
              <Text style={{ color: colors.sub }}>
                Bên ngoài hiển thị nhóm đánh giá. Bấm chi tiết để quản lý các tiêu chí và cấp độ trong nhóm.
              </Text>
            </Col>
            <Col>
              <Space>
                <Statistic title="Nhóm" value={groups.length} />
                <Statistic title="Cấp độ tiêu chí" value={criteria.length} />
              </Space>
            </Col>
          </Row>
        </Card>

        {groupStats.length === 0 && !loading ? (
          <Card style={{ borderRadius: 22 }}>
            <Empty description="Chưa có nhóm đánh giá" />
          </Card>
        ) : (
          <Row gutter={[18, 18]}>
            {groupStats.map((group) => (
              <Col xs={24} md={12} xl={8} key={group.id}>
                <Card
                  loading={loading}
                  hoverable
                  style={{
                    height: "100%",
                    borderRadius: 22,
                    border: `1px solid ${colors.border}`,
                    background: colors.card,
                    overflow: "hidden",
                  }}
                  bodyStyle={{ padding: 20 }}
                >
                  <Space direction="vertical" size={16} style={{ width: "100%" }}>
                    <Space align="start" style={{ justifyContent: "space-between", width: "100%" }}>
                      <Space align="start">
                        <div
                          style={{
                            width: 46,
                            height: 46,
                            borderRadius: 16,
                            display: "grid",
                            placeItems: "center",
                            background: isDark ? "#1d4ed822" : "#dbeafe",
                            color: "#2563eb",
                          }}
                        >
                          <UnorderedListOutlined />
                        </div>
                        <div>
                          <Title level={4} style={{ margin: 0, color: colors.text }}>
                            {group.ten_nhom}
                          </Title>
                          <Text style={{ color: colors.sub }}>{group.id}</Text>
                        </div>
                      </Space>
                      <Tag color="purple">{group.trong_so}%</Tag>
                    </Space>

                    <Row gutter={12}>
                      <Col span={12}>
                        <div style={{ padding: 12, borderRadius: 14, background: colors.soft }}>
                          <Text style={{ color: colors.sub }}>Tiêu chí</Text>
                          <div style={{ color: colors.text, fontSize: 22, fontWeight: 800 }}>
                            {group.codeCount}
                          </div>
                        </div>
                      </Col>
                      <Col span={12}>
                        <div style={{ padding: 12, borderRadius: 14, background: colors.soft }}>
                          <Text style={{ color: colors.sub }}>Cấp độ</Text>
                          <div style={{ color: colors.text, fontSize: 22, fontWeight: 800 }}>
                            {group.rows.length}
                          </div>
                        </div>
                      </Col>
                    </Row>

                    <Button
                      block
                      icon={<EyeOutlined />}
                      onClick={() => openDetail(group)}
                      style={{ borderRadius: 12, height: 40 }}
                    >
                      Xem chi tiết
                    </Button>
                  </Space>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </Space>

      <Modal
        open={detailOpen}
        onCancel={() => setDetailOpen(false)}
        footer={null}
        title="Chi tiết nhóm đánh giá"
        width={1100}
        centered
        zIndex={9998}
        styles={{
          mask: {
            backdropFilter: "blur(10px)",
            background: isDark ? "rgba(2,6,23,0.7)" : "rgba(15,23,42,0.35)",
          },
        }}
      >
        {selectedGroup && (
          <Space direction="vertical" size={16} style={{ width: "100%" }}>
            <Descriptions bordered size="small" column={3}>
              <Descriptions.Item label="Mã nhóm">{selectedGroup.id}</Descriptions.Item>
              <Descriptions.Item label="Tên nhóm">{selectedGroup.ten_nhom}</Descriptions.Item>
              <Descriptions.Item label="Trọng số">
                <Badge color="purple" text={`${selectedGroup.trong_so}%`} />
              </Descriptions.Item>
            </Descriptions>

            <Space style={{ width: "100%", justifyContent: "space-between" }} wrap>
              <Text style={{ color: colors.sub }}>
                Quản lý từng cấp độ của tiêu chí trong nhóm này.
              </Text>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => openCreate(selectedGroup)}
                style={{ borderRadius: 10 }}
              >
                Thêm tiêu chí
              </Button>
            </Space>

            <Table
              rowKey="id"
              dataSource={selectedRows}
              pagination={{ pageSize: 6 }}
              columns={[
                { title: "Mã cấp độ", dataIndex: "id", key: "id" },
                { title: "Mã tiêu chí", dataIndex: "ma_tieu_chi", key: "ma_tieu_chi" },
                { title: "Nội dung", dataIndex: "noi_dung", key: "noi_dung" },
                {
                  title: "Cấp độ",
                  dataIndex: "cap_do",
                  key: "cap_do",
                  render: (value: number) => <Tag color="blue">Cấp {value}</Tag>,
                },
                { title: "Điểm", dataIndex: "diem", key: "diem" },
                {
                  title: "Thao tác",
                  key: "action",
                  width: 120,
                  render: (_: any, record: any) => (
                    <Space>
                      <Button icon={<EditOutlined />} onClick={() => openEdit(record)} />
                      <Popconfirm title="Xóa tiêu chí này?" onConfirm={() => remove(record.id)}>
                        <Button danger icon={<DeleteOutlined />} />
                      </Popconfirm>
                    </Space>
                  ),
                },
              ]}
            />
          </Space>
        )}
      </Modal>

      <FormModalLayout
        open={formOpen}
        setOpen={setFormOpen}
        isDark={isDark}
        title={editing ? "Cập nhật tiêu chí" : "Thêm tiêu chí"}
        subtitle="Khai báo mã tiêu chí, cấp độ và điểm dùng trong form đánh giá vị trí."
        width={760}
        loading={saving}
        onSubmit={() => form.submit()}
        submitText={editing ? "Cập nhật" : "Thêm mới"}
      >
        <Form form={form} layout="vertical" onFinish={submit}>
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item name="id" label="Mã cấp độ" rules={[{ required: !editing, message: "Nhập mã cấp độ" }]}>
                <Input disabled={!!editing} placeholder="VD: KN01_1" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="ma_tieu_chi" label="Mã tiêu chí" rules={[{ required: true, message: "Nhập mã tiêu chí" }]}>
                <Input placeholder="VD: KN01" />
              </Form.Item>
            </Col>
            <Col xs={24}>
              <Form.Item name="id_nhom" label="Nhóm đánh giá" rules={[{ required: true, message: "Chọn nhóm" }]}>
                <Select options={groups.map((item) => ({ value: item.id, label: item.ten_nhom }))} />
              </Form.Item>
            </Col>
            <Col xs={24}>
              <Form.Item name="noi_dung" label="Nội dung cấp độ" rules={[{ required: true, message: "Nhập nội dung" }]}>
                <Input.TextArea rows={4} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="cap_do" label="Cấp độ" rules={[{ required: true, message: "Nhập cấp độ" }]}>
                <InputNumber min={1} max={5} style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="diem" label="Điểm" rules={[{ required: true, message: "Nhập điểm" }]}>
                <InputNumber min={1} style={{ width: "100%" }} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </FormModalLayout>
    </div>
  );
};

export default CauHinhTieuChiDanhGia;

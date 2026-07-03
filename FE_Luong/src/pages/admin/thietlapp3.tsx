import {
  Button,
  Card,
  Col,
  Empty,
  Form,
  Input,
  InputNumber,
  Popconfirm,
  Row,
  Space,
  Statistic,
  Table,
  Tabs,
  Tag,
  Typography,
  message,
} from "antd";
import { DeleteOutlined, EditOutlined, PlusOutlined, ReloadOutlined, SettingOutlined } from "@ant-design/icons";
import { useEffect, useMemo, useState } from "react";
import FormModalLayout from "../../components/common/bocucmodalbieumau";
import { useTheme } from "../../context/giaodiencontext";
import { P2API } from "../../services/api.p2";
import { P3API } from "../../services/api.p3";

const { Title, Text } = Typography;
const money = (v?: number) => new Intl.NumberFormat("vi-VN").format(Number(v || 0));

export default function AdminP3ConfigPage() {
  const { isDark } = useTheme();
  const [heSoForm] = Form.useForm();
  const [luongForm] = Form.useForm();
  const [groupForm] = Form.useForm();
  const [heSo, setHeSo] = useState<any[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [editingHeSo, setEditingHeSo] = useState<any>(null);
  const [editingGroup, setEditingGroup] = useState<any>(null);
  const [heSoOpen, setHeSoOpen] = useState(false);
  const [luongOpen, setLuongOpen] = useState(false);
  const [groupOpen, setGroupOpen] = useState(false);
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

  const stats = useMemo(
    () => ({
      heSo: heSo.length,
      groups: groups.length,
      configured: groups.filter((item) => Number(item.luong_p3_toi_da || 0) > 0).length,
    }),
    [heSo, groups],
  );

  const fetchData = async () => {
    setLoading(true);
    try {
      const [heSoRes, groupRes] = await Promise.all([
        P3API.listHeSo(),
        P2API.listJobGroups(),
      ]);
      setHeSo(heSoRes.data?.data || []);
      setGroups(groupRes.data?.data || []);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tải được cấu hình P3");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, []);

  const openHeSo = (record?: any) => {
    setEditingHeSo(record || null);
    heSoForm.resetFields();
    heSoForm.setFieldsValue(record || { trang_thai: "AP_DUNG" });
    setHeSoOpen(true);
  };

  const submitHeSo = async (values: any) => {
    setSaving(true);
    try {
      if (editingHeSo) await P3API.updateHeSo(editingHeSo.id, values);
      else await P3API.createHeSo(values);
      messageApi.success("Đã lưu hệ số KPI P3");
      setHeSoOpen(false);
      await fetchData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không lưu được hệ số");
    } finally {
      setSaving(false);
    }
  };

  const openLuong = (record: any) => {
    setEditingGroup(record);
    luongForm.setFieldsValue({ luong_p3_toi_da: Number(record.luong_p3_toi_da || 0) });
    setLuongOpen(true);
  };

  const openGroup = () => {
    groupForm.resetFields();
    setGroupOpen(true);
  };

  const submitLuong = async (values: any) => {
    if (!editingGroup) return;
    setSaving(true);
    try {
      await P3API.updateNhomChucDanhP3(editingGroup.id_nhom_chuc_danh, values);
      messageApi.success("Đã cập nhật lương P3 nhóm chức danh");
      setLuongOpen(false);
      await fetchData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không lưu được lương P3");
    } finally {
      setSaving(false);
    }
  };

  const submitGroup = async (values: any) => {
    setSaving(true);
    try {
      await P2API.createJobGroup({
        id_nhom_chuc_danh: values.id_nhom_chuc_danh,
        ten_nhom: values.ten_nhom,
        mo_ta: values.mo_ta,
      });
      await P3API.updateNhomChucDanhP3(values.id_nhom_chuc_danh, {
        luong_p3_toi_da: values.luong_p3_toi_da,
      });
      messageApi.success("Đã tạo nhóm chức danh và cấu hình lương P3");
      setGroupOpen(false);
      await fetchData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tạo được nhóm chức danh P3");
    } finally {
      setSaving(false);
    }
  };

  const removeHeSo = async (id: string) => {
    try {
      await P3API.deleteHeSo(id);
      messageApi.success("Đã xóa hệ số");
      await fetchData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không thể xóa hệ số đang dùng");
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
                <div style={{ width: 54, height: 54, borderRadius: 14, display: "grid", placeItems: "center", background: "#0f766e", color: "#fff", fontSize: 22 }}>
                  <SettingOutlined />
                </div>
                <Space direction="vertical" size={2}>
                  <Title level={3} style={{ margin: 0, color: colors.text }}>Cấu hình P3</Title>
                  <Text style={{ color: colors.sub }}>Thiết lập bảng hệ số và lương P3 tối đa. KPI đầu tháng do trưởng phòng nhập trực tiếp cho từng nhân viên.</Text>
                </Space>
              </Space>
            </Col>
            <Col><Button icon={<ReloadOutlined />} onClick={fetchData}>Tải lại</Button></Col>
          </Row>
        </Card>

        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="Mức hệ số" value={stats.heSo} /></Card></Col>
          <Col xs={24} md={8}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="Nhóm chức danh" value={stats.groups} /></Card></Col>
          <Col xs={24} md={8}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="Đã có P3" value={stats.configured} /></Card></Col>
        </Row>

        <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Tabs
            items={[
              {
                key: "factor",
                label: "Bảng hệ số",
                children: (
                  <Space direction="vertical" size={14} style={{ width: "100%" }}>
                    <Button type="primary" icon={<PlusOutlined />} onClick={() => openHeSo()}>Thêm hệ số</Button>
                    <Table
                      rowKey="id"
                      loading={loading}
                      dataSource={heSo}
                      locale={{ emptyText: <Empty description="Chưa có hệ số KPI P3" /> }}
                      columns={[
                        { title: "Mã", dataIndex: "id" },
                        { title: "Từ điểm", dataIndex: "diem_tu" },
                        { title: "Đến điểm", dataIndex: "diem_den" },
                        { title: "Hệ số", dataIndex: "he_so", render: (v) => <Tag color="green">{v}</Tag> },
                        { title: "Trạng thái", dataIndex: "trang_thai", render: (v) => <Tag color={v === "AP_DUNG" ? "blue" : "default"}>{v}</Tag> },
                        { title: "Mô tả", dataIndex: "mo_ta", ellipsis: true },
                        {
                          title: "Thao tác",
                          render: (_, record) => (
                            <Space>
                              <Button icon={<EditOutlined />} onClick={() => openHeSo(record)} />
                              <Popconfirm title="Xóa hệ số này?" onConfirm={() => removeHeSo(record.id)}>
                                <Button danger icon={<DeleteOutlined />} />
                              </Popconfirm>
                            </Space>
                          ),
                        },
                      ]}
                    />
                  </Space>
                ),
              },
              {
                key: "salary",
                label: "Lương P3 theo nhóm",
                children: (
                  <Space direction="vertical" size={14} style={{ width: "100%" }}>
                    <Button type="primary" icon={<PlusOutlined />} onClick={openGroup}>Thêm nhóm chức danh</Button>
                    <Table
                      rowKey="id_nhom_chuc_danh"
                      loading={loading}
                      dataSource={groups}
                      locale={{ emptyText: <Empty description="Chưa có nhóm chức danh" /> }}
                      columns={[
                        { title: "Mã nhóm", dataIndex: "id_nhom_chuc_danh" },
                        { title: "Tên nhóm", dataIndex: "ten_nhom" },
                        { title: "Lương P3 tối đa", dataIndex: "luong_p3_toi_da", render: (v) => `${money(v)} VND` },
                        { title: "Chức vụ", render: (_, r) => (r.chuc_vu || []).map((cv: any) => cv.ten_chuc_vu).join(", ") || "--" },
                        { title: "Thao tác", render: (_, record) => <Button icon={<EditOutlined />} onClick={() => openLuong(record)}>Sửa P3</Button> },
                      ]}
                    />
                  </Space>
                ),
              },
            ]}
          />
        </Card>
      </Space>

      <FormModalLayout open={heSoOpen} setOpen={setHeSoOpen} isDark={isDark} title={editingHeSo ? "Cập nhật hệ số P3" : "Thêm hệ số P3"} width={720} loading={saving} onSubmit={() => heSoForm.submit()} submitText="Lưu hệ số">
        <Form form={heSoForm} layout="vertical" onFinish={submitHeSo}>
          <Row gutter={14}>
            <Col xs={24} md={12}><Form.Item name="id" label="Mã hệ số" rules={[{ required: !editingHeSo, message: "Nhập mã hệ số" }]}><Input disabled={!!editingHeSo} placeholder="P3HS01" /></Form.Item></Col>
            <Col xs={24} md={12}><Form.Item name="he_so" label="Hệ số" rules={[{ required: true, message: "Nhập hệ số" }]}><InputNumber min={0} step={0.1} style={{ width: "100%" }} /></Form.Item></Col>
            <Col xs={24} md={12}><Form.Item name="diem_tu" label="Từ điểm" rules={[{ required: true, message: "Nhập điểm bắt đầu" }]}><InputNumber min={0} style={{ width: "100%" }} /></Form.Item></Col>
            <Col xs={24} md={12}><Form.Item name="diem_den" label="Đến điểm" rules={[{ required: true, message: "Nhập điểm kết thúc" }]}><InputNumber min={0} style={{ width: "100%" }} /></Form.Item></Col>
            <Col xs={24} md={12}><Form.Item name="trang_thai" label="Trạng thái"><Input placeholder="AP_DUNG" /></Form.Item></Col>
            <Col span={24}><Form.Item name="mo_ta" label="Mô tả"><Input.TextArea rows={3} /></Form.Item></Col>
          </Row>
        </Form>
      </FormModalLayout>

      <FormModalLayout open={luongOpen} setOpen={setLuongOpen} isDark={isDark} title="Cập nhật lương P3 nhóm chức danh" width={620} loading={saving} onSubmit={() => luongForm.submit()} submitText="Lưu P3">
        <Form form={luongForm} layout="vertical" onFinish={submitLuong}>
          <Text strong>{editingGroup?.ten_nhom}</Text>
          <Form.Item name="luong_p3_toi_da" label="Lương P3 tối đa" rules={[{ required: true, message: "Nhập lương P3" }]} style={{ marginTop: 16 }}>
            <InputNumber min={0} style={{ width: "100%" }} formatter={(v) => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")} />
          </Form.Item>
        </Form>
      </FormModalLayout>

      <FormModalLayout open={groupOpen} setOpen={setGroupOpen} isDark={isDark} title="Thêm nhóm chức danh P3" width={720} loading={saving} onSubmit={() => groupForm.submit()} submitText="Tạo nhóm">
        <Form form={groupForm} layout="vertical" onFinish={submitGroup}>
          <Row gutter={14}>
            <Col xs={24} md={12}>
              <Form.Item name="id_nhom_chuc_danh" label="Mã nhóm chức danh" rules={[{ required: true, message: "Nhập mã nhóm" }]}>
                <Input placeholder="NCD_MOI" maxLength={10} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="ten_nhom" label="Tên nhóm chức danh" rules={[{ required: true, message: "Nhập tên nhóm" }]}>
                <Input placeholder="Nhóm chức danh mới" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="luong_p3_toi_da" label="Lương P3 tối đa" rules={[{ required: true, message: "Nhập lương P3" }]}>
                <InputNumber min={0} style={{ width: "100%" }} formatter={(v) => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="mo_ta" label="Mô tả">
                <Input.TextArea rows={3} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </FormModalLayout>
    </div>
  );
}

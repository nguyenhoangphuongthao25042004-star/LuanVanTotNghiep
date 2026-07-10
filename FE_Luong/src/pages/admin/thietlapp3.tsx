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
  Table,
  Tabs,
  Tag,
  message,
} from "antd";
import {
  BarChartOutlined,
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  ReloadOutlined,
  SettingOutlined,
  UnorderedListOutlined,
} from "@ant-design/icons";
import { useEffect, useMemo, useState } from "react";
import FormModalLayout from "../../components/common/bocucmodalbieumau";
import PageHeader from "../../components/common/PageHeader";
import StatTile from "../../components/common/StatTile";
import EmptyState from "../../components/common/EmptyState";
import { useTheme } from "../../context/giaodiencontext";
import { P3API } from "../../services/api.p3";

export default function AdminP3ConfigPage() {
  const { isDark } = useTheme();
  const [heSoForm] = Form.useForm();
  const [kpiForm] = Form.useForm();
  const [nhomForm] = Form.useForm();
  const [heSo, setHeSo] = useState<any[]>([]);
  const [kpiCatalog, setKpiCatalog] = useState<any[]>([]);
  const [nhomChucDanh, setNhomChucDanh] = useState<any[]>([]);
  const [editingHeSo, setEditingHeSo] = useState<any>(null);
  const [editingKpi, setEditingKpi] = useState<any>(null);
  const [editingNhom, setEditingNhom] = useState<any>(null);
  const [heSoOpen, setHeSoOpen] = useState(false);
  const [kpiOpen, setKpiOpen] = useState(false);
  const [nhomOpen, setNhomOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
  };

  const stats = useMemo(
    () => ({
      heSo: heSo.length,
      kpiCatalog: kpiCatalog.length,
      kpiActive: kpiCatalog.filter((item) => item.trang_thai === "AP_DUNG").length,
      nhomChucDanh: nhomChucDanh.length,
    }),
    [heSo, kpiCatalog, nhomChucDanh],
  );

  const fetchData = async () => {
    setLoading(true);
    try {
      const [heSoRes, kpiRes, nhomRes] = await Promise.all([P3API.listHeSo(), P3API.listKpi(), P3API.listNhomChucDanh()]);
      setHeSo(heSoRes.data?.data || []);
      setKpiCatalog(kpiRes.data?.data || []);
      setNhomChucDanh(nhomRes.data?.data || []);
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

  const removeHeSo = async (id: string) => {
    try {
      await P3API.deleteHeSo(id);
      messageApi.success("Đã xóa hệ số");
      await fetchData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không thể xóa hệ số đang dùng");
    }
  };

  const openKpi = (record?: any) => {
    setEditingKpi(record || null);
    kpiForm.resetFields();
    kpiForm.setFieldsValue(record || { trang_thai: "AP_DUNG" });
    setKpiOpen(true);
  };

  const submitKpi = async (values: any) => {
    setSaving(true);
    try {
      if (editingKpi) await P3API.updateKpi(editingKpi.id, values);
      else await P3API.createKpi(values);
      messageApi.success("Đã lưu KPI trong danh mục");
      setKpiOpen(false);
      await fetchData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không lưu được KPI");
    } finally {
      setSaving(false);
    }
  };

  const removeKpi = async (id: string) => {
    try {
      await P3API.deleteKpi(id);
      messageApi.success("Đã xóa KPI khỏi danh mục");
      await fetchData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không thể xóa KPI đang được sử dụng");
    }
  };

  const openNhom = (record?: any) => {
    setEditingNhom(record || null);
    nhomForm.resetFields();
    nhomForm.setFieldsValue(record ? { ...record, id: record.id_nhom_chuc_danh } : {});
    setNhomOpen(true);
  };

  const submitNhom = async (values: any) => {
    setSaving(true);
    try {
      if (editingNhom) {
        await P3API.updateNhomChucDanhP3(editingNhom.id_nhom_chuc_danh, {
          ten_nhom: values.ten_nhom,
          luong_p3_toi_da: values.luong_p3_toi_da,
          mo_ta: values.mo_ta,
        });
      } else {
        await P3API.createNhomChucDanh(values);
      }
      messageApi.success("Đã lưu nhóm chức danh");
      setNhomOpen(false);
      await fetchData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không lưu được nhóm chức danh");
    } finally {
      setSaving(false);
    }
  };

  const removeNhom = async (id: string) => {
    try {
      await P3API.deleteNhomChucDanh(id);
      messageApi.success("Đã xóa nhóm chức danh");
      await fetchData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không thể xóa nhóm chức danh đang có chức vụ sử dụng");
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      {contextHolder}
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <PageHeader
          isDark={isDark}
          icon={<SettingOutlined />}
          title="Cấu hình P3"
          subtitle="Thiết lập bảng hệ số điểm→hệ số và danh mục KPI dùng chung. HR chọn từ danh mục này khi nhập KPI đầu tháng."
          extra={<Button icon={<ReloadOutlined />} onClick={fetchData} style={{ borderRadius: 12 }}>Tải lại</Button>}
        />

        <Row gutter={[16, 16]}>
          <Col xs={24} md={6}><StatTile isDark={isDark} color="#2563eb" icon={<BarChartOutlined />} title="Mức hệ số" value={stats.heSo} /></Col>
          <Col xs={24} md={6}><StatTile isDark={isDark} color="#0d9488" icon={<UnorderedListOutlined />} title="KPI trong danh mục" value={stats.kpiCatalog} /></Col>
          <Col xs={24} md={6}><StatTile isDark={isDark} color="#7c3aed" icon={<BarChartOutlined />} title="KPI đang áp dụng" value={stats.kpiActive} /></Col>
          <Col xs={24} md={6}><StatTile isDark={isDark} color="#d97706" icon={<UnorderedListOutlined />} title="Nhóm chức danh" value={stats.nhomChucDanh} /></Col>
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
                      locale={{ emptyText: <EmptyState message="Chưa có hệ số KPI P3" /> }}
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
                key: "kpi",
                label: "Danh mục KPI",
                children: (
                  <Space direction="vertical" size={14} style={{ width: "100%" }}>
                    <Button type="primary" icon={<PlusOutlined />} onClick={() => openKpi()}>Thêm KPI</Button>
                    <Table
                      rowKey="id"
                      loading={loading}
                      dataSource={kpiCatalog}
                      locale={{ emptyText: <EmptyState message="Chưa có KPI nào trong danh mục" description="HR sẽ không có tuỳ chọn nào khi nhập KPI cho tới khi có ít nhất 1 KPI ở đây." /> }}
                      columns={[
                        { title: "Mã KPI", dataIndex: "id" },
                        { title: "Tên KPI", dataIndex: "ten_kpi" },
                        { title: "Đơn vị tính", dataIndex: "don_vi_tinh" },
                        { title: "Trạng thái", dataIndex: "trang_thai", render: (v) => <Tag color={v === "AP_DUNG" ? "blue" : "default"}>{v}</Tag> },
                        { title: "Mô tả", dataIndex: "mo_ta", ellipsis: true },
                        {
                          title: "Thao tác",
                          render: (_, record) => (
                            <Space>
                              <Button icon={<EditOutlined />} onClick={() => openKpi(record)} />
                              <Popconfirm title="Xóa KPI này khỏi danh mục?" onConfirm={() => removeKpi(record.id)}>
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
                key: "nhom-chuc-danh",
                label: "Nhóm chức danh",
                children: (
                  <Space direction="vertical" size={14} style={{ width: "100%" }}>
                    <Button type="primary" icon={<PlusOutlined />} onClick={() => openNhom()}>Thêm nhóm chức danh</Button>
                    <Table
                      rowKey="id_nhom_chuc_danh"
                      loading={loading}
                      dataSource={nhomChucDanh}
                      locale={{ emptyText: <EmptyState message="Chưa có nhóm chức danh nào" description="Tạo nhóm chức danh trước, sau đó gắn chức vụ vào nhóm ở trang Quản lý chức vụ để áp trần lương P3." /> }}
                      columns={[
                        { title: "Mã nhóm", dataIndex: "id_nhom_chuc_danh" },
                        { title: "Tên nhóm", dataIndex: "ten_nhom" },
                        {
                          title: "P3 tối đa (VND)",
                          dataIndex: "luong_p3_toi_da",
                          render: (v) => new Intl.NumberFormat("vi-VN").format(Number(v || 0)),
                        },
                        {
                          title: "Chức vụ thuộc nhóm",
                          render: (_, record) => (record.chuc_vu || []).map((c: any) => c.ten_chuc_vu).join(", ") || "--",
                        },
                        { title: "Mô tả", dataIndex: "mo_ta", ellipsis: true },
                        {
                          title: "Thao tác",
                          render: (_, record) => (
                            <Space>
                              <Button icon={<EditOutlined />} onClick={() => openNhom(record)} />
                              <Popconfirm title="Xóa nhóm chức danh này?" onConfirm={() => removeNhom(record.id_nhom_chuc_danh)}>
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
            <Col xs={24} md={12}>
              <Form.Item name="trang_thai" label="Trạng thái">
                <Select options={[{ value: "AP_DUNG", label: "Áp dụng" }, { value: "NGUNG_AP_DUNG", label: "Ngừng áp dụng" }]} />
              </Form.Item>
            </Col>
            <Col span={24}><Form.Item name="mo_ta" label="Mô tả"><Input.TextArea rows={3} /></Form.Item></Col>
          </Row>
        </Form>
      </FormModalLayout>

      <FormModalLayout open={kpiOpen} setOpen={setKpiOpen} isDark={isDark} title={editingKpi ? "Cập nhật KPI" : "Thêm KPI vào danh mục"} width={720} loading={saving} onSubmit={() => kpiForm.submit()} submitText="Lưu KPI">
        <Form form={kpiForm} layout="vertical" onFinish={submitKpi}>
          <Row gutter={14}>
            <Col xs={24} md={12}><Form.Item name="id" label="Mã KPI" rules={[{ required: !editingKpi, message: "Nhập mã KPI" }]}><Input disabled={!!editingKpi} placeholder="KPI_MOI" maxLength={10} /></Form.Item></Col>
            <Col xs={24} md={12}><Form.Item name="ten_kpi" label="Tên KPI" rules={[{ required: true, message: "Nhập tên KPI" }]}><Input placeholder="Doanh số bán hàng" /></Form.Item></Col>
            <Col xs={24} md={12}><Form.Item name="don_vi_tinh" label="Đơn vị tính"><Input placeholder="VD: %, đơn, triệu đồng" /></Form.Item></Col>
            <Col xs={24} md={12}>
              <Form.Item name="trang_thai" label="Trạng thái">
                <Select options={[{ value: "AP_DUNG", label: "Áp dụng" }, { value: "NGUNG_AP_DUNG", label: "Ngừng áp dụng" }]} />
              </Form.Item>
            </Col>
            <Col span={24}><Form.Item name="mo_ta" label="Mô tả"><Input.TextArea rows={3} /></Form.Item></Col>
          </Row>
        </Form>
      </FormModalLayout>

      <FormModalLayout open={nhomOpen} setOpen={setNhomOpen} isDark={isDark} title={editingNhom ? "Cập nhật nhóm chức danh" : "Thêm nhóm chức danh"} width={640} loading={saving} onSubmit={() => nhomForm.submit()} submitText="Lưu nhóm chức danh">
        <Form form={nhomForm} layout="vertical" onFinish={submitNhom}>
          <Row gutter={14}>
            <Col xs={24} md={12}><Form.Item name="id" label="Mã nhóm" rules={[{ required: !editingNhom, message: "Nhập mã nhóm" }]}><Input disabled={!!editingNhom} placeholder="NCD01" maxLength={10} /></Form.Item></Col>
            <Col xs={24} md={12}><Form.Item name="ten_nhom" label="Tên nhóm" rules={[{ required: true, message: "Nhập tên nhóm" }]}><Input placeholder="VD: Khối kinh doanh" /></Form.Item></Col>
            <Col span={24}>
              <Form.Item name="luong_p3_toi_da" label="P3 tối đa (VND)" rules={[{ required: true, message: "Nhập mức P3 tối đa" }]}>
                <InputNumber<number>
                  min={0}
                  style={{ width: "100%" }}
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                  parser={(value) => Number(String(value || "").replace(/,/g, ""))}
                />
              </Form.Item>
            </Col>
            <Col span={24}><Form.Item name="mo_ta" label="Mô tả"><Input.TextArea rows={3} /></Form.Item></Col>
          </Row>
        </Form>
      </FormModalLayout>
    </div>
  );
}

import {
  Button,
  Card,
  Col,
  DatePicker,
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
  Switch,
  Table,
  Tabs,
  Tag,
  Typography,
  message,
} from "antd";
import {
  CalendarOutlined,
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import { useTheme } from "../../context/giaodiencontext";
import { LeaveAPI } from "../../services/api.nghiphep";

const { Title, Text } = Typography;

const dateToApi = (value?: dayjs.Dayjs) => (value ? value.format("DD/MM/YYYY") : undefined);

const dateFromApi = (value?: string) => {
  if (!value) return undefined;
  const [day, month, year] = value.split("/");
  if (!day || !month || !year) return undefined;
  return dayjs(`${year}-${month}-${day}`);
};

const statusTag = (value: string) => {
  const isActive = ["HOAT_DONG", "AP_DUNG"].includes(value);
  return <Tag color={isActive ? "green" : "default"}>{isActive ? "Đang áp dụng" : "Ngưng áp dụng"}</Tag>;
};

export default function ThietLapNghiPhep() {
  const { isDark } = useTheme();
  const [typeForm] = Form.useForm();
  const [targetForm] = Form.useForm();
  const [policyForm] = Form.useForm();
  const [types, setTypes] = useState<any[]>([]);
  const [targets, setTargets] = useState<any[]>([]);
  const [policies, setPolicies] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [typeOpen, setTypeOpen] = useState(false);
  const [targetOpen, setTargetOpen] = useState(false);
  const [policyOpen, setPolicyOpen] = useState(false);
  const [editingType, setEditingType] = useState<any>(null);
  const [editingTarget, setEditingTarget] = useState<any>(null);
  const [editingPolicy, setEditingPolicy] = useState<any>(null);
  const [messageApi, contextHolder] = message.useMessage();

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
    text: isDark ? "#f8fafc" : "#0f172a",
    sub: isDark ? "#94a3b8" : "#64748b",
    soft: isDark ? "#111827" : "#f8fafc",
  };

  const activePolicyCount = useMemo(
    () => policies.filter((item) => item.trang_thai === "AP_DUNG").length,
    [policies],
  );

  const fetchData = async () => {
    setLoading(true);
    try {
      const [typeRes, targetRes, policyRes] = await Promise.all([
        LeaveAPI.listLeaveTypes(),
        LeaveAPI.listLeaveTargets(),
        LeaveAPI.listLeavePolicies(),
      ]);
      setTypes(typeRes.data?.data || []);
      setTargets(targetRes.data?.data || []);
      setPolicies(policyRes.data?.data || []);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || error.response?.data?.error || "Không tải được cấu hình nghỉ phép");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, []);

  const openCreateType = () => {
    setEditingType(null);
    typeForm.resetFields();
    typeForm.setFieldsValue({ huong_luong: true });
    setTypeOpen(true);
  };

  const openEditType = (record: any) => {
    setEditingType(record);
    typeForm.setFieldsValue(record);
    setTypeOpen(true);
  };

  const submitType = async (values: any) => {
    setSaving(true);
    try {
      if (editingType) {
        await LeaveAPI.updateLeaveType(editingType.id_loai_nghi, values);
        messageApi.success("Đã cập nhật loại nghỉ");
      } else {
        await LeaveAPI.createLeaveType(values);
        messageApi.success("Đã thêm loại nghỉ");
      }
      setTypeOpen(false);
      await fetchData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không lưu được loại nghỉ");
    } finally {
      setSaving(false);
    }
  };

  const openCreateTarget = () => {
    setEditingTarget(null);
    targetForm.resetFields();
    setTargetOpen(true);
  };

  const openEditTarget = (record: any) => {
    setEditingTarget(record);
    targetForm.setFieldsValue(record);
    setTargetOpen(true);
  };

  const submitTarget = async (values: any) => {
    setSaving(true);
    try {
      if (editingTarget) {
        await LeaveAPI.updateLeaveTarget(editingTarget.id_doi_tuong_nghi, values);
        messageApi.success("Đã cập nhật đối tượng nghỉ");
      } else {
        await LeaveAPI.createLeaveTarget(values);
        messageApi.success("Đã thêm đối tượng nghỉ");
      }
      setTargetOpen(false);
      await fetchData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không lưu được đối tượng nghỉ");
    } finally {
      setSaving(false);
    }
  };

  const openCreatePolicy = () => {
    setEditingPolicy(null);
    policyForm.resetFields();
    policyForm.setFieldsValue({
      nam: new Date().getFullYear(),
      doi_tuong_ap_dung: "TOAN_CONG_TY",
      ngay_ap_dung: dayjs(),
      trang_thai: "AP_DUNG",
    });
    setPolicyOpen(true);
  };

  const openEditPolicy = (record: any) => {
    setEditingPolicy(record);
    policyForm.setFieldsValue({
      ...record,
      id_loai_nghi: record.loai_nghi_phep?.id_loai_nghi,
      id_doi_tuong_nghi: record.doi_tuong_nghi_phep?.id_doi_tuong_nghi,
      ngay_ap_dung: dateFromApi(record.ngay_ap_dung),
      ngay_ket_thuc: dateFromApi(record.ngay_ket_thuc),
    });
    setPolicyOpen(true);
  };

  const submitPolicy = async (values: any) => {
    setSaving(true);
    try {
      const payload = {
        ...values,
        ngay_ap_dung: dateToApi(values.ngay_ap_dung),
        ngay_ket_thuc: dateToApi(values.ngay_ket_thuc),
        gia_tri_doi_tuong:
          values.doi_tuong_ap_dung === "TOAN_CONG_TY" || values.doi_tuong_ap_dung === "DOI_TUONG"
            ? undefined
            : values.gia_tri_doi_tuong,
        id_doi_tuong_nghi: values.doi_tuong_ap_dung === "DOI_TUONG" ? values.id_doi_tuong_nghi : undefined,
      };
      if (editingPolicy) {
        await LeaveAPI.updateLeavePolicy(editingPolicy.id_chinh_sach, payload);
        messageApi.success("Đã cập nhật chính sách nghỉ phép");
      } else {
        await LeaveAPI.createLeavePolicy(payload);
        messageApi.success("Đã thêm chính sách nghỉ phép");
      }
      setPolicyOpen(false);
      await fetchData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không lưu được chính sách nghỉ phép");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (kind: "type" | "target" | "policy", id: string) => {
    try {
      if (kind === "type") await LeaveAPI.deleteLeaveType(id);
      if (kind === "target") await LeaveAPI.deleteLeaveTarget(id);
      if (kind === "policy") await LeaveAPI.deleteLeavePolicy(id);
      messageApi.success("Đã ngưng áp dụng cấu hình");
      await fetchData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không thể ngưng áp dụng cấu hình");
    }
  };

  const policyScope = Form.useWatch("doi_tuong_ap_dung", policyForm);

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      {contextHolder}
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <Card style={{ borderRadius: 22, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Row justify="space-between" align="middle" gutter={[16, 16]}>
            <Col>
              <Space size={14}>
                <div style={{ width: 54, height: 54, borderRadius: 16, display: "grid", placeItems: "center", background: "#2563eb", color: "#fff", fontSize: 22 }}>
                  <CalendarOutlined />
                </div>
                <Space direction="vertical" size={2}>
                  <Title level={3} style={{ margin: 0, color: colors.text }}>Cấu hình nghỉ phép</Title>
                  <Text style={{ color: colors.sub }}>Thiết lập loại nghỉ, đối tượng nghỉ đặc biệt và chính sách số ngày nghỉ theo năm.</Text>
                </Space>
              </Space>
            </Col>
            <Col>
              <Button icon={<ReloadOutlined />} onClick={fetchData} style={{ borderRadius: 12 }}>Tải lại</Button>
            </Col>
          </Row>
        </Card>

        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="Loại nghỉ" value={types.length} /></Card></Col>
          <Col xs={24} md={8}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="Đối tượng nghỉ" value={targets.length} /></Card></Col>
          <Col xs={24} md={8}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="Chính sách áp dụng" value={activePolicyCount} /></Card></Col>
        </Row>

        <Card style={{ borderRadius: 22, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Tabs
            items={[
              {
                key: "types",
                label: "Loại nghỉ phép",
                children: (
                  <Space direction="vertical" size={14} style={{ width: "100%" }}>
                    <Button type="primary" icon={<PlusOutlined />} onClick={openCreateType} style={{ borderRadius: 12 }}>Thêm loại nghỉ</Button>
                    <Table
                      rowKey="id_loai_nghi"
                      loading={loading}
                      dataSource={types}
                      locale={{ emptyText: <Empty description="Chưa có loại nghỉ" /> }}
                      columns={[
                        { title: "Mã", dataIndex: "id_loai_nghi" },
                        { title: "Tên loại", dataIndex: "ten_loai" },
                        { title: "Mã loại", dataIndex: "ma_loai" },
                        { title: "Hưởng lương", dataIndex: "huong_luong", render: (v: boolean) => <Tag color={v ? "green" : "orange"}>{v ? "Có" : "Không"}</Tag> },
                        { title: "Trạng thái", dataIndex: "trang_thai", render: statusTag },
                        {
                          title: "Thao tác",
                          render: (_, record) => (
                            <Space>
                              <Button icon={<EditOutlined />} onClick={() => openEditType(record)} />
                              <Popconfirm title="Ngưng áp dụng loại nghỉ này?" onConfirm={() => remove("type", record.id_loai_nghi)}>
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
                key: "targets",
                label: "Đối tượng nghỉ",
                children: (
                  <Space direction="vertical" size={14} style={{ width: "100%" }}>
                    <Button type="primary" icon={<PlusOutlined />} onClick={openCreateTarget} style={{ borderRadius: 12 }}>Thêm đối tượng</Button>
                    <Table
                      rowKey="id_doi_tuong_nghi"
                      loading={loading}
                      dataSource={targets}
                      locale={{ emptyText: <Empty description="Chưa có đối tượng nghỉ" /> }}
                      columns={[
                        { title: "Mã", dataIndex: "id_doi_tuong_nghi" },
                        { title: "Đối tượng", dataIndex: "ten_doi_tuong" },
                        { title: "Mã đối tượng", dataIndex: "ma_doi_tuong" },
                        { title: "Loại nghỉ", render: (_, r) => r.loai_nghi_phep?.ten_loai || "--" },
                        { title: "Trạng thái", dataIndex: "trang_thai", render: statusTag },
                        {
                          title: "Thao tác",
                          render: (_, record) => (
                            <Space>
                              <Button icon={<EditOutlined />} onClick={() => openEditTarget(record)} />
                              <Popconfirm title="Ngưng áp dụng đối tượng này?" onConfirm={() => remove("target", record.id_doi_tuong_nghi)}>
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
                key: "policies",
                label: "Chính sách nghỉ phép",
                children: (
                  <Space direction="vertical" size={14} style={{ width: "100%" }}>
                    <Button type="primary" icon={<PlusOutlined />} onClick={openCreatePolicy} style={{ borderRadius: 12 }}>Thêm chính sách</Button>
                    <Table
                      rowKey="id_chinh_sach"
                      loading={loading}
                      dataSource={policies}
                      locale={{ emptyText: <Empty description="Chưa có chính sách nghỉ phép" /> }}
                      scroll={{ x: 1050 }}
                      columns={[
                        { title: "Mã", dataIndex: "id_chinh_sach" },
                        { title: "Năm", dataIndex: "nam" },
                        { title: "Loại nghỉ", render: (_, r) => r.loai_nghi_phep?.ten_loai || "--" },
                        {
                          title: "Phạm vi",
                          render: (_, r) =>
                            r.doi_tuong_nghi_phep?.ten_doi_tuong ||
                            r.gia_tri_doi_tuong ||
                            (r.doi_tuong_ap_dung === "TOAN_CONG_TY" ? "Toàn công ty" : r.doi_tuong_ap_dung),
                        },
                        { title: "Số ngày", dataIndex: "so_ngay" },
                        { title: "Áp dụng từ", dataIndex: "ngay_ap_dung" },
                        { title: "Kết thúc", dataIndex: "ngay_ket_thuc", render: (v) => v || "--" },
                        { title: "Trạng thái", dataIndex: "trang_thai", render: statusTag },
                        {
                          title: "Thao tác",
                          fixed: "right",
                          render: (_, record) => (
                            <Space>
                              <Button icon={<EditOutlined />} onClick={() => openEditPolicy(record)} />
                              <Popconfirm title="Ngưng áp dụng chính sách này?" onConfirm={() => remove("policy", record.id_chinh_sach)}>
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

      <Modal open={typeOpen} title={editingType ? "Cập nhật loại nghỉ" : "Thêm loại nghỉ"} onCancel={() => setTypeOpen(false)} onOk={() => typeForm.submit()} confirmLoading={saving} centered>
        <Form form={typeForm} layout="vertical" onFinish={submitType}>
          <Form.Item name="id_loai_nghi" label="Mã loại nghỉ" rules={[{ required: !editingType, message: "Nhập mã loại nghỉ" }]}>
            <Input disabled={!!editingType} placeholder="VD: LN_NAM" />
          </Form.Item>
          <Form.Item name="ten_loai" label="Tên loại nghỉ" rules={[{ required: true, message: "Nhập tên loại nghỉ" }]}>
            <Input />
          </Form.Item>
          <Form.Item name="ma_loai" label="Mã loại" rules={[{ required: true, message: "Nhập mã loại" }]}>
            <Input placeholder="VD: NGHI_PHEP_NAM" />
          </Form.Item>
          <Form.Item name="huong_luong" label="Hưởng lương" valuePropName="checked">
            <Switch />
          </Form.Item>
          {editingType && (
            <Form.Item name="trang_thai" label="Trạng thái">
              <Select options={[{ value: "HOAT_DONG", label: "Hoạt động" }, { value: "NGUNG_HOAT_DONG", label: "Ngưng hoạt động" }]} />
            </Form.Item>
          )}
          <Form.Item name="mo_ta" label="Mô tả">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal open={targetOpen} title={editingTarget ? "Cập nhật đối tượng nghỉ" : "Thêm đối tượng nghỉ"} onCancel={() => setTargetOpen(false)} onOk={() => targetForm.submit()} confirmLoading={saving} centered>
        <Form form={targetForm} layout="vertical" onFinish={submitTarget}>
          <Form.Item name="id_doi_tuong_nghi" label="Mã đối tượng" rules={[{ required: !editingTarget, message: "Nhập mã đối tượng" }]}>
            <Input disabled={!!editingTarget} placeholder="VD: DT_THAI_SAN" />
          </Form.Item>
          <Form.Item name="id_loai_nghi" label="Loại nghỉ" rules={[{ required: true, message: "Chọn loại nghỉ" }]}>
            <Select options={types.map((item) => ({ value: item.id_loai_nghi, label: item.ten_loai }))} />
          </Form.Item>
          <Form.Item name="ma_doi_tuong" label="Mã đối tượng" rules={[{ required: true, message: "Nhập mã đối tượng" }]}>
            <Input placeholder="VD: THAI_SAN" />
          </Form.Item>
          <Form.Item name="ten_doi_tuong" label="Tên đối tượng" rules={[{ required: true, message: "Nhập tên đối tượng" }]}>
            <Input />
          </Form.Item>
          {editingTarget && (
            <Form.Item name="trang_thai" label="Trạng thái">
              <Select options={[{ value: "HOAT_DONG", label: "Hoạt động" }, { value: "NGUNG_HOAT_DONG", label: "Ngưng hoạt động" }]} />
            </Form.Item>
          )}
          <Form.Item name="mo_ta" label="Mô tả">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal open={policyOpen} title={editingPolicy ? "Cập nhật chính sách" : "Thêm chính sách"} onCancel={() => setPolicyOpen(false)} onOk={() => policyForm.submit()} confirmLoading={saving} width={780} centered>
        <Form form={policyForm} layout="vertical" onFinish={submitPolicy}>
          <Row gutter={14}>
            <Col xs={24} md={12}>
              <Form.Item name="id_chinh_sach" label="Mã chính sách" rules={[{ required: !editingPolicy, message: "Nhập mã chính sách" }]}>
                <Input disabled={!!editingPolicy} placeholder="VD: CS_NAM_2026" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="nam" label="Năm" rules={[{ required: true, message: "Nhập năm" }]}>
                <InputNumber min={2000} max={2100} style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="id_loai_nghi" label="Loại nghỉ" rules={[{ required: true, message: "Chọn loại nghỉ" }]}>
                <Select options={types.map((item) => ({ value: item.id_loai_nghi, label: item.ten_loai }))} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="so_ngay" label="Số ngày" rules={[{ required: true, message: "Nhập số ngày" }]}>
                <InputNumber min={0} style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="doi_tuong_ap_dung" label="Phạm vi áp dụng" rules={[{ required: true, message: "Chọn phạm vi" }]}>
                <Select
                  onChange={() => policyForm.setFieldsValue({ gia_tri_doi_tuong: undefined, id_doi_tuong_nghi: undefined })}
                  options={[
                    { value: "TOAN_CONG_TY", label: "Toàn công ty" },
                    { value: "GIOI_TINH", label: "Giới tính" },
                    { value: "CHUC_VU", label: "Chức vụ" },
                    { value: "PHONG_BAN", label: "Phòng ban" },
                    { value: "DOI_TUONG", label: "Đối tượng nghỉ đặc biệt" },
                  ]}
                />
              </Form.Item>
            </Col>
            {policyScope === "DOI_TUONG" ? (
              <Col xs={24} md={12}>
                <Form.Item name="id_doi_tuong_nghi" label="Đối tượng nghỉ" rules={[{ required: true, message: "Chọn đối tượng nghỉ" }]}>
                  <Select options={targets.map((item) => ({ value: item.id_doi_tuong_nghi, label: item.ten_doi_tuong }))} />
                </Form.Item>
              </Col>
            ) : policyScope !== "TOAN_CONG_TY" ? (
              <Col xs={24} md={12}>
                <Form.Item name="gia_tri_doi_tuong" label="Giá trị phạm vi" rules={[{ required: true, message: "Nhập giá trị phạm vi" }]}>
                  <Input placeholder="VD: Nữ, PB001, CV001" />
                </Form.Item>
              </Col>
            ) : null}
            <Col xs={24} md={12}>
              <Form.Item name="ngay_ap_dung" label="Ngày áp dụng" rules={[{ required: true, message: "Chọn ngày áp dụng" }]}>
                <DatePicker format="DD/MM/YYYY" style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="ngay_ket_thuc" label="Ngày kết thúc">
                <DatePicker format="DD/MM/YYYY" style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            {editingPolicy && (
              <Col xs={24}>
                <Form.Item name="trang_thai" label="Trạng thái">
                  <Select options={[{ value: "AP_DUNG", label: "Áp dụng" }, { value: "NGUNG_AP_DUNG", label: "Ngưng áp dụng" }]} />
                </Form.Item>
              </Col>
            )}
          </Row>
        </Form>
      </Modal>
    </div>
  );
}

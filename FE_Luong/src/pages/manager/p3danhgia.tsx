import {
  Alert,
  Avatar,
  Button,
  Card,
  Col,
  Descriptions,
  Empty,
  Form,
  Input,
  InputNumber,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import { CheckCircleOutlined, EyeOutlined, PlusOutlined, ReloadOutlined, SendOutlined, UserOutlined } from "@ant-design/icons";
import { useEffect, useMemo, useState } from "react";
import FormModalLayout from "../../components/common/bocucmodalbieumau";
import { useAuth } from "../../context/xacthuccontext";
import { useTheme } from "../../context/giaodiencontext";
import { ThongTinCaNhan } from "../../services/api.service";
import { P3API } from "../../services/api.p3";

const { Title, Text } = Typography;
const money = (v?: number) => new Intl.NumberFormat("vi-VN").format(Number(v || 0));

const statusLabel: Record<string, string> = {
  DRAFT: "Nháp",
  PUBLICIZED: "Đã công khai cho nhân viên",
  DEPARTMENT_LOCKED: "Đã chốt phòng ban",
  SUBMITTED: "Chờ Ban Giám đốc duyệt",
  LOCKED: "BGĐ đã khóa",
  REJECTED: "BGĐ trả về nháp",
};

const statusColor: Record<string, string> = {
  DRAFT: "default",
  PUBLICIZED: "blue",
  DEPARTMENT_LOCKED: "purple",
  SUBMITTED: "gold",
  LOCKED: "green",
  REJECTED: "red",
};

const canEditTarget = (status?: string) => !status || ["DRAFT", "REJECTED"].includes(status);
const canSubmitTarget = (status?: string) => status === "DEPARTMENT_LOCKED";
const canEvaluateTarget = (status?: string) => ["DRAFT", "REJECTED"].includes(status || "");
const listOf = (value: any) => (Array.isArray(value) ? value : []);

export default function ManagerP3EvaluationPage() {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const [targetForm] = Form.useForm();
  const [scoreForm] = Form.useForm();
  const [feedbackForm] = Form.useForm();
  const [employees, setEmployees] = useState<any[]>([]);
  const [items, setItems] = useState<any[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  const [formData, setFormData] = useState<any>(null);
  const [detail, setDetail] = useState<any>(null);
  const [targetOpen, setTargetOpen] = useState(false);
  const [scoreOpen, setScoreOpen] = useState(false);
  const [feedbackTarget, setFeedbackTarget] = useState<any>(null);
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
    soft: isDark ? "#111827" : "#f8fafc",
  };

  const formsByEmployee = useMemo(() => {
    const map = new Map<string, any>();
    items.forEach((item) => map.set(item.cccd_nv, item));
    return map;
  }, [items]);

  const stats = useMemo(
    () => ({
      total: employees.length,
      draft: items.filter((item) => ["DRAFT", "REJECTED"].includes(item.trang_thai)).length,
      publicized: items.filter((item) => item.trang_thai === "PUBLICIZED").length,
      departmentLocked: items.filter((item) => item.trang_thai === "DEPARTMENT_LOCKED").length,
      submitted: items.filter((item) => item.trang_thai === "SUBMITTED").length,
      locked: items.filter((item) => item.trang_thai === "LOCKED").length,
    }),
    [employees, items],
  );

  const submittableItems = useMemo(() => items.filter((item) => canSubmitTarget(item.trang_thai)), [items]);
  const targetLocked = detail ? !canEditTarget(detail.trang_thai) : false;

  const fetchData = async () => {
    setLoading(true);
    try {
      const [profileRes, listRes] = await Promise.all([
        ThongTinCaNhan(),
        P3API.listGanKpi({ cccd_truong_phong: user?.cccd, nam: filters.nam, thang: filters.thang }),
      ]);
      setEmployees(profileRes.data?.data?.nhan_vien_trong_phong || []);
      setItems(listRes.data?.data || []);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tải được dữ liệu P3");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, [user?.cccd, filters.nam, filters.thang]);

  const openTarget = async (employee: any) => {
    setSelectedEmployee(employee);
    setFormData(null);
    setDetail(null);
    targetForm.resetFields();
    setSaving(true);
    try {
      const existing = formsByEmployee.get(employee.cccd);
      if (existing) {
        const [detailRes, formRes] = await Promise.all([
          P3API.getGanKpiDetail(existing.id),
          P3API.getFormGanKpi(employee.cccd, filters),
        ]);
        const full = detailRes.data?.data || existing;
        setFormData(formRes.data?.data);
        setDetail(full);
        targetForm.setFieldsValue({
          tieu_chi: (full.chi_tiet || []).map((item: any) => ({
            ten_kpi_snapshot: item.ten_kpi_snapshot,
            don_vi_tinh_snapshot: item.don_vi_tinh_snapshot,
            trong_so_snapshot: Number(item.trong_so_snapshot || 0),
            diem_target: Number(item.diem_target || 0),
            ghi_chu: item.ghi_chu,
          })),
        });
      } else {
        const formRes = await P3API.getFormGanKpi(employee.cccd, filters);
        const data = formRes.data?.data;
        setFormData(data);
        targetForm.setFieldsValue({ tieu_chi: [] });
      }
      setTargetOpen(true);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tải được form KPI P3");
    } finally {
      setSaving(false);
    }
  };

  const normalizeCriteria = (values: any) => {
    const criteria = (values.tieu_chi || []).map((item: any) => ({
      ten_kpi_snapshot: item.ten_kpi_snapshot,
      don_vi_tinh_snapshot: item.don_vi_tinh_snapshot,
      trong_so: Number(item.trong_so_snapshot || item.trong_so || 0),
      diem_target: Number(item.diem_target || 0),
      ghi_chu: item.ghi_chu,
    }));
    const totalWeight = criteria.reduce((sum: number, item: any) => sum + Number(item.trong_so || 0), 0);
    return { criteria, totalWeight };
  };

  const persistTarget = async (values: any) => {
    if (targetLocked) {
      messageApi.warning("Bảng KPI đã nộp/duyệt/chấm nên không được chỉnh sửa");
      return null;
    }

    const { criteria, totalWeight } = normalizeCriteria(values);
    if (!criteria.length) {
      messageApi.warning("Cần có ít nhất một tiêu chí KPI");
      return null;
    }
    if (totalWeight !== 100) {
      messageApi.warning("Tổng trọng số KPI phải bằng 100%");
      return null;
    }

    const payload = {
      cccd_nv: detail?.cccd_nv || selectedEmployee?.cccd,
      cccd_truong_phong: user?.cccd,
      ...filters,
      tieu_chi: criteria,
    };
    if (detail) {
      const res = await P3API.updateGanKpi(detail.id, payload);
      return res.data?.data || detail;
    }
    const res = await P3API.createGanKpi(payload);
    return res.data?.data;
  };

  const submitTarget = async (values: any) => {
    setSaving(true);
    try {
      const saved = await persistTarget(values);
      if (!saved) return;
      messageApi.success("Đã lưu KPI đầu tháng");
      setTargetOpen(false);
      await fetchData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không lưu được KPI P3");
    } finally {
      setSaving(false);
    }
  };

  const submitSingleTarget = async (record: any) => {
    if (!canSubmitTarget(record.trang_thai)) {
      messageApi.warning("Chỉ nộp được bảng KPI ở trạng thái nháp hoặc cần điều chỉnh");
      return;
    }
    setSaving(true);
    try {
      await P3API.submitGanKpi(record.id);
      messageApi.success("Đã gửi KPI đã chốt phòng ban cho Ban Giám đốc");
      await fetchData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không nộp được KPI P3");
    } finally {
      setSaving(false);
    }
  };

  const saveAndSubmitTarget = async () => {
    setSaving(true);
    try {
      const values = await targetForm.validateFields();
      const saved = await persistTarget(values);
      const id = saved?.id || detail?.id;
      if (!id) {
        messageApi.warning("Chưa lấy được mã bảng KPI sau khi lưu, vui lòng tải lại rồi nộp");
        return;
      }
      messageApi.success("Đã lưu KPI nháp");
      setTargetOpen(false);
      await fetchData();
    } catch (error: any) {
      if (error?.errorFields) return;
      messageApi.error(error.response?.data?.message || "Không lưu và nộp được KPI P3");
    } finally {
      setSaving(false);
    }
  };

  const submitBatch = async () => {
    if (!submittableItems.length) {
      messageApi.info("Không có bảng KPI nháp hoặc cần điều chỉnh để nộp");
      return;
    }
    setSaving(true);
    try {
      await P3API.submitGanKpiBatch({ cccd_truong_phong: user?.cccd, ...filters });
      messageApi.success("Đã gửi các KPI đã chốt phòng ban cho Ban Giám đốc");
      await fetchData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không nộp được bảng KPI tháng");
    } finally {
      setSaving(false);
    }
  };

  const openScore = async (record: any) => {
    if (!canEvaluateTarget(record.trang_thai)) {
      messageApi.warning("Chỉ gửi KPI cho nhân viên kiểm tra khi bảng còn nháp hoặc được BGĐ trả về nháp");
      return;
    }

    setSaving(true);
    try {
      const res = await P3API.getGanKpiDetail(record.id);
      const full = res.data?.data || record;
      setDetail(full);
      scoreForm.setFieldsValue({
        tieu_chi: (full.chi_tiet || []).map((item: any) => ({
          id: item.id,
          diem_dat: Number(item.diem_dat || 0),
          ghi_chu: item.ghi_chu,
        })),
      });
      setScoreOpen(true);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tải được chi tiết KPI");
    } finally {
      setSaving(false);
    }
  };

  const submitScore = async (values: any) => {
    if (!detail) return;
    setSaving(true);
    try {
      await P3API.evaluateGanKpi(detail.id, values);
      messageApi.success("Đã gửi kết quả KPI cho nhân viên xem và phản hồi");
      setScoreOpen(false);
      await fetchData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không chấm được KPI P3");
    } finally {
      setSaving(false);
    }
  };

  const lockDepartment = async (record: any) => {
    const feedbacks = listOf(record.phan_hoi || record.feedbacks);
    if (feedbacks.some((item: any) => item.trang_thai === "OPEN")) {
      messageApi.warning("Phải xử lý hết phản hồi OPEN trước khi chốt phòng ban");
      return;
    }
    setSaving(true);
    try {
      await P3API.lockDepartment(record.id);
      messageApi.success("Đã chốt KPI phòng ban");
      await fetchData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không chốt được KPI phòng ban");
    } finally {
      setSaving(false);
    }
  };

  const resolveFeedback = async (values: any) => {
    if (!feedbackTarget?.id_phan_hoi && !feedbackTarget?.id) return;
    setSaving(true);
    try {
      await P3API.resolveFeedback(feedbackTarget.id_phan_hoi || feedbackTarget.id, values);
      messageApi.success("Đã xử lý phản hồi KPI");
      setFeedbackTarget(null);
      feedbackForm.resetFields();
      if (detail?.id) {
        const res = await P3API.getGanKpiDetail(detail.id);
        setDetail(res.data?.data || detail);
      }
      await fetchData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không xử lý được phản hồi KPI");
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
              <Title level={3} style={{ margin: 0, color: colors.text }}>KPI P3 phòng ban</Title>
              <Text style={{ color: colors.sub }}>Cuối tháng gửi kết quả KPI cho nhân viên xem trước, xử lý phản hồi/điều chỉnh nếu cần, chốt phòng ban rồi mới gửi Ban Giám đốc.</Text>
            </Col>
            <Col>
              <Space wrap>
                <InputNumber min={2000} max={2200} value={filters.nam} onChange={(v) => setFilters((p: any) => ({ ...p, nam: v }))} />
                <InputNumber min={1} max={12} value={filters.thang} onChange={(v) => setFilters((p: any) => ({ ...p, thang: v }))} />
                <Button icon={<ReloadOutlined />} onClick={fetchData}>Tải lại</Button>
                <Button
                  type="primary"
                  icon={<SendOutlined />}
                  loading={saving}
                  disabled={!submittableItems.length || saving}
                  onClick={submitBatch}
                >
                  Gửi BGĐ
                </Button>
              </Space>
            </Col>
          </Row>
        </Card>

        <Row gutter={[16, 16]}>
          <Col xs={24} md={6}><Card style={{ borderRadius: 18, background: colors.card }}><Text>Nhân viên</Text><Title level={3}>{stats.total}</Title></Card></Col>
          <Col xs={24} md={6}><Card style={{ borderRadius: 18, background: colors.card }}><Text>Nháp</Text><Title level={3}>{stats.draft}</Title></Card></Col>
          <Col xs={24} md={6}><Card style={{ borderRadius: 18, background: colors.card }}><Text>Đã công khai</Text><Title level={3}>{stats.publicized}</Title></Card></Col>
          <Col xs={24} md={6}><Card style={{ borderRadius: 18, background: colors.card }}><Text>Đã chốt/BGĐ</Text><Title level={3}>{stats.departmentLocked + stats.submitted + stats.locked}</Title></Card></Col>
        </Row>

        <Row gutter={[18, 18]}>
          <Col xs={24} lg={8}>
            <Card title="Nhân viên trong phòng" style={{ borderRadius: 20, background: colors.card }}>
              <Space direction="vertical" size={10} style={{ width: "100%" }}>
                {employees.length === 0 ? <Empty description="Chưa có nhân viên" /> : employees.map((employee) => {
                  const form = formsByEmployee.get(employee.cccd);
                  return (
                    <Card key={employee.cccd} size="small" style={{ borderRadius: 12, background: colors.soft }}>
                      <Row justify="space-between" align="middle" gutter={[12, 12]}>
                        <Col>
                          <Space>
                            <Avatar icon={<UserOutlined />} />
                            <Space direction="vertical" size={0}>
                              <Text strong>{employee.ho_ten}</Text>
                              <Text style={{ color: colors.sub }}>{employee.chuc_vu?.ten_chuc_vu || "--"}</Text>
                            </Space>
                          </Space>
                        </Col>
                        <Col>
                          <Space direction="vertical" size={6} align="end">
                            <Tag color={statusColor[form?.trang_thai] || "default"}>{statusLabel[form?.trang_thai] || "Chưa có KPI"}</Tag>
                        <Button size="small" icon={form ? <EyeOutlined /> : <PlusOutlined />} onClick={() => openTarget(employee)}>
                          {form ? (canEditTarget(form.trang_thai) ? "Điều chỉnh" : "Xem KPI") : "Tạo KPI"}
                        </Button>
                        {form && canEvaluateTarget(form.trang_thai) ? (
                          <Button size="small" icon={<CheckCircleOutlined />} loading={saving} onClick={() => openScore(form)}>
                            Gửi NV kiểm tra
                          </Button>
                        ) : null}
                        {form && canSubmitTarget(form.trang_thai) ? (
                          <Button size="small" type="primary" icon={<SendOutlined />} loading={saving} onClick={() => submitSingleTarget(form)}>
                            Gửi BGD
                          </Button>
                        ) : null}
                      </Space>
                    </Col>
                      </Row>
                    </Card>
                  );
                })}
              </Space>
            </Card>
          </Col>
          <Col xs={24} lg={16}>
            <Card title="Bảng KPI tháng" style={{ borderRadius: 20, background: colors.card }}>
              <Table
                rowKey="id"
                loading={loading}
                dataSource={items}
                locale={{ emptyText: <Empty description="Chưa có KPI tháng" /> }}
                scroll={{ x: 980 }}
                columns={[
                  { title: "Nhân viên", dataIndex: "ten_nhan_vien" },
                  { title: "Phòng ban", dataIndex: "ten_phong_ban" },
                  { title: "Điểm", dataIndex: "tong_diem", render: (v) => v ?? "--" },
                  { title: "Hệ số", dataIndex: "he_so_kpi", render: (v) => v ?? "--" },
                  { title: "P3 thực nhận", dataIndex: "luong_p3_thuc_nhan", render: (v) => `${money(v)} VND` },
                  { title: "Trạng thái", dataIndex: "trang_thai", render: (v) => <Tag color={statusColor[v]}>{statusLabel[v] || v}</Tag> },
                  { title: "Phản hồi", width: 120, render: (_: any, r: any) => listOf(r.phan_hoi || r.feedbacks).filter((item: any) => item.trang_thai === "OPEN").length },
                  { title: "Phản hồi BGD", dataIndex: "phan_hoi_giam_doc", ellipsis: true, render: (v) => v || "--" },
                  {
                    title: "Thao tác",
                    render: (_, record) => (
                      <Space>
                        <Button icon={<EyeOutlined />} onClick={() => openTarget({ cccd: record.cccd_nv, ho_ten: record.ten_nhan_vien })}>
                          Xem
                        </Button>
                        <Button icon={<CheckCircleOutlined />} disabled={!canEvaluateTarget(record.trang_thai)} onClick={() => openScore(record)}>
                          Gửi nhân viên kiểm tra
                        </Button>
                        <Button disabled={record.trang_thai !== "PUBLICIZED"} onClick={() => lockDepartment(record)}>
                          Chốt phòng
                        </Button>
                        {canSubmitTarget(record.trang_thai) ? (
                          <Button type="primary" icon={<SendOutlined />} loading={saving} onClick={() => submitSingleTarget(record)}>
                            Gửi BGD
                          </Button>
                        ) : null}
                      </Space>
                    ),
                  },
                ]}
              />
            </Card>
          </Col>
        </Row>
      </Space>

      <FormModalLayout
        open={targetOpen}
        setOpen={setTargetOpen}
        isDark={isDark}
        title={detail ? "KPI đầu tháng của nhân viên" : "Tạo KPI đầu tháng"}
        width={980}
        loading={saving}
        onSubmit={() => targetForm.submit()}
        submitText={targetLocked ? "Đã khóa" : "Lưu KPI"}
        extraFooter={
          !targetLocked ? (
            <Button size="large" icon={<SendOutlined />} loading={saving} onClick={saveAndSubmitTarget}>
              Lưu nháp
            </Button>
          ) : null
        }
      >
        {targetLocked ? (
          <Alert type="info" showIcon style={{ marginBottom: 16 }} message="Bảng KPI đã nộp/duyệt/chấm nên chỉ được xem, không được chỉnh sửa." />
        ) : null}
        {detail?.phan_hoi_giam_doc ? (
          <Alert type="warning" showIcon style={{ marginBottom: 16 }} message="Ban Giám đốc yêu cầu điều chỉnh" description={detail.phan_hoi_giam_doc} />
        ) : null}
        <Descriptions bordered size="small" column={2} style={{ marginBottom: 16 }}>
          <Descriptions.Item label="Nhân viên">{selectedEmployee?.ho_ten || detail?.ten_nhan_vien}</Descriptions.Item>
          <Descriptions.Item label="Tháng">{filters.thang}/{filters.nam}</Descriptions.Item>
          <Descriptions.Item label="Chức vụ">{formData?.chuc_vu?.ten_chuc_vu || detail?.nhan_vien_chuc_vu || "--"}</Descriptions.Item>
          <Descriptions.Item label="Nhóm chức danh">{formData?.nhom_chuc_danh?.ten_nhom || detail?.nhan_vien_nhom_chuc_danh || "--"}</Descriptions.Item>
        </Descriptions>
        <Form form={targetForm} layout="vertical" onFinish={submitTarget} disabled={targetLocked}>
          <Form.List name="tieu_chi">
            {(fields, { add, remove }) => (
              <Space direction="vertical" size={12} style={{ width: "100%" }}>
                {fields.length === 0 ? <Empty description="Chưa có tiêu chí KPI" /> : null}
                {fields.map((field) => (
                  <Card key={field.key} size="small" style={{ borderRadius: 12, background: colors.soft }}>
                    <Row gutter={12} align="bottom">
                      <Col xs={24} md={10}>
                        <Form.Item name={[field.name, "ten_kpi_snapshot"]} label="Tên tiêu chí KPI" rules={[{ required: true, message: "Nhập tên tiêu chí" }]}>
                          <Input placeholder="Ví dụ: Hoàn thành đúng hạn các đầu việc trọng tâm" />
                        </Form.Item>
                      </Col>
                      <Col xs={12} md={4}>
                        <Form.Item name={[field.name, "don_vi_tinh_snapshot"]} label="Đơn vị">
                          <Input placeholder="%, task..." />
                        </Form.Item>
                      </Col>
                      <Col xs={12} md={4}>
                        <Form.Item name={[field.name, "trong_so_snapshot"]} label="Trọng số" rules={[{ required: true, message: "Nhập trọng số" }]}>
                          <InputNumber min={0} max={100} addonAfter="%" style={{ width: "100%" }} />
                        </Form.Item>
                      </Col>
                      <Col xs={24} md={6}>
                        <Form.Item name={[field.name, "diem_target"]} label="Target" rules={[{ required: true, message: "Nhập target" }]}>
                          <InputNumber min={0.01} style={{ width: "100%" }} />
                        </Form.Item>
                      </Col>
                      <Col xs={24} md={14}>
                        <Form.Item name={[field.name, "ghi_chu"]} label="Ghi chú">
                          <Input />
                        </Form.Item>
                      </Col>
                      <Col xs={24} md={4}>
                        <Button danger block onClick={() => remove(field.name)}>
                          Xóa dòng
                        </Button>
                      </Col>
                    </Row>
                  </Card>
                ))}
                <Button icon={<PlusOutlined />} onClick={() => add({ diem_target: 100 })}>
                  Thêm tiêu chí
                </Button>
              </Space>
            )}
          </Form.List>
        </Form>
        {listOf(detail?.phan_hoi || detail?.feedbacks).length > 0 ? (
          <Card title="Phản hồi nhân viên" style={{ marginTop: 16, borderRadius: 12 }}>
            <Table
              rowKey={(row: any) => row.id_phan_hoi || row.id}
              size="small"
              pagination={false}
              dataSource={listOf(detail?.phan_hoi || detail?.feedbacks)}
              columns={[
                { title: "Nội dung", dataIndex: "noi_dung", ellipsis: true },
                { title: "Trạng thái", dataIndex: "trang_thai", render: (value) => <Tag color={statusColor[value]}>{value}</Tag> },
                { title: "Phản hồi quản lý", dataIndex: "phan_hoi_quan_ly", ellipsis: true, render: (value) => value || "--" },
                { title: "Xử lý", width: 100, render: (_: any, row: any) => <Button disabled={row.trang_thai !== "OPEN"} onClick={() => setFeedbackTarget(row)}>Xử lý</Button> },
              ]}
            />
          </Card>
        ) : null}
      </FormModalLayout>

      <FormModalLayout open={scoreOpen} setOpen={setScoreOpen} isDark={isDark} title="Gửi KPI P3 cho nhân viên kiểm tra" width={900} loading={saving} onSubmit={() => scoreForm.submit()} submitText="Gửi nhân viên kiểm tra">
        <Descriptions bordered size="small" column={2} style={{ marginBottom: 16 }}>
          <Descriptions.Item label="Nhân viên">{detail?.ten_nhan_vien}</Descriptions.Item>
          <Descriptions.Item label="P3 tối đa">{money(detail?.luong_p3_toi_da_snapshot)} VND</Descriptions.Item>
        </Descriptions>
        <Form form={scoreForm} layout="vertical" onFinish={submitScore}>
          <Form.List name="tieu_chi">
            {(fields) => (
              <Table
                rowKey="key"
                pagination={false}
                dataSource={fields}
                columns={[
                  { title: "KPI", render: (_, _field: any, index) => detail?.chi_tiet?.[index]?.ten_kpi_snapshot || "--" },
                  { title: "Trọng số", render: (_, _field: any, index) => `${detail?.chi_tiet?.[index]?.trong_so_snapshot || 0}%` },
                  { title: "Target", render: (_, _field: any, index) => detail?.chi_tiet?.[index]?.diem_target || 0 },
                  {
                    title: "Điểm đạt",
                    render: (_, field: any) => (
                      <>
                        <Form.Item name={[field.name, "id"]} hidden><Input /></Form.Item>
                        <Form.Item name={[field.name, "diem_dat"]} rules={[{ required: true, message: "Nhập điểm" }]} style={{ marginBottom: 0 }}>
                          <InputNumber min={0} style={{ width: "100%" }} />
                        </Form.Item>
                      </>
                    ),
                  },
                  {
                    title: "Ghi chú",
                    render: (_, field: any) => (
                      <Form.Item name={[field.name, "ghi_chu"]} style={{ marginBottom: 0 }}>
                        <Input />
                      </Form.Item>
                    ),
                  },
                ]}
              />
            )}
          </Form.List>
        </Form>
      </FormModalLayout>

      <FormModalLayout open={Boolean(feedbackTarget)} setOpen={(next) => !next && setFeedbackTarget(null)} isDark={isDark} title="Xử lý phản hồi KPI" width={640} loading={saving} onSubmit={() => feedbackForm.submit()} submitText="Lưu xử lý">
        <Form form={feedbackForm} layout="vertical" onFinish={resolveFeedback} initialValues={{ trang_thai: "RESOLVED" }}>
          <Form.Item name="trang_thai" label="Kết quả" rules={[{ required: true }]}>
            <Select options={[{ value: "RESOLVED", label: "RESOLVED" }, { value: "REJECTED", label: "REJECTED" }]} />
          </Form.Item>
          <Form.Item name="phan_hoi_quan_ly" label="Phản hồi quản lý" rules={[{ required: true, message: "Nhập phản hồi" }]}>
            <Input.TextArea rows={4} />
          </Form.Item>
        </Form>
      </FormModalLayout>
    </div>
  );
}

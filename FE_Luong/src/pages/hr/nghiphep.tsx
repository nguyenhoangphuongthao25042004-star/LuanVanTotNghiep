import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  EyeOutlined,
  FieldTimeOutlined,
  PlusOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import {
  Button,
  Card,
  Col,
  DatePicker,
  Descriptions,
  Empty,
  Form,
  Input,
  InputNumber,
  Progress,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tabs,
  Tag,
  Typography,
  message,
} from "antd";
import { useEffect, useMemo, useState } from "react";
import FormModalLayout from "../../components/common/bocucmodalbieumau";
import { useAuth } from "../../context/xacthuccontext";
import { useTheme } from "../../context/giaodiencontext";
import { GetData_NhanVien } from "../../services/api.service";
import { getNghiPhepNamReport } from "../../services/api.baocaonhansu";
import { LeaveAPI } from "../../services/api.nghiphep";
import type { LeaveStatus } from "../../services/api.nghiphep";

const { Title, Text } = Typography;

const statusMap: Record<string, { text: string; color: string }> = {
  CHO_DUYET: { text: "Chờ duyệt", color: "gold" },
  DA_DUYET: { text: "Đã duyệt", color: "green" },
  TU_CHOI: { text: "Từ chối", color: "red" },
  HUY: { text: "Đã hủy", color: "default" },
};

const formatDate = (value?: string) => {
  if (!value) return "--";
  if (value.includes("/")) return value;
  return new Date(value).toLocaleDateString("vi-VN");
};

const numberValue = (value: any) => Number(value || 0);

export default function HRNghiPhepPage() {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const [reportForm] = Form.useForm();
  const [decisionForm] = Form.useForm();
  const [createForm] = Form.useForm();
  const [reportItems, setReportItems] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>({});
  const [requests, setRequests] = useState<any[]>([]);
  const [leaveTypes, setLeaveTypes] = useState<any[]>([]);
  const [leaveTargets, setLeaveTargets] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loadingReport, setLoadingReport] = useState(false);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("CHO_DUYET");
  const [typeFilter, setTypeFilter] = useState<string>("");
  const [keyword, setKeyword] = useState("");
  const [selected, setSelected] = useState<any>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [action, setAction] = useState<"view" | "approve" | "reject">("view");
  const [messageApi, contextHolder] = message.useMessage();

  const colors = {
    bg: isDark ? "#020617" : "#f6f8fb",
    card: isDark ? "#0f172a" : "#ffffff",
    soft: isDark ? "#111827" : "#f8fafc",
    text: isDark ? "#f8fafc" : "#0f172a",
    sub: isDark ? "#94a3b8" : "#64748b",
    border: isDark ? "rgba(148,163,184,0.18)" : "#e2e8f0",
  };

  const fetchReport = async () => {
    setLoadingReport(true);
    try {
      const res = await getNghiPhepNamReport(reportForm.getFieldsValue());
      setReportItems(res.data?.data?.items || []);
      setSummary(res.data?.data?.summary || {});
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tải được dữ liệu hạn mức nghỉ phép");
    } finally {
      setLoadingReport(false);
    }
  };

  const fetchRequests = async () => {
    setLoadingRequests(true);
    try {
      const params = {
        ...(statusFilter ? { trang_thai: statusFilter as LeaveStatus } : {}),
        ...(typeFilter ? { id_loai_nghi: typeFilter } : {}),
      };
      const [requestRes, typeRes, targetRes, employeeRes] = await Promise.all([
        LeaveAPI.listManageLeaveRequests(params),
        LeaveAPI.listLeaveTypes(),
        LeaveAPI.listLeaveTargets(),
        GetData_NhanVien(),
      ]);
      setRequests(requestRes.data?.data || []);
      setLeaveTypes(typeRes.data?.data || []);
      setLeaveTargets(targetRes.data?.data || []);
      setEmployees(employeeRes.data?.data || []);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tải được danh sách đơn nghỉ phép");
    } finally {
      setLoadingRequests(false);
    }
  };

  useEffect(() => {
    reportForm.setFieldsValue({ nam: new Date().getFullYear() });
    void fetchReport();
    void fetchRequests();
  }, []);

  useEffect(() => {
    void fetchRequests();
  }, [statusFilter, typeFilter]);

  const filteredRequests = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return requests;
    return requests.filter((item) =>
      [
        item.id_don_nghi,
        item.nhan_vien?.ho_ten,
        item.nhan_vien?.cccd,
        item.loai_nghi_phep?.ten_loai,
        item.loai_nghi_phep?.ma_loai,
        item.doi_tuong_nghi_phep?.ten_doi_tuong,
        item.ly_do,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q)),
    );
  }, [requests, keyword]);

  const requestStats = useMemo(
    () => ({
      pending: requests.filter((item) => item.trang_thai === "CHO_DUYET").length,
      approved: requests.filter((item) => item.trang_thai === "DA_DUYET").length,
      rejected: requests.filter((item) => item.trang_thai === "TU_CHOI").length,
    }),
    [requests],
  );

  const typeOptions = leaveTypes.map((item) => ({
    value: item.id_loai_nghi,
    label: `${item.ten_loai}${item.ma_loai ? ` (${item.ma_loai})` : ""}`,
  }));
  const selectedCreateType = Form.useWatch("id_loai_nghi", createForm);
  const createTargetOptions = leaveTargets
    .filter((item) => !selectedCreateType || item.id_loai_nghi === selectedCreateType)
    .map((item) => ({
      value: item.id_doi_tuong_nghi,
      label: item.ten_doi_tuong,
    }));

  const submitCreateOnBehalf = async (values: any) => {
    setSaving(true);
    try {
      await LeaveAPI.createLeaveOnBehalf({
        cccd_nv: values.cccd_nv,
        id_loai_nghi: values.id_loai_nghi,
        id_doi_tuong_nghi: values.id_doi_tuong_nghi,
        tu_ngay: values.thoi_gian[0].format("DD/MM/YYYY"),
        den_ngay: values.thoi_gian[1].format("DD/MM/YYYY"),
        loai_ly_do: values.loai_ly_do,
        ly_do: values.ly_do,
        ly_do_tao_thay: values.ly_do_tao_thay,
      });
      messageApi.success("Đã tạo đơn nghỉ thay cho nhân viên");
      setCreateOpen(false);
      createForm.resetFields();
      await Promise.all([fetchRequests(), fetchReport()]);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tạo được đơn nghỉ thay");
    } finally {
      setSaving(false);
    }
  };

  const selectedQuota = useMemo(() => {
    if (!selected) return null;
    const cccd = selected.nhan_vien?.cccd;
    const leaveTypeId = selected.loai_nghi_phep?.id_loai_nghi;
    return (
      reportItems.find(
        (item) =>
          item.nhan_vien?.cccd === cccd &&
          item.loai_nghi_phep?.id_loai_nghi === leaveTypeId,
      ) || null
    );
  }, [reportItems, selected]);

  const quotaPreview = useMemo(() => {
    if (!selectedQuota || !selected) return null;
    const allowed = numberValue(selectedQuota.so_ngay_duoc_nghi);
    const used = numberValue(selectedQuota.so_ngay_da_nghi);
    const remaining = numberValue(selectedQuota.so_ngay_con_lai);
    const requested = numberValue(selected.so_ngay_yeu_cau);
    const approved = selected.trang_thai === "DA_DUYET";
    const willUse = approved ? used : used + requested;
    const willRemain = approved ? remaining : remaining - requested;
    const percent = allowed > 0 ? Math.min(100, Math.round((willUse / allowed) * 100)) : 0;
    return { allowed, used, remaining, requested, willUse, willRemain, percent };
  }, [selectedQuota, selected]);

  const openDecision = async (record: any, nextAction: "view" | "approve" | "reject") => {
    setAction(nextAction);
    decisionForm.resetFields();
    decisionForm.setFieldsValue({ nguoi_duyet: user?.cccd });
    try {
      const res = await LeaveAPI.getManageLeaveDetail(record.id_don_nghi);
      setSelected(res.data?.data || record);
    } catch {
      setSelected(record);
    }
  };

  const submitDecision = async (values: any) => {
    if (!selected || action === "view") return;
    setSaving(true);
    try {
      const payload = {
        nguoi_duyet: values.nguoi_duyet || user?.cccd,
        ghi_chu_duyet: values.ghi_chu_duyet,
      };
      if (action === "approve") {
        await LeaveAPI.approveLeaveRequest(selected.id_don_nghi, payload);
        messageApi.success("Đã duyệt đơn nghỉ phép");
      } else {
        await LeaveAPI.rejectLeaveRequest(selected.id_don_nghi, payload);
        messageApi.success("Đã từ chối đơn nghỉ phép");
      }
      setSelected(null);
      await Promise.all([fetchRequests(), fetchReport()]);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không cập nhật được đơn nghỉ phép");
    } finally {
      setSaving(false);
    }
  };

  const modalTitle =
    action === "approve" ? "Duyệt đơn nghỉ phép" : action === "reject" ? "Từ chối đơn nghỉ phép" : "Chi tiết đơn nghỉ phép";

  return (
    <div style={{ minHeight: "100vh", background: colors.bg, padding: 24 }}>
      {contextHolder}
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <Card style={{ borderRadius: 24, background: colors.card, borderColor: colors.border }}>
          <Row justify="space-between" align="middle" gutter={[16, 16]}>
            <Col>
              <Space size={16}>
                <div style={{ width: 58, height: 58, borderRadius: 18, display: "grid", placeItems: "center", background: "linear-gradient(135deg,#22c55e,#14b8a6)", color: "#fff", fontSize: 24 }}>
                  <FieldTimeOutlined />
                </div>
                <Space direction="vertical" size={2}>
                  <Title level={3} style={{ margin: 0, color: colors.text }}>Quản lý nghỉ phép</Title>
                  <Text style={{ color: colors.sub }}>Theo dõi hạn mức năm và duyệt đơn nghỉ phép theo đúng API quản lý mới của BE.</Text>
                </Space>
              </Space>
            </Col>
            <Col>
              <Space wrap>
                <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateOpen(true)} style={{ borderRadius: 14 }}>
                  Tạo đơn thay
                </Button>
                <Button icon={<ReloadOutlined />} onClick={() => { void fetchReport(); void fetchRequests(); }} style={{ borderRadius: 14 }}>Tải lại</Button>
              </Space>
            </Col>
          </Row>
        </Card>

        <Tabs
          items={[
            {
              key: "requests",
              label: "Duyệt đơn nghỉ phép",
              children: (
                <Space direction="vertical" size={16} style={{ width: "100%" }}>
                  <Row gutter={[16, 16]}>
                    <Col xs={24} md={8}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="Chờ duyệt" value={requestStats.pending} /></Card></Col>
                    <Col xs={24} md={8}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="Đã duyệt" value={requestStats.approved} /></Card></Col>
                    <Col xs={24} md={8}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="Từ chối" value={requestStats.rejected} /></Card></Col>
                  </Row>

                  <Card style={{ borderRadius: 24, background: colors.card, borderColor: colors.border }}>
                    <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
                      <Col xs={24} md={8}>
                        <Input.Search allowClear placeholder="Tìm nhân viên, CCCD, mã đơn..." onSearch={setKeyword} onChange={(event) => setKeyword(event.target.value)} />
                      </Col>
                      <Col xs={24} md={8}>
                        <Select
                          allowClear
                          showSearch
                          placeholder="Lọc theo loại nghỉ"
                          value={typeFilter || undefined}
                          onChange={(value) => setTypeFilter(value || "")}
                          options={typeOptions}
                          style={{ width: "100%" }}
                          filterOption={(input, option) => String(option?.label || "").toLowerCase().includes(input.toLowerCase())}
                        />
                      </Col>
                      <Col xs={24} md={8}>
                        <Select
                          value={statusFilter}
                          onChange={setStatusFilter}
                          style={{ width: "100%" }}
                          options={[
                            { value: "", label: "Tất cả trạng thái" },
                            { value: "CHO_DUYET", label: "Chờ duyệt" },
                            { value: "DA_DUYET", label: "Đã duyệt" },
                            { value: "TU_CHOI", label: "Từ chối" },
                            { value: "HUY", label: "Đã hủy" },
                          ]}
                        />
                      </Col>
                    </Row>

                    <Table
                      rowKey="id_don_nghi"
                      loading={loadingRequests}
                      dataSource={filteredRequests}
                      locale={{ emptyText: <Empty description="Không có đơn nghỉ phép" /> }}
                      scroll={{ x: 1200 }}
                      columns={[
                        {
                          title: "Mã đơn",
                          dataIndex: "id_don_nghi",
                          render: (value, record) => (
                            <Space direction="vertical" size={2}>
                              <Text>{value}</Text>
                              {record.tao_thay ? <Tag color="purple">HR tạo thay</Tag> : null}
                            </Space>
                          ),
                        },
                        { title: "Nhân viên", render: (_, r) => r.nhan_vien?.ho_ten || "--" },
                        { title: "CCCD", render: (_, r) => r.nhan_vien?.cccd || "--" },
                        { title: "Loại nghỉ", render: (_, r) => r.loai_nghi_phep?.ten_loai || "--" },
                        { title: "Đối tượng", render: (_, r) => r.doi_tuong_nghi_phep?.ten_doi_tuong || "Thường" },
                        { title: "Từ ngày", dataIndex: "tu_ngay", render: formatDate },
                        { title: "Đến ngày", dataIndex: "den_ngay", render: formatDate },
                        { title: "Số ngày", dataIndex: "so_ngay_yeu_cau" },
                        {
                          title: "Trạng thái",
                          dataIndex: "trang_thai",
                          render: (value: string) => <Tag color={statusMap[value]?.color}>{statusMap[value]?.text || value}</Tag>,
                        },
                        {
                          title: "Thao tác",
                          fixed: "right",
                          render: (_, record) => (
                            <Space>
                              <Button icon={<EyeOutlined />} onClick={() => openDecision(record, "view")} style={{ borderRadius: 10 }}>Xem</Button>
                              {record.trang_thai === "CHO_DUYET" ? (
                                <>
                                  <Button type="primary" icon={<CheckCircleOutlined />} onClick={() => openDecision(record, "approve")} style={{ borderRadius: 10 }}>Duyệt</Button>
                                  <Button danger icon={<CloseCircleOutlined />} onClick={() => openDecision(record, "reject")} style={{ borderRadius: 10 }}>Từ chối</Button>
                                </>
                              ) : null}
                            </Space>
                          ),
                        },
                      ]}
                    />
                  </Card>
                </Space>
              ),
            },
            {
              key: "quota",
              label: "Hạn mức nghỉ năm",
              children: (
                <Space direction="vertical" size={16} style={{ width: "100%" }}>
                  <Card style={{ borderRadius: 24, background: colors.card, borderColor: colors.border }}>
                    <Row justify="space-between" align="middle" gutter={[16, 16]}>
                      <Col>
                        <Text style={{ color: colors.sub }}>Theo dõi hạn mức, số ngày đã nghỉ và còn lại của từng nhân viên.</Text>
                      </Col>
                      <Col>
                        <Form form={reportForm} layout="inline">
                          <Form.Item name="nam"><InputNumber min={1900} addonBefore="Năm" /></Form.Item>
                          <Button icon={<ReloadOutlined />} onClick={fetchReport} style={{ borderRadius: 14 }}>Tải dữ liệu</Button>
                        </Form>
                      </Col>
                    </Row>
                  </Card>

                  <Row gutter={[16, 16]}>
                    <Col xs={24} md={6}><Card style={{ borderRadius: 22, background: colors.card, borderColor: colors.border }}><Statistic title="Hạn mức" value={summary.tong_han_muc || 0} /></Card></Col>
                    <Col xs={24} md={6}><Card style={{ borderRadius: 22, background: colors.card, borderColor: colors.border }}><Statistic title="Được nghỉ" value={summary.tong_ngay_duoc_nghi || 0} /></Card></Col>
                    <Col xs={24} md={6}><Card style={{ borderRadius: 22, background: colors.card, borderColor: colors.border }}><Statistic title="Đã nghỉ" value={summary.tong_ngay_da_nghi || 0} /></Card></Col>
                    <Col xs={24} md={6}><Card style={{ borderRadius: 22, background: colors.card, borderColor: colors.border }}><Statistic title="Còn lại" value={summary.tong_ngay_con_lai || 0} /></Card></Col>
                  </Row>

                  <Card style={{ borderRadius: 24, background: colors.card, borderColor: colors.border }}>
                    <Table
                      rowKey="id_han_muc"
                      loading={loadingReport}
                      dataSource={reportItems}
                      scroll={{ x: 1000 }}
                      columns={[
                        { title: "Nhân viên", render: (_, record) => record.nhan_vien?.ho_ten || "-" },
                        { title: "CCCD", render: (_, record) => record.nhan_vien?.cccd || "-" },
                        { title: "Loại nghỉ", render: (_, record) => record.loai_nghi_phep?.ten_loai || "-" },
                        { title: "Được nghỉ", dataIndex: "so_ngay_duoc_nghi" },
                        { title: "Đã nghỉ", dataIndex: "so_ngay_da_nghi" },
                        { title: "Còn lại", dataIndex: "so_ngay_con_lai" },
                        {
                          title: "Tỷ lệ dùng",
                          render: (_, record) => {
                            const total = numberValue(record.so_ngay_duoc_nghi);
                            const used = numberValue(record.so_ngay_da_nghi);
                            const percent = total > 0 ? Math.round((used / total) * 100) : 0;
                            return <Progress percent={percent} size="small" />;
                          },
                        },
                        { title: "Ghi chú", dataIndex: "ghi_chu" },
                      ]}
                    />
                  </Card>
                </Space>
              ),
            },
          ]}
        />
      </Space>

      <FormModalLayout
        open={createOpen}
        setOpen={setCreateOpen}
        isDark={isDark}
        title="HR tạo đơn nghỉ thay"
        subtitle="Dùng khi nhân viên không thể tự gửi đơn. Hệ thống sẽ lưu người tạo và lý do tạo thay."
        submitText="Tạo đơn nghỉ"
        loading={saving}
        width={720}
        onSubmit={() => createForm.submit()}
      >
        <Form form={createForm} layout="vertical" onFinish={submitCreateOnBehalf}>
          <Row gutter={14}>
            <Col xs={24} md={12}>
              <Form.Item name="cccd_nv" label="Nhân viên" rules={[{ required: true, message: "Chọn nhân viên" }]}>
                <Select
                  showSearch
                  optionFilterProp="label"
                  placeholder="Tìm theo tên hoặc CCCD"
                  options={employees.map((item) => ({
                    value: item.cccd,
                    label: `${item.ho_ten || item.ca_nhan?.ho_ten || "Nhân viên"} - ${item.cccd}`,
                  }))}
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="id_loai_nghi" label="Loại nghỉ" rules={[{ required: true, message: "Chọn loại nghỉ" }]}>
                <Select options={typeOptions} onChange={() => createForm.setFieldValue("id_doi_tuong_nghi", undefined)} />
              </Form.Item>
            </Col>
            {createTargetOptions.length ? (
              <Col span={24}>
                <Form.Item name="id_doi_tuong_nghi" label="Đối tượng nghỉ">
                  <Select allowClear options={createTargetOptions} />
                </Form.Item>
              </Col>
            ) : null}
            <Col span={24}>
              <Form.Item name="thoi_gian" label="Thời gian nghỉ" rules={[{ required: true, message: "Chọn thời gian nghỉ" }]}>
                <DatePicker.RangePicker format="DD/MM/YYYY" style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="loai_ly_do" label="Mã lý do chi tiết">
                <Input placeholder="Nhập khi loại nghỉ yêu cầu lý do chi tiết" />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="ly_do" label="Lý do nghỉ">
                <Input.TextArea rows={3} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="ly_do_tao_thay" label="Lý do HR tạo thay" rules={[{ required: true, message: "Nhập lý do tạo thay" }]}>
                <Input.TextArea rows={3} placeholder="Ví dụ: nhân viên đang nằm viện, không thể tự thao tác" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </FormModalLayout>

      <FormModalLayout
        open={Boolean(selected)}
        setOpen={(value) => !value && setSelected(null)}
        isDark={isDark}
        title={modalTitle}
        subtitle="Thông tin đơn nghỉ và quyết định xử lý của HR."
        submitText={action === "view" ? "Đóng" : action === "approve" ? "Duyệt đơn" : "Từ chối"}
        loading={saving}
        width={760}
        onSubmit={action === "view" ? () => setSelected(null) : () => decisionForm.submit()}
        extraFooter={
          action === "view" ? null : (
            <Button onClick={() => setAction("view")} style={{ height: 48, borderRadius: 14 }}>
              Chỉ xem
            </Button>
          )
        }
      >
        {selected ? (
          <Space direction="vertical" size={16} style={{ width: "100%" }}>
            <Descriptions bordered column={1} size="small">
              <Descriptions.Item label="Mã đơn">
                <Space>
                  <Text>{selected.id_don_nghi}</Text>
                  {selected.tao_thay ? <Tag color="purple">HR tạo thay</Tag> : null}
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="Nhân viên">{selected.nhan_vien?.ho_ten || "--"} - {selected.nhan_vien?.cccd || "--"}</Descriptions.Item>
              <Descriptions.Item label="Loại nghỉ">{selected.loai_nghi_phep?.ten_loai || "--"}</Descriptions.Item>
              <Descriptions.Item label="Đối tượng">{selected.doi_tuong_nghi_phep?.ten_doi_tuong || "Thường"}</Descriptions.Item>
              <Descriptions.Item label="Thời gian">{formatDate(selected.tu_ngay)} - {formatDate(selected.den_ngay)}</Descriptions.Item>
              <Descriptions.Item label="Số ngày yêu cầu">{selected.so_ngay_yeu_cau}</Descriptions.Item>
              <Descriptions.Item label="Lý do">{selected.ly_do || "--"}</Descriptions.Item>
              {selected.tao_thay ? (
                <Descriptions.Item label="Lý do HR tạo thay">{selected.ly_do_tao_thay || "--"}</Descriptions.Item>
              ) : null}
              <Descriptions.Item label="Trạng thái">
                <Tag color={statusMap[selected.trang_thai]?.color}>{statusMap[selected.trang_thai]?.text || selected.trang_thai}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Ghi chú duyệt">{selected.ghi_chu_duyet || "--"}</Descriptions.Item>
            </Descriptions>

            {quotaPreview ? (
              <Card size="small" style={{ background: colors.soft, borderColor: colors.border }}>
                <Row gutter={[16, 12]} align="middle">
                  <Col xs={24} md={8}>
                    <Text type="secondary">Hạn mức nhân viên</Text>
                    <Title level={4} style={{ margin: "4px 0 0", color: colors.text }}>
                      {quotaPreview.allowed} ngày được phép
                    </Title>
                  </Col>
                  <Col xs={24} md={10}>
                    <Progress percent={quotaPreview.percent} size="small" status={quotaPreview.willRemain < 0 ? "exception" : "normal"} />
                    <Text style={{ color: colors.sub }}>
                      Đã nghỉ {quotaPreview.used} ngày, còn {quotaPreview.remaining} ngày
                    </Text>
                  </Col>
                  <Col xs={24} md={6}>
                    <Space direction="vertical" size={4}>
                      <Tag color={quotaPreview.willRemain < 0 ? "red" : "green"}>
                        {quotaPreview.willRemain < 0 ? "Có nguy cơ vượt phép" : "Trong hạn mức"}
                      </Tag>
                      <Text type="secondary">
                        Sau đơn này: {quotaPreview.willRemain} ngày còn lại
                      </Text>
                    </Space>
                  </Col>
                </Row>
              </Card>
            ) : (
              <Card size="small" style={{ background: colors.soft, borderColor: colors.border }}>
                <Text type="secondary">
                  Chưa tìm thấy hạn mức năm của nhân viên cho loại nghỉ này. Nếu đây là nghỉ theo đối tượng đặc biệt, BE sẽ kiểm theo chính sách riêng khi duyệt.
                </Text>
              </Card>
            )}

            {action !== "view" ? (
              <Form form={decisionForm} layout="vertical" onFinish={submitDecision}>
                <Form.Item name="nguoi_duyet" label="CCCD người duyệt">
                  <Input placeholder="Tự lấy từ token nếu bỏ trống" />
                </Form.Item>
                <Form.Item name="ghi_chu_duyet" label="Ghi chú">
                  <Input.TextArea rows={4} placeholder="Nhập ghi chú duyệt/từ chối" />
                </Form.Item>
              </Form>
            ) : null}
          </Space>
        ) : null}
      </FormModalLayout>
    </div>
  );
}

import {
  Alert,
  Button,
  Card,
  Col,
  DatePicker,
  Descriptions,
  Empty,
  Form,
  Input,
  InputNumber,
  Modal,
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
import { CheckCircleOutlined, EyeOutlined, ReloadOutlined } from "@ant-design/icons";
import { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import { useTheme } from "../../context/giaodiencontext";
import { PersonnelDecisionAPI } from "../../services/api.quyetdinhnhansu";
import { GetData_NhanVien } from "../../services/api.service";

const { Title, Text } = Typography;

const decisionTypes = [
  { value: "NANG_BAC_LUONG", label: "Nâng bậc lương" },
  { value: "HA_BAC_LUONG", label: "Hạ bậc lương" },
  { value: "THANG_CHUC", label: "Thăng chức" },
  { value: "THUYEN_CHUYEN", label: "Thuyên chuyển công tác" },
  { value: "BO_NHIEM", label: "Bổ nhiệm" },
  { value: "MIEN_NHIEM", label: "Miễn nhiệm" },
  { value: "KHAC", label: "Quyết định khác" },
];

const statusText: Record<string, string> = {
  CHO_HIEU_LUC: "Chờ hiệu lực",
  DA_AP_DUNG: "Đã áp dụng",
  LOI_AP_DUNG: "Lỗi áp dụng",
};

const statusColor: Record<string, string> = {
  CHO_HIEU_LUC: "orange",
  DA_AP_DUNG: "green",
  LOI_AP_DUNG: "red",
};

const salaryDecisionTypes = ["NANG_BAC_LUONG", "HA_BAC_LUONG"];
const positionDecisionTypes = ["THANG_CHUC", "BO_NHIEM", "MIEN_NHIEM"];

const statusTag = (value: string) => <Tag color={statusColor[value] || "default"}>{statusText[value] || value || "--"}</Tag>;
const formatDate = (value?: string) => (value ? dayjs(value).format("DD/MM/YYYY") : "--");
const formatMoney = (value: any) => `${Number(value || 0).toLocaleString("vi-VN")} VND`;
const parseStoredValue = (value: any) => {
  if (!value) return null;
  if (typeof value === "object") return value;
  try {
    return JSON.parse(value);
  } catch {
    return { noi_dung: String(value) };
  }
};
const valueSummary = (value: any) => {
  const data = parseStoredValue(value);
  if (!data) return "--";
  const parts = [
    data.bac ? `Bậc ${data.bac}` : null,
    data.luong ? `Lương ${formatMoney(data.luong)}` : null,
    data.ten_chuc_vu ? `Chức vụ ${data.ten_chuc_vu}` : null,
    data.ten_pb ? `Phòng ban ${data.ten_pb}` : null,
    data.noi_dung ? String(data.noi_dung) : null,
    data.id_bang_luong_cv ? `Mã bậc ${data.id_bang_luong_cv}` : null,
    data.id_chuc_vu && !data.ten_chuc_vu ? `Mã chức vụ ${data.id_chuc_vu}` : null,
    data.id_pb && !data.ten_pb ? `Mã phòng ban ${data.id_pb}` : null,
  ].filter(Boolean);
  return parts.length ? parts.join(" | ") : JSON.stringify(data);
};
const valueDetail = (value: any) => {
  const data = parseStoredValue(value);
  if (!data) return "--";
  const entries = Object.entries(data);
  if (!entries.length) return "--";
  return (
    <Space wrap size={[6, 6]}>
      {entries.map(([key, raw]) => (
        <Tag key={key}>{key}: {key === "luong" ? formatMoney(raw) : String(raw ?? "--")}</Tag>
      ))}
    </Space>
  );
};

const HRPersonnelDecisionPage = () => {
  const { isDark } = useTheme();
  const [form] = Form.useForm();
  const decisionType = Form.useWatch("loai_quyet_dinh", form);
  const selectedEmployee = Form.useWatch("cccd_nv", form);
  const effectiveDate = Form.useWatch("ngay_hieu_luc", form);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [decisions, setDecisions] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [decisionOptions, setDecisionOptions] = useState<any>(null);
  const [optionsLoading, setOptionsLoading] = useState(false);
  const [filters, setFilters] = useState<any>({});
  const [preview, setPreview] = useState<any>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [pendingPayload, setPendingPayload] = useState<any>(null);
  const [detail, setDetail] = useState<any>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
    text: isDark ? "#f8fafc" : "#111827",
    sub: isDark ? "#94a3b8" : "#64748b",
  };

  const employeeOptions = employees.map((item: any) => ({
    value: item.cccd,
    label: `${item.ho_ten || item.ten_nhan_vien || item.cccd} - ${item.cccd}`,
  }));
  const departmentOptions = (decisionOptions?.phong_ban_hop_le || []).map((item: any) => ({ value: item.id_pb, label: `${item.ten_pb} (${item.id_pb})` }));
  const positionOptions = (decisionOptions?.chuc_vu_hop_le || []).map((item: any) => ({ value: item.id_chuc_vu, label: `${item.ten_chuc_vu} (${item.id_chuc_vu})` }));
  const salaryBandOptions = (decisionOptions?.bac_luong_hop_le || []).map((item: any) => ({
    value: item.id_bang_luong_cv,
    label: `Bậc ${item.bac} - ${Number(item.luong || 0).toLocaleString("vi-VN")} VND (${item.id_bang_luong_cv})`,
  }));

  const stats = useMemo(
    () => ({
      total: decisions.length,
      pending: decisions.filter((item) => item.trang_thai === "CHO_HIEU_LUC").length,
      applied: decisions.filter((item) => item.trang_thai === "DA_AP_DUNG").length,
      failed: decisions.filter((item) => item.trang_thai === "LOI_AP_DUNG").length,
    }),
    [decisions],
  );

  const currentEmployeeDateTypeConflict = useMemo(() => {
    if (!selectedEmployee || !decisionType || !effectiveDate) return null;
    const dateKey = dayjs(effectiveDate).format("YYYY-MM-DD");
    return decisions.find(
      (item) =>
        item.cccd_nv === selectedEmployee &&
        item.loai_quyet_dinh === decisionType &&
        dayjs(item.ngay_hieu_luc).format("YYYY-MM-DD") === dateKey &&
        ["CHO_HIEU_LUC", "DA_AP_DUNG"].includes(item.trang_thai),
    );
  }, [decisions, selectedEmployee, decisionType, effectiveDate]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [decisionRes, historyRes, employeeRes] = await Promise.all([
        PersonnelDecisionAPI.getAll(filters),
        PersonnelDecisionAPI.getHistory(),
        GetData_NhanVien(),
      ]);
      setDecisions(decisionRes.data.data || []);
      setHistory(historyRes.data.data || []);
      setEmployees(employeeRes.data.data || []);
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Không tải được quyết định nhân sự");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (!selectedEmployee) {
      setDecisionOptions(null);
      return;
    }

    setOptionsLoading(true);
    PersonnelDecisionAPI.getOptions(selectedEmployee, decisionType ? { loai_quyet_dinh: decisionType } : undefined)
      .then((res) => setDecisionOptions(res.data.data || null))
      .catch((error) => {
        setDecisionOptions(null);
        message.error(error?.response?.data?.message || "Không tải được tùy chọn quyết định cho nhân viên");
      })
      .finally(() => setOptionsLoading(false));
  }, [selectedEmployee, decisionType]);

  useEffect(() => {
    form.setFieldsValue({
      id_bang_luong_cv: undefined,
      bac: undefined,
      id_chuc_vu: undefined,
      id_pb: undefined,
      noi_dung: undefined,
    });
  }, [decisionType]);

  const buildDirectRow = (values: any) => ({
    so_quyet_dinh: values.so_quyet_dinh,
    cccd_nv: values.cccd_nv,
    loai_quyet_dinh: values.loai_quyet_dinh,
    ngay_hieu_luc: values.ngay_hieu_luc?.format("YYYY-MM-DD"),
    id_bang_luong_cv: values.id_bang_luong_cv,
    bac: values.bac,
    id_chuc_vu: values.id_chuc_vu,
    id_pb: values.id_pb,
    noi_dung: values.noi_dung,
    ly_do: values.ly_do,
    nguoi_ky: values.nguoi_ky,
  });

  const openPreview = async (payload: any) => {
    if (currentEmployeeDateTypeConflict) {
      message.warning(`Nhân viên đã có quyết định ${currentEmployeeDateTypeConflict.so_quyet_dinh} cùng loại trong ngày hiệu lực này`);
      return;
    }
    setSaving(true);
    try {
      const res = await PersonnelDecisionAPI.preview(payload);
      setPendingPayload(payload);
      setPreview(res.data.data);
      setPreviewOpen(true);
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Không preview được quyết định");
    } finally {
      setSaving(false);
    }
  };

  const submitForm = (values: any) => {
    if (salaryDecisionTypes.includes(values.loai_quyet_dinh) && !values.id_bang_luong_cv && !values.bac) {
      message.warning("Chọn bậc lương mới hoặc nhập số bậc sau điều chỉnh");
      return;
    }
    openPreview({ decisions: [buildDirectRow(values)] });
  };

  const confirmCreate = async () => {
    setSaving(true);
    try {
      await PersonnelDecisionAPI.create(pendingPayload);
      message.success("Đã ghi nhận quyết định ở trạng thái Chờ hiệu lực");
      setPreviewOpen(false);
      setPendingPayload(null);
      form.resetFields();
      await fetchData();
    } catch (error: any) {
      const responsePreview = error?.response?.data?.preview;
      if (responsePreview) setPreview(responsePreview);
      message.error(error?.response?.data?.message || "Không ghi nhận được quyết định");
    } finally {
      setSaving(false);
    }
  };

  const applyDue = async () => {
    setSaving(true);
    try {
      const res = await PersonnelDecisionAPI.applyDue();
      const data = res.data.data;
      message.success(`Đã áp dụng ${data?.so_quyet_dinh_da_ap_dung || 0}/${data?.so_quyet_dinh_den_han || 0} quyết định đến hạn`);
      await fetchData();
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Không áp dụng được quyết định đến hạn");
    } finally {
      setSaving(false);
    }
  };

  const openDetail = async (record: any) => {
    setLoading(true);
    try {
      const res = await PersonnelDecisionAPI.getDetail(record.id || record.so_quyet_dinh);
      setDetail(res.data.data);
      setDetailOpen(true);
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Không tải được chi tiết quyết định");
    } finally {
      setLoading(false);
    }
  };

  const renderDecisionValueInput = () => {
    if (salaryDecisionTypes.includes(decisionType)) {
      return (
        <>
          <Col xs={24} md={12}>
            <Form.Item name="id_bang_luong_cv" label="Bậc lương mới">
              <Select allowClear showSearch loading={optionsLoading} options={salaryBandOptions} optionFilterProp="label" placeholder="Chọn bậc lương hợp lệ theo chức vụ hiện tại" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name="bac" label="Hoặc nhập số bậc">
              <InputNumber min={1} style={{ width: "100%" }} placeholder="Dùng khi không chọn ID bậc lương" />
            </Form.Item>
          </Col>
        </>
      );
    }
    if (positionDecisionTypes.includes(decisionType)) {
      return (
        <Col xs={24} md={12}>
          <Form.Item name="id_chuc_vu" label="Chức vụ mới" rules={[{ required: true, message: "Chọn chức vụ mới" }]}>
            <Select showSearch loading={optionsLoading} options={positionOptions} optionFilterProp="label" placeholder="Chọn chức vụ mới" />
          </Form.Item>
        </Col>
      );
    }
    if (decisionType === "THUYEN_CHUYEN") {
      return (
        <Col xs={24} md={12}>
          <Form.Item name="id_pb" label="Phòng ban/đơn vị mới" rules={[{ required: true, message: "Chọn phòng ban mới" }]}>
            <Select showSearch loading={optionsLoading} options={departmentOptions} optionFilterProp="label" placeholder="Chọn phòng ban mới" />
          </Form.Item>
        </Col>
      );
    }
    if (decisionType === "KHAC") {
      return (
        <Col span={24}>
          <Form.Item name="noi_dung" label="Nội dung quyết định" rules={[{ required: true, message: "Nhập nội dung quyết định" }]}>
            <Input.TextArea rows={3} />
          </Form.Item>
        </Col>
      );
    }
    return null;
  };

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <Card style={{ borderRadius: 8, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Row justify="space-between" align="middle" gutter={[16, 16]}>
            <Col>
              <Title level={3} style={{ margin: 0, color: colors.text }}>Quản lý quyết định nhân sự</Title>
              <Text style={{ color: colors.sub }}>
                Ghi nhận quyết định đã được phê duyệt bên ngoài, theo dõi ngày hiệu lực và lịch sử cập nhật nhân sự.
              </Text>
            </Col>
            <Col>
              <Space wrap>
                <Button icon={<ReloadOutlined />} onClick={fetchData}>Tải lại</Button>
                <Button type="primary" icon={<CheckCircleOutlined />} loading={saving} onClick={applyDue}>Áp dụng đến hạn</Button>
              </Space>
            </Col>
          </Row>
        </Card>

        <Row gutter={[16, 16]}>
          <Col xs={24} md={6}><Card style={{ borderRadius: 8, background: colors.card }}><Statistic title="Tổng quyết định" value={stats.total} /></Card></Col>
          <Col xs={24} md={6}><Card style={{ borderRadius: 8, background: colors.card }}><Statistic title="Chờ hiệu lực" value={stats.pending} /></Card></Col>
          <Col xs={24} md={6}><Card style={{ borderRadius: 8, background: colors.card }}><Statistic title="Đã áp dụng" value={stats.applied} /></Card></Col>
          <Col xs={24} md={6}><Card style={{ borderRadius: 8, background: colors.card }}><Statistic title="Lỗi áp dụng" value={stats.failed} /></Card></Col>
        </Row>

        <Alert
          type="info"
          showIcon
          message="Hệ thống không tham gia phê duyệt quyết định"
              description="HR chỉ nhập trực tiếp quyết định đã có hiệu lực pháp lý/quản trị bên ngoài hệ thống. Quyết định mới được ghi nhận ở trạng thái Chờ hiệu lực; đến ngày hiệu lực scheduler hoặc nút áp dụng đến hạn sẽ cập nhật bậc lương, chức vụ, phòng ban và lưu lịch sử."
        />

        <Alert
          type="warning"
          showIcon
          message="Không dùng quyết định nhân sự để điều chỉnh mức lương của cả bậc/chức danh"
          description="Nếu doanh nghiệp chỉ thay đổi số tiền của một bậc lương hoặc chức danh mà nhân viên không đổi bậc, HR cập nhật ở chức năng thang bảng lương P1. Quyết định nhân sự chỉ dùng khi nhân viên đổi bậc, chức vụ, phòng ban hoặc nội dung hồ sơ."
        />

        <Card title="Nhập trực tiếp quyết định" style={{ borderRadius: 8, background: colors.card, borderColor: colors.border }}>
          {decisionOptions?.nhan_vien ? (
            <Descriptions bordered size="small" column={3} style={{ marginBottom: 16 }}>
              <Descriptions.Item label="Nhân viên">{decisionOptions.nhan_vien.ho_ten}</Descriptions.Item>
              <Descriptions.Item label="Chức vụ hiện tại">{decisionOptions.nhan_vien.chuc_vu_hien_tai?.ten_chuc_vu || "--"}</Descriptions.Item>
              <Descriptions.Item label="Phòng ban hiện tại">{decisionOptions.nhan_vien.phong_ban_hien_tai?.ten_pb || "--"}</Descriptions.Item>
              <Descriptions.Item label="Bậc lương hiện tại">{decisionOptions.nhan_vien.bac_luong_hien_tai?.bac || "--"}</Descriptions.Item>
              <Descriptions.Item label="Lương hiện tại">{Number(decisionOptions.nhan_vien.bac_luong_hien_tai?.luong || 0).toLocaleString("vi-VN")} VND</Descriptions.Item>
              <Descriptions.Item label="Quy tắc cùng ngày">Khác loại được ghi nhận, trùng loại bị chặn</Descriptions.Item>
            </Descriptions>
          ) : null}
          {currentEmployeeDateTypeConflict ? (
            <Alert
              type="error"
              showIcon
              style={{ marginBottom: 16 }}
              message="Không thể ghi nhận quyết định trùng loại trong cùng ngày hiệu lực"
              description={`Nhân viên đã có quyết định ${currentEmployeeDateTypeConflict.so_quyet_dinh} cùng loại ${decisionType} vào ngày ${formatDate(currentEmployeeDateTypeConflict.ngay_hieu_luc)}.`}
            />
          ) : selectedEmployee && decisionType && effectiveDate ? (
            <Alert
              type="success"
              showIcon
              style={{ marginBottom: 16 }}
              message="Có thể ghi nhận"
              description="Nếu nhân viên có quyết định khác loại trong cùng ngày hiệu lực thì hệ thống vẫn cho phép."
            />
          ) : null}
          <Form form={form} layout="vertical" onFinish={submitForm}>
            <Row gutter={16}>
              <Col xs={24} md={8}><Form.Item name="so_quyet_dinh" label="Số quyết định" rules={[{ required: true, message: "Nhập số quyết định" }]}><Input /></Form.Item></Col>
              <Col xs={24} md={8}><Form.Item name="cccd_nv" label="Nhân viên áp dụng" rules={[{ required: true, message: "Chọn nhân viên" }]}><Select showSearch options={employeeOptions} optionFilterProp="label" /></Form.Item></Col>
              <Col xs={24} md={8}><Form.Item name="loai_quyet_dinh" label="Loại quyết định" rules={[{ required: true, message: "Chọn loại quyết định" }]}><Select options={decisionTypes} /></Form.Item></Col>
              {renderDecisionValueInput()}
              <Col xs={24} md={12}><Form.Item name="ngay_hieu_luc" label="Ngày hiệu lực" rules={[{ required: true, message: "Chọn ngày hiệu lực" }]}><DatePicker style={{ width: "100%" }} /></Form.Item></Col>
              <Col xs={24} md={12}><Form.Item name="nguoi_ky" label="Người ký"><Input placeholder="Người ký quyết định ngoài hệ thống" /></Form.Item></Col>
              <Col span={24}><Form.Item name="ly_do" label="Lý do thực hiện"><Input.TextArea rows={2} /></Form.Item></Col>
            </Row>
            <Button type="primary" htmlType="submit" loading={saving} disabled={!!currentEmployeeDateTypeConflict}>
              Kiểm tra trước khi ghi nhận
            </Button>
          </Form>
        </Card>

        <Card style={{ borderRadius: 8, background: colors.card, borderColor: colors.border }}>
          <Row gutter={[12, 12]} align="middle">
            <Col xs={24} md={6}>
              <Select allowClear placeholder="Trạng thái" value={filters.trang_thai} onChange={(v) => setFilters((p: any) => ({ ...p, trang_thai: v }))} options={[
                { value: "CHO_HIEU_LUC", label: "Chờ hiệu lực" },
                { value: "DA_AP_DUNG", label: "Đã áp dụng" },
                { value: "LOI_AP_DUNG", label: "Lỗi áp dụng" },
              ]} style={{ width: "100%" }} />
            </Col>
            <Col xs={24} md={6}>
              <Select allowClear placeholder="Loại quyết định" value={filters.loai_quyet_dinh} onChange={(v) => setFilters((p: any) => ({ ...p, loai_quyet_dinh: v }))} options={decisionTypes} style={{ width: "100%" }} />
            </Col>
            <Col xs={24} md={6}>
              <Select allowClear showSearch placeholder="Nhân viên" value={filters.cccd_nv} onChange={(v) => setFilters((p: any) => ({ ...p, cccd_nv: v }))} options={employeeOptions} optionFilterProp="label" style={{ width: "100%" }} />
            </Col>
            <Col xs={24} md={6}>
              <Button block icon={<ReloadOutlined />} onClick={fetchData}>Lọc danh sách</Button>
            </Col>
          </Row>
        </Card>

        <Tabs
          items={[
            {
              key: "decisions",
              label: "Quyết định đã ghi nhận",
              children: (
                <Card loading={loading} style={{ borderRadius: 8, background: colors.card, borderColor: colors.border }}>
                  <Table
                    rowKey="id"
                    dataSource={decisions}
                    pagination={{ pageSize: 8 }}
                    locale={{ emptyText: <Empty description="Chưa có quyết định nhân sự" /> }}
                    scroll={{ x: 1100 }}
                    columns={[
                      { title: "Số quyết định", dataIndex: "so_quyet_dinh", width: 170 },
                      { title: "CCCD", dataIndex: "cccd_nv", width: 150 },
                      { title: "Loại", dataIndex: "loai_quyet_dinh", width: 160 },
                      { title: "Ngày hiệu lực", dataIndex: "ngay_hieu_luc", render: formatDate, width: 130 },
                      { title: "Trạng thái", dataIndex: "trang_thai", render: statusTag, width: 130 },
                      { title: "Ghi chú hệ thống", dataIndex: "ghi_chu_he_thong", ellipsis: true, render: (v) => v || "--" },
                      { title: "Chi tiết", width: 110, fixed: "right", render: (_, record) => <Button icon={<EyeOutlined />} onClick={() => openDetail(record)}>Xem</Button> },
                    ]}
                  />
                </Card>
              ),
            },
            {
              key: "history",
              label: "Lịch sử thay đổi nhân sự",
              children: (
                <Card loading={loading} style={{ borderRadius: 8, background: colors.card, borderColor: colors.border }}>
                  <Table
                    rowKey="id"
                    dataSource={history}
                    pagination={{ pageSize: 8 }}
                    locale={{ emptyText: <Empty description="Chưa có lịch sử thay đổi" /> }}
                    scroll={{ x: 1000 }}
                    columns={[
                      { title: "Số quyết định", dataIndex: "so_quyet_dinh", width: 170 },
                      { title: "CCCD", dataIndex: "cccd_nv", width: 150 },
                      { title: "Loại thay đổi", dataIndex: "loai_thay_doi", width: 160 },
                      { title: "Ngày hiệu lực", dataIndex: "ngay_hieu_luc", render: formatDate, width: 130 },
                      { title: "Trước", dataIndex: "gia_tri_truoc", ellipsis: true, render: valueSummary },
                      { title: "Sau", dataIndex: "gia_tri_sau", ellipsis: true, render: valueSummary },
                      { title: "Lý do", dataIndex: "ly_do", ellipsis: true, render: (v) => v || "--" },
                    ]}
                  />
                </Card>
              ),
            },
          ]}
        />
      </Space>

      <Modal
        title="Kiểm tra quyết định trước khi ghi nhận"
        open={previewOpen}
        onCancel={() => setPreviewOpen(false)}
        onOk={confirmCreate}
        okText="Xác nhận ghi nhận"
        confirmLoading={saving}
        okButtonProps={{ disabled: !preview || preview.so_dong_loi > 0 }}
        width={1080}
      >
        {preview && (
          <Space direction="vertical" style={{ width: "100%" }}>
            <Alert
              type={preview.so_dong_loi > 0 ? "warning" : "success"}
              showIcon
              message={`${preview.so_dong_hop_le}/${preview.tong_dong} quyết định hợp lệ`}
              description="Dòng lỗi cần sửa trước khi hệ thống ghi nhận ở trạng thái Chờ hiệu lực."
            />
            <Table
              rowKey={(record: any, index) => String(record.row_index || index)}
              dataSource={preview.rows || []}
              pagination={{ pageSize: 6 }}
              scroll={{ x: 1000 }}
              columns={[
                { title: "Dòng", dataIndex: "row_index", width: 70 },
                { title: "Số quyết định", dataIndex: "so_quyet_dinh", width: 170 },
                { title: "Nhân viên", dataIndex: "ho_ten", render: (v, r: any) => v || r.cccd_nv },
                { title: "Loại", dataIndex: "loai_quyet_dinh", width: 160 },
                { title: "Sau điều chỉnh", dataIndex: "gia_tri_sau", ellipsis: true, render: valueSummary },
                { title: "Ngày hiệu lực", dataIndex: "ngay_hieu_luc", render: (v) => v ? dayjs(v).format("YYYY-MM-DD") : "--", width: 130 },
                { title: "Trạng thái", dataIndex: "hop_le", render: (v) => v ? <Tag color="green">Hợp lệ</Tag> : <Tag color="red">Lỗi</Tag>, width: 100 },
                { title: "Lỗi", dataIndex: "loi", render: (v: string[]) => v?.join(", ") || "--" },
              ]}
            />
          </Space>
        )}
      </Modal>

      <Modal title="Chi tiết quyết định nhân sự" open={detailOpen} onCancel={() => setDetailOpen(false)} footer={null} width={980}>
        {detail && (
          <Space direction="vertical" size={14} style={{ width: "100%" }}>
            <Descriptions bordered size="small" column={2}>
              <Descriptions.Item label="Số quyết định">{detail.so_quyet_dinh}</Descriptions.Item>
              <Descriptions.Item label="Trạng thái">{statusTag(detail.trang_thai)}</Descriptions.Item>
              <Descriptions.Item label="Nhân viên">{detail.nhan_vien?.ho_ten || detail.cccd_nv}</Descriptions.Item>
              <Descriptions.Item label="Loại">{detail.loai_quyet_dinh}</Descriptions.Item>
              <Descriptions.Item label="Ngày hiệu lực">{formatDate(detail.ngay_hieu_luc)}</Descriptions.Item>
              <Descriptions.Item label="Đã áp dụng lúc">{formatDate(detail.applied_at)}</Descriptions.Item>
              <Descriptions.Item label="Trước" span={2}>{valueDetail(detail.gia_tri_truoc)}</Descriptions.Item>
              <Descriptions.Item label="Sau" span={2}>{valueDetail(detail.gia_tri_sau)}</Descriptions.Item>
              <Descriptions.Item label="Lý do" span={2}>{detail.ly_do || "--"}</Descriptions.Item>
              <Descriptions.Item label="Ghi chú hệ thống" span={2}>{detail.ghi_chu_he_thong || "--"}</Descriptions.Item>
            </Descriptions>
            <Table
              rowKey="id"
              title={() => "Lịch sử áp dụng quyết định"}
              pagination={false}
              dataSource={detail.lich_su_ap_dung || []}
              locale={{ emptyText: <Empty description="Quyết định chưa có lịch sử áp dụng" /> }}
              columns={[
                { title: "Loại thay đổi", dataIndex: "loai_thay_doi" },
                { title: "Ngày hiệu lực", dataIndex: "ngay_hieu_luc", render: formatDate },
                { title: "Trước", dataIndex: "gia_tri_truoc", ellipsis: true, render: valueSummary },
                { title: "Sau", dataIndex: "gia_tri_sau", ellipsis: true, render: valueSummary },
              ]}
            />
          </Space>
        )}
      </Modal>
    </div>
  );
};

export default HRPersonnelDecisionPage;

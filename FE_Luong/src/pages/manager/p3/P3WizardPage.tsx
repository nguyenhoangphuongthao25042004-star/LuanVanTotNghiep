import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Alert,
  AutoComplete,
  Button,
  Card,
  Col,
  InputNumber,
  Row,
  Select,
  Space,
  Steps,
  Table,
  Typography,
  message,
} from "antd";
import { CalendarOutlined, CheckCircleOutlined, LeftOutlined, RightOutlined, TeamOutlined } from "@ant-design/icons";
import { useTheme } from "../../../context/giaodiencontext";
import { P3API } from "../../../services/api.p3";
import { GetDataPBan, GetEmployeesByDeptId } from "../../../services/apiPBan.service";
import EvaluationPageHeader from "../../../components/evaluation/EvaluationPageHeader";
import ConfirmationDialog from "../../../components/common/ConfirmationDialog";
import { getApiErrorMessage } from "../../../utils/apiError";
import type { KpiCatalogItem, KpiTargetInput } from "../../../types/p3";

const { Text } = Typography;
const now = new Date();
const MONTH_OPTIONS = Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: `Tháng ${i + 1}` }));

type StepKey = "info" | "scope" | "kpi" | "preview" | "confirm";

interface RosterMember {
  cccd: string;
  ho_ten: string;
  chuc_vu: string | null;
}

export default function P3WizardPage() {
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [messageApi, contextHolder] = message.useMessage();

  const [step, setStep] = useState<StepKey>("info");
  const [thang, setThang] = useState<number>(now.getMonth() + 1);
  const [nam, setNam] = useState<number>(now.getFullYear());
  const [deptId, setDeptId] = useState<string>();
  const [roster, setRoster] = useState<RosterMember[]>([]);
  const [selectedCccds, setSelectedCccds] = useState<string[]>([]);
  const [truongPhongCccd, setTruongPhongCccd] = useState<string>();
  const [loadingRoster, setLoadingRoster] = useState(false);
  const [kpiCatalog, setKpiCatalog] = useState<KpiCatalogItem[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(false);
  const [targetRows, setTargetRows] = useState<KpiTargetInput[]>([]);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const colors = {
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
  };

  const departmentsQuery = useQuery({
    queryKey: ["p3", "departments"],
    queryFn: async () => ((await GetDataPBan()).data?.data || []) as { id_pb: string; ten_pb: string }[],
    staleTime: 5 * 60 * 1000,
  });

  const allSteps: { key: StepKey; title: string; description: string }[] = [
    { key: "info", title: "Kỳ KPI", description: "Chọn tháng / năm" },
    { key: "scope", title: "Chọn phòng ban", description: "Nhân viên & Trưởng phòng" },
    { key: "kpi", title: "Nhập KPI", description: "Tiêu chí, trọng số, chỉ tiêu" },
    { key: "preview", title: "Preview", description: "Xem trước trước khi gửi" },
    { key: "confirm", title: "Gửi Giám đốc", description: "Xác nhận & gửi" },
  ];
  const currentIndex = allSteps.findIndex((item) => item.key === step);
  const totalWeight = targetRows.reduce((sum, item) => sum + Number(item.trong_so || 0), 0);
  const weightValid = Math.abs(totalWeight - 100) <= 0.001;

  const loadRoster = async () => {
    if (!deptId) {
      messageApi.warning("Chọn phòng ban trước");
      return;
    }
    setLoadingRoster(true);
    try {
      const res = await GetEmployeesByDeptId(deptId);
      const employees = (res.data?.data || []) as RosterMember[];
      setRoster(employees);
      setSelectedCccds(employees.map((e) => e.cccd));
      setTruongPhongCccd(undefined);
      if (!employees.length) {
        messageApi.warning("Phòng ban này hiện không có nhân viên đang hoạt động");
        return;
      }
      setStep("scope");
    } catch (err) {
      messageApi.error(getApiErrorMessage(err, "Không lấy được danh sách nhân viên phòng ban"));
    } finally {
      setLoadingRoster(false);
    }
  };

  const loadCatalogAndGoNext = async () => {
    if (!truongPhongCccd) {
      messageApi.warning("Chọn Trưởng phòng phụ trách phòng ban này");
      return;
    }
    if (!selectedCccds.length) {
      messageApi.warning("Chọn ít nhất 1 nhân viên");
      return;
    }
    setLoadingCatalog(true);
    try {
      const res = await P3API.getFormGanKpi(selectedCccds[0], { thang, nam });
      setKpiCatalog(res.data?.data?.kpi_goi_y || []);
      if (!targetRows.length) {
        setTargetRows([{ id_kpi: undefined, ten_kpi_snapshot: "", trong_so: 100, diem_target: 0 }]);
      }
      setStep("kpi");
    } catch (err) {
      messageApi.error(getApiErrorMessage(err, "Không tải được danh mục KPI"));
    } finally {
      setLoadingCatalog(false);
    }
  };

  const createMutation = useMutation({
    mutationFn: () =>
      P3API.createGanKpiBatch({
        cccd_truong_phong: truongPhongCccd,
        thang,
        nam,
        trang_thai: "SUBMITTED",
        nhan_vien: selectedCccds.map((cccd) => ({ cccd_nv: cccd, tieu_chi: targetRows })),
      }),
    onSuccess: () => {
      messageApi.success(`Đã gửi KPI của ${selectedCccds.length} nhân viên cho Giám đốc duyệt`);
      queryClient.invalidateQueries({ queryKey: ["p3", "gan-kpi"] });
      navigate("/dashboard/manager/p3-kpi-manage");
    },
    onError: (err) => {
      setConfirmOpen(false);
      messageApi.error(getApiErrorMessage(err, "Không gửi được KPI"));
    },
  });

  const addRow = () => setTargetRows((rows) => [...rows, { id_kpi: undefined, ten_kpi_snapshot: "", trong_so: 0, diem_target: 0 }]);
  const removeRow = (index: number) => setTargetRows((rows) => rows.filter((_, i) => i !== index));

  const goNext = () => {
    if (step === "info") {
      setStep("scope");
      return;
    }
    if (step === "scope") {
      loadCatalogAndGoNext();
      return;
    }
    if (step === "kpi") {
      if (!targetRows.length || targetRows.some((row) => !row.ten_kpi_snapshot && !row.id_kpi)) {
        messageApi.warning("Chọn hoặc nhập tên cho tất cả KPI");
        return;
      }
      if (!weightValid) {
        messageApi.warning("Tổng trọng số phải bằng 100");
        return;
      }
      if (targetRows.some((row) => !row.diem_target || row.diem_target <= 0)) {
        messageApi.warning("Chỉ tiêu phải lớn hơn 0");
        return;
      }
      setStep("preview");
      return;
    }
    if (step === "preview") {
      setStep("confirm");
    }
  };

  const goBack = () => {
    if (currentIndex > 0) setStep(allSteps[currentIndex - 1].key);
  };

  const selectedDeptName = departmentsQuery.data?.find((d) => d.id_pb === deptId)?.ten_pb;

  return (
    <div style={{ minHeight: "100vh" }}>
      {contextHolder}
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <EvaluationPageHeader
          isDark={isDark}
          icon={<CalendarOutlined />}
          title="Tạo KPI đầu tháng (P3)"
          subtitle="5 bước: kỳ KPI, chọn phòng ban, nhập KPI, preview, gửi Giám đốc."
          breadcrumb={[
            { label: "Quản lý KPI", path: "/dashboard/manager/p3-kpi-manage" },
            { label: "Tạo KPI mới" },
          ]}
        />

        <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Steps size="small" current={currentIndex} items={allSteps} style={{ marginBottom: 24 }} />

          {step === "info" && (
            <Row gutter={14} style={{ maxWidth: 480 }}>
              <Col xs={12}>
                <Text strong>Tháng</Text>
                <Select style={{ width: "100%", marginTop: 6 }} value={thang} onChange={setThang} options={MONTH_OPTIONS} />
              </Col>
              <Col xs={12}>
                <Text strong>Năm</Text>
                <InputNumber style={{ width: "100%", marginTop: 6 }} value={nam} onChange={(v) => setNam(Number(v))} min={2000} max={2200} />
              </Col>
              <Col span={24} style={{ marginTop: 16 }}>
                <Alert type="info" showIcon message="P3 không có object “kỳ” riêng — Tháng/Năm chính là kỳ KPI." />
              </Col>
            </Row>
          )}

          {step === "scope" && (
            <Space direction="vertical" size={14} style={{ width: "100%", maxWidth: 760 }}>
              <div>
                <Text strong>Phòng ban *</Text>
                <Select
                  style={{ width: "100%", marginTop: 6 }}
                  placeholder="Chọn phòng ban"
                  loading={departmentsQuery.isLoading}
                  showSearch
                  optionFilterProp="label"
                  value={deptId}
                  onChange={(value) => {
                    setDeptId(value);
                    setRoster([]);
                  }}
                  options={(departmentsQuery.data || []).map((d) => ({ value: d.id_pb, label: `${d.id_pb} - ${d.ten_pb}` }))}
                />
              </div>
              {!roster.length ? (
                <Button type="primary" loading={loadingRoster} onClick={loadRoster}>
                  Lấy danh sách nhân viên
                </Button>
              ) : (
                <>
                  <Alert
                    type="warning"
                    showIcon
                    message="Chọn Trưởng phòng phụ trách phòng ban này *"
                    description="Hệ thống không thể tự xác minh ai đang giữ vai trò Trưởng phòng (Backend Gap) — chọn sai người sẽ khiến người đó không thao tác được ở bước Đánh giá cuối tháng."
                  />
                  <Select
                    style={{ width: "100%" }}
                    placeholder="Chọn Trưởng phòng"
                    value={truongPhongCccd}
                    onChange={setTruongPhongCccd}
                    options={roster.map((r) => ({ value: r.cccd, label: `${r.ho_ten} (${r.chuc_vu || "--"})` }))}
                  />
                  <Text strong>Nhân viên áp dụng KPI ({selectedCccds.length}/{roster.length})</Text>
                  <Table
                    rowKey="cccd"
                    size="small"
                    dataSource={roster}
                    pagination={false}
                    rowSelection={{
                      selectedRowKeys: selectedCccds,
                      onChange: (keys) => setSelectedCccds(keys as string[]),
                    }}
                    columns={[
                      { title: "Nhân viên", dataIndex: "ho_ten" },
                      { title: "Chức vụ", dataIndex: "chuc_vu", render: (v) => v || "--" },
                    ]}
                  />
                </>
              )}
            </Space>
          )}

          {step === "kpi" && (
            <Space direction="vertical" size={14} style={{ width: "100%" }}>
              <Alert
                type="info"
                showIcon
                message={`Bộ KPI dưới đây áp dụng cho toàn bộ ${selectedCccds.length} nhân viên đã chọn ở ${selectedDeptName || deptId}`}
              />
              <Table
                rowKey={(_, i) => String(i)}
                dataSource={targetRows}
                pagination={false}
                loading={loadingCatalog}
                columns={[
                  {
                    title: "KPI (chọn từ danh mục hoặc nhập tuỳ chỉnh)",
                    render: (_, record, index) => (
                      <AutoComplete
                        style={{ width: "100%" }}
                        placeholder="Chọn từ danh mục hoặc nhập tên KPI tuỳ chỉnh"
                        value={record.ten_kpi_snapshot}
                        options={kpiCatalog.map((k) => ({ value: k.ten_kpi, id: k.id, unit: k.don_vi_tinh }))}
                        filterOption={(input, option) => (option?.value || "").toLowerCase().includes(input.toLowerCase())}
                        onSelect={(value, option: any) =>
                          setTargetRows((rows) =>
                            rows.map((row, i) =>
                              i === index
                                ? { ...row, id_kpi: option.id, ten_kpi_snapshot: value, don_vi_tinh_snapshot: option.unit }
                                : row,
                            ),
                          )
                        }
                        onChange={(value) =>
                          setTargetRows((rows) =>
                            rows.map((row, i) => (i === index ? { ...row, id_kpi: undefined, ten_kpi_snapshot: value } : row)),
                          )
                        }
                      />
                    ),
                  },
                  {
                    title: "Trọng số (%)",
                    width: 140,
                    render: (_, record, index) => (
                      <InputNumber
                        min={0}
                        max={100}
                        value={record.trong_so}
                        style={{ width: "100%" }}
                        onChange={(value) =>
                          setTargetRows((rows) => rows.map((row, i) => (i === index ? { ...row, trong_so: Number(value || 0) } : row)))
                        }
                      />
                    ),
                  },
                  {
                    title: "Chỉ tiêu",
                    width: 140,
                    render: (_, record, index) => (
                      <InputNumber
                        min={0}
                        value={record.diem_target}
                        style={{ width: "100%" }}
                        onChange={(value) =>
                          setTargetRows((rows) => rows.map((row, i) => (i === index ? { ...row, diem_target: Number(value || 0) } : row)))
                        }
                      />
                    ),
                  },
                  {
                    title: "",
                    width: 60,
                    render: (_, __, index) => (
                      <Button danger type="text" disabled={targetRows.length <= 1} onClick={() => removeRow(index)}>
                        Xóa
                      </Button>
                    ),
                  },
                ]}
              />
              <Button onClick={addRow}>Thêm KPI</Button>
              <Text type={weightValid ? "success" : "danger"}>Tổng trọng số: {totalWeight}%{weightValid ? " ✓" : ""}</Text>
            </Space>
          )}

          {step === "preview" && (
            <Space direction="vertical" size={14} style={{ width: "100%" }}>
              <Alert
                type="success"
                showIcon
                message={`Tháng ${thang}/${nam} — ${selectedDeptName || deptId} — ${selectedCccds.length} nhân viên — Trưởng phòng: ${roster.find((r) => r.cccd === truongPhongCccd)?.ho_ten || "--"}`}
              />
              <Table
                rowKey="ten_kpi_snapshot"
                dataSource={targetRows}
                pagination={false}
                size="small"
                columns={[
                  { title: "KPI", dataIndex: "ten_kpi_snapshot" },
                  { title: "Trọng số", dataIndex: "trong_so", render: (v) => `${v}%` },
                  { title: "Chỉ tiêu", dataIndex: "diem_target" },
                ]}
              />
              <Table
                rowKey="cccd"
                dataSource={roster.filter((r) => selectedCccds.includes(r.cccd))}
                pagination={false}
                size="small"
                columns={[
                  { title: "Nhân viên nhận KPI này", dataIndex: "ho_ten" },
                  { title: "Chức vụ", dataIndex: "chuc_vu", render: (v) => v || "--" },
                ]}
              />
            </Space>
          )}

          {step === "confirm" && (
            <Space direction="vertical" size={14} style={{ width: "100%", maxWidth: 640 }}>
              <Alert
                type="info"
                showIcon
                icon={<TeamOutlined />}
                message="Sẵn sàng gửi Giám đốc duyệt"
                description="Sau khi gửi, KPI chuyển sang trạng thái Chờ Giám đốc. Nếu bị yêu cầu chỉnh sửa, bạn có thể sửa & gửi lại tại trang Quản lý KPI."
              />
            </Space>
          )}

          <Row justify="space-between" style={{ marginTop: 28 }}>
            <Button icon={<LeftOutlined />} disabled={currentIndex === 0} onClick={goBack}>
              Quay lại
            </Button>
            {step === "confirm" ? (
              <Button type="primary" icon={<CheckCircleOutlined />} onClick={() => setConfirmOpen(true)}>
                Gửi Giám đốc
              </Button>
            ) : (
              <Button type="primary" icon={<RightOutlined />} loading={loadingRoster || loadingCatalog} onClick={goNext}>
                Tiếp tục
              </Button>
            )}
          </Row>
        </Card>
      </Space>

      <ConfirmationDialog
        open={confirmOpen}
        setOpen={setConfirmOpen}
        isDark={isDark}
        title="Xác nhận gửi KPI cho Giám đốc"
        message={`Gửi KPI tháng ${thang}/${nam} của ${selectedCccds.length} nhân viên phòng ${selectedDeptName || deptId} cho Giám đốc duyệt?`}
        confirmText="Gửi"
        loading={createMutation.isPending}
        onConfirm={() => createMutation.mutate()}
      />
    </div>
  );
}

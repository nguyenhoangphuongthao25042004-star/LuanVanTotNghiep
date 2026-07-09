import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Alert,
  AutoComplete,
  Button,
  Card,
  Col,
  DatePicker,
  Input,
  Row,
  Select,
  Space,
  Steps,
  Table,
  Typography,
  message,
} from "antd";
import { CalendarOutlined, CheckCircleOutlined, LeftOutlined, RightOutlined, SwapOutlined, TeamOutlined } from "@ant-design/icons";
import type { Dayjs } from "dayjs";
import { useTheme } from "../../../context/giaodiencontext";
import { PeriodApi } from "../../../services/evaluation/periodApi";
import { TemplateApi } from "../../../services/evaluation/templateApi";
import { KhungApi } from "../../../services/evaluation/khungApi";
import { evaluationKeys } from "../../../services/evaluation/queryKeys";
import { GetDataPBan, GetEmployeesByDeptId } from "../../../services/apiPBan.service";
import { GetData_CVu } from "../../../services/api.CVu";
import EvaluationPageHeader from "../../../components/evaluation/EvaluationPageHeader";
import EmptyState from "../../../components/common/EmptyState";
import { getApiErrorMessage } from "../../../utils/apiError";
import type { CreateEvaluationPeriodDto } from "../../../types/evaluation";

const { Text } = Typography;

const CONTRACT_TYPE_PRESETS = ["Toàn thời gian", "Bán thời gian", "Thử việc", "Thời vụ"];
const normalize = (value: string) => String(value || "").trim().toLowerCase();

type StepKey = "info" | "scope" | "mapping" | "confirm";

interface ScopePair {
  id_pb: string;
  ten_pb: string;
  id_chuc_vu: string | null;
  ten_chuc_vu: string;
}

export default function PeriodWizardPage() {
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [messageApi, contextHolder] = message.useMessage();

  const [step, setStep] = useState<StepKey>("info");
  const [maKy, setMaKy] = useState("");
  const [tenKy, setTenKy] = useState("");
  const [loaiKy, setLoaiKy] = useState("");
  const [idMau, setIdMau] = useState<string>();
  const [ngayBatDau, setNgayBatDau] = useState<Dayjs | null>(null);
  const [ngayKetThuc, setNgayKetThuc] = useState<Dayjs | null>(null);
  const [loaiHopDong, setLoaiHopDong] = useState<string>();
  const [selectedDeptIds, setSelectedDeptIds] = useState<string[]>([]);
  const [scopePairs, setScopePairs] = useState<ScopePair[]>([]);
  const [checking, setChecking] = useState(false);

  const colors = {
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
  };

  const departmentsQuery = useQuery({
    queryKey: ["evaluation", "departments"],
    queryFn: async () => ((await GetDataPBan()).data?.data || []) as { id_pb: string; ten_pb: string }[],
    staleTime: 5 * 60 * 1000,
  });

  const positionsQuery = useQuery({
    queryKey: ["evaluation", "positions"],
    queryFn: async () => ((await GetData_CVu()).data?.data || []) as { id_chuc_vu: string; ten_chuc_vu: string }[],
    staleTime: 5 * 60 * 1000,
  });

  const templatesQuery = useQuery({
    queryKey: evaluationKeys.templates,
    queryFn: async () => (await TemplateApi.list()).data.data,
    staleTime: 5 * 60 * 1000,
  });
  const activeTemplates = (templatesQuery.data || []).filter((t) => t.trang_thai === "hoat_dong");

  const frameworksQuery = useQuery({
    queryKey: evaluationKeys.frameworks(),
    queryFn: async () => (await KhungApi.list()).data.data,
    staleTime: 30 * 1000,
  });

  const missingPairs = useMemo(
    () =>
      scopePairs.filter(
        (pair) =>
          !pair.id_chuc_vu ||
          !(frameworksQuery.data || []).some((fw) => fw.id_pb === pair.id_pb && fw.id_chuc_vu === pair.id_chuc_vu),
      ),
    [scopePairs, frameworksQuery.data],
  );
  const readyPairs = useMemo(
    () => scopePairs.filter((pair) => !missingPairs.includes(pair)),
    [scopePairs, missingPairs],
  );

  const createMutation = useMutation({
    mutationFn: (payload: CreateEvaluationPeriodDto) => PeriodApi.create(payload),
    onSuccess: (res) => {
      messageApi.success(res.data.message || "Tạo kỳ đánh giá thành công");
      queryClient.invalidateQueries({ queryKey: ["evaluation", "periods"] });
      navigate(`/dashboard/hr/evaluation/periods/${res.data.data.id}`);
    },
    onError: (err) => messageApi.error(getApiErrorMessage(err, "Không tạo được kỳ đánh giá")),
  });

  const allSteps: { key: StepKey; title: string; description: string }[] = [
    { key: "info", title: "Thông tin kỳ", description: "Mã, tên, thời gian, mẫu đánh giá" },
    { key: "scope", title: "Chọn phòng ban", description: "Hệ thống tự lấy chức vụ" },
    { key: "mapping", title: "Kiểm tra khung năng lực", description: "Bắt buộc đủ mapping" },
    { key: "confirm", title: "Xác nhận tạo kỳ", description: "Xem lại & tạo" },
  ];
  const currentIndex = allSteps.findIndex((item) => item.key === step);

  const buildScopePairs = async () => {
    if (!selectedDeptIds.length) {
      messageApi.warning("Chọn ít nhất 1 phòng ban");
      return;
    }
    setChecking(true);
    try {
      const positions = positionsQuery.data || [];
      const posByName = new Map(positions.map((p) => [normalize(p.ten_chuc_vu), p.id_chuc_vu]));
      const deptMap = new Map((departmentsQuery.data || []).map((d) => [d.id_pb, d.ten_pb]));

      const results = await Promise.all(
        selectedDeptIds.map(async (idPb) => {
          const res = await GetEmployeesByDeptId(idPb);
          const employees = (res.data?.data || []) as { chuc_vu: string | null }[];
          const positionNames = new Set(employees.map((e) => e.chuc_vu).filter(Boolean) as string[]);
          return Array.from(positionNames).map((tenChucVu) => ({
            id_pb: idPb,
            ten_pb: deptMap.get(idPb) || idPb,
            ten_chuc_vu: tenChucVu,
            id_chuc_vu: posByName.get(normalize(tenChucVu)) || null,
          }));
        }),
      );
      const pairs = results.flat();
      setScopePairs(pairs);
      if (!pairs.length) {
        messageApi.warning("Các phòng ban đã chọn hiện không có nhân viên đang hoạt động");
        return;
      }
      setStep("mapping");
    } catch (err) {
      messageApi.error(getApiErrorMessage(err, "Không lấy được danh sách chức vụ theo phòng ban"));
    } finally {
      setChecking(false);
    }
  };

  const goNext = () => {
    if (step === "info") {
      if (!maKy.trim() || !tenKy.trim() || !loaiKy.trim() || !idMau || !ngayBatDau || !ngayKetThuc) {
        messageApi.warning("Vui lòng nhập đầy đủ thông tin bắt buộc (*)");
        return;
      }
      if (!ngayKetThuc.isAfter(ngayBatDau)) {
        messageApi.warning("Ngày kết thúc phải lớn hơn ngày bắt đầu");
        return;
      }
      setStep("scope");
      return;
    }
    if (step === "scope") {
      buildScopePairs();
      return;
    }
    if (step === "mapping") {
      if (missingPairs.length > 0) {
        messageApi.warning("Còn phòng ban/chức vụ chưa có khung năng lực, chưa thể tạo kỳ");
        return;
      }
      setStep("confirm");
    }
  };

  const goBack = () => {
    if (currentIndex > 0) setStep(allSteps[currentIndex - 1].key);
  };

  const handleCreate = () => {
    createMutation.mutate({
      ma_ky: maKy,
      ten_ky: tenKy,
      loai_ky: loaiKy,
      id_mau: idMau!,
      ngay_bat_dau: ngayBatDau!.format("YYYY-MM-DD"),
      ngay_ket_thuc: ngayKetThuc!.format("YYYY-MM-DD"),
      loai_hop_dong: loaiHopDong || null,
      id_phong_ban: selectedDeptIds,
    });
  };

  return (
    <div style={{ minHeight: "100vh" }}>
      {contextHolder}
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <EvaluationPageHeader
          isDark={isDark}
          icon={<CalendarOutlined />}
          title="Tạo kỳ đánh giá P2"
          subtitle="4 bước: thông tin kỳ, chọn phòng ban, kiểm tra khung năng lực, xác nhận tạo."
          breadcrumb={[
            { label: "Kỳ đánh giá", path: "/dashboard/hr/evaluation/periods" },
            { label: "Tạo kỳ mới" },
          ]}
        />

        <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Steps size="small" current={currentIndex} items={allSteps} style={{ marginBottom: 24 }} />

          {step === "info" && (
            <Row gutter={14} style={{ maxWidth: 760 }}>
              <Col xs={24} md={12} style={{ marginBottom: 16 }}>
                <Text strong>Mã kỳ *</Text>
                <Input
                  style={{ marginTop: 6 }}
                  placeholder="VD: Q3_2026"
                  maxLength={30}
                  value={maKy}
                  onChange={(e) => setMaKy(e.target.value)}
                />
              </Col>
              <Col xs={24} md={12} style={{ marginBottom: 16 }}>
                <Text strong>Tên kỳ *</Text>
                <Input
                  style={{ marginTop: 6 }}
                  placeholder="VD: Đánh giá năng lực Quý 3/2026"
                  value={tenKy}
                  onChange={(e) => setTenKy(e.target.value)}
                />
              </Col>
              <Col xs={24} md={12} style={{ marginBottom: 16 }}>
                <Text strong>Loại kỳ *</Text>
                <AutoComplete
                  style={{ width: "100%", marginTop: 6 }}
                  placeholder="VD: Quý, Năm"
                  value={loaiKy}
                  onChange={setLoaiKy}
                  options={[{ value: "Quý" }, { value: "Năm" }, { value: "Tháng" }]}
                />
              </Col>
              <Col xs={24} md={12} style={{ marginBottom: 16 }}>
                <Text strong>Mẫu đánh giá *</Text>
                <Select
                  style={{ width: "100%", marginTop: 6 }}
                  placeholder="Chọn mẫu đánh giá"
                  loading={templatesQuery.isLoading}
                  showSearch
                  optionFilterProp="label"
                  value={idMau}
                  onChange={setIdMau}
                  options={activeTemplates.map((t) => ({ value: t.id, label: `${t.id} - ${t.ten_mau}` }))}
                />
              </Col>
              <Col xs={24} md={12} style={{ marginBottom: 16 }}>
                <Text strong>Ngày bắt đầu *</Text>
                <DatePicker
                  style={{ width: "100%", marginTop: 6 }}
                  format="DD/MM/YYYY"
                  value={ngayBatDau}
                  onChange={setNgayBatDau}
                />
              </Col>
              <Col xs={24} md={12} style={{ marginBottom: 16 }}>
                <Text strong>Ngày kết thúc *</Text>
                <DatePicker
                  style={{ width: "100%", marginTop: 6 }}
                  format="DD/MM/YYYY"
                  value={ngayKetThuc}
                  onChange={setNgayKetThuc}
                />
              </Col>
              <Col span={24} style={{ marginBottom: 16 }}>
                <Text strong>Loại hợp đồng (tuỳ chọn)</Text>
                <AutoComplete
                  allowClear
                  style={{ width: "100%", marginTop: 6 }}
                  placeholder="Tất cả loại hợp đồng"
                  value={loaiHopDong}
                  onChange={setLoaiHopDong}
                  options={CONTRACT_TYPE_PRESETS.map((v) => ({ value: v }))}
                />
              </Col>
              <Col span={24}>
                <Alert
                  type="info"
                  showIcon
                  message="Backend hiện chưa hỗ trợ ngày đóng riêng cho nhân viên/trưởng phòng"
                  description='Kỳ đánh giá dùng chung một mốc "Đóng kỳ" thủ công (thao tác ở bước sau, tại trang chi tiết kỳ) thay vì 2 ngày đóng riêng biệt.'
                />
              </Col>
            </Row>
          )}

          {step === "scope" && (
            <Space direction="vertical" size={14} style={{ width: "100%", maxWidth: 640 }}>
              <Text strong>Phòng ban áp dụng *</Text>
              <Select
                mode="multiple"
                style={{ width: "100%" }}
                placeholder="Chọn phòng ban"
                loading={departmentsQuery.isLoading}
                optionFilterProp="label"
                value={selectedDeptIds}
                onChange={setSelectedDeptIds}
                options={(departmentsQuery.data || []).map((d) => ({ value: d.id_pb, label: `${d.id_pb} - ${d.ten_pb}` }))}
              />
              <Alert
                type="info"
                showIcon
                message="Hệ thống tự lấy toàn bộ chức vụ đang có nhân viên hoạt động trong các phòng ban đã chọn."
              />
            </Space>
          )}

          {step === "mapping" && (
            <Space direction="vertical" size={14} style={{ width: "100%" }}>
              {missingPairs.length > 0 ? (
                <Alert
                  type="error"
                  showIcon
                  message={`${missingPairs.length} chức vụ chưa có khung năng lực — không thể tạo kỳ`}
                  description="Vào trang Khung năng lực (Admin) để tạo mapping cho các phòng ban/chức vụ dưới đây, sau đó quay lại bước này."
                  action={
                    <Button
                      size="small"
                      icon={<SwapOutlined />}
                      onClick={() => window.open("/dashboard/admin/evaluation/frameworks", "_blank")}
                    >
                      Mở trang Khung năng lực
                    </Button>
                  }
                />
              ) : (
                <Alert type="success" showIcon message="Tất cả phòng ban/chức vụ đã có khung năng lực" />
              )}

              <Table<ScopePair>
                rowKey={(r) => `${r.id_pb}-${r.ten_chuc_vu}`}
                dataSource={scopePairs}
                pagination={false}
                loading={checking || frameworksQuery.isLoading}
                locale={{ emptyText: <EmptyState message="Không có chức vụ nào trong phạm vi đã chọn" /> }}
                columns={[
                  { title: "Phòng ban", dataIndex: "ten_pb" },
                  { title: "Chức vụ", dataIndex: "ten_chuc_vu" },
                  {
                    title: "Khung năng lực",
                    render: (_, record) =>
                      missingPairs.includes(record) ? (
                        <Text type="danger">Chưa có</Text>
                      ) : (
                        <Text type="success">Đã có</Text>
                      ),
                  },
                ]}
              />
              {readyPairs.length > 0 && missingPairs.length === 0 && (
                <Text type="secondary">{readyPairs.length} chức vụ sẽ được áp dụng khi tạo kỳ.</Text>
              )}
            </Space>
          )}

          {step === "confirm" && (
            <Space direction="vertical" size={14} style={{ width: "100%", maxWidth: 640 }}>
              <Alert
                type="info"
                showIcon
                icon={<TeamOutlined />}
                message={`${maKy} — ${tenKy}`}
                description={`${ngayBatDau?.format("DD/MM/YYYY")} → ${ngayKetThuc?.format("DD/MM/YYYY")} · Mẫu: ${idMau} · ${selectedDeptIds.length} phòng ban · ${scopePairs.length} chức vụ đủ khung năng lực`}
              />
              <Text type="secondary">
                Sau khi tạo, kỳ ở trạng thái Nháp — HR cần tiếp tục "Tạo danh sách nhân viên" và "Tạo phiếu
                đánh giá" tại trang chi tiết kỳ trước khi Mở kỳ.
              </Text>
            </Space>
          )}

          <Row justify="space-between" style={{ marginTop: 28 }}>
            <Button icon={<LeftOutlined />} disabled={currentIndex === 0} onClick={goBack}>
              Quay lại
            </Button>
            {step === "confirm" ? (
              <Button type="primary" icon={<CheckCircleOutlined />} loading={createMutation.isPending} onClick={handleCreate}>
                Tạo kỳ
              </Button>
            ) : (
              <Button type="primary" icon={<RightOutlined />} loading={checking} onClick={goNext}>
                Tiếp tục
              </Button>
            )}
          </Row>
        </Card>
      </Space>
    </div>
  );
}

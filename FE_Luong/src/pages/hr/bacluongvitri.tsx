import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Alert,
  Button,
  Card,
  Col,
  DatePicker,
  Input,
  InputNumber,
  Row,
  Select,
  Space,
  Steps,
  Table,
  Typography,
  message,
} from "antd";
import {
  ApartmentOutlined,
  CheckCircleOutlined,
  DollarCircleOutlined,
  FileDoneOutlined,
  LeftOutlined,
  RightOutlined,
  SwapOutlined,
} from "@ant-design/icons";
import dayjs, { type Dayjs } from "dayjs";
import { useTheme } from "../../context/giaodiencontext";
import { DanhGiaAPI } from "../../services/api.danhgia";
import { p1Keys } from "../../services/p1/p1QueryKeys";
import { getApiErrorMessage } from "../../utils/apiError";
import PageHeader from "../../components/common/PageHeader";
import StatTile from "../../components/common/StatTile";
import StatusBadge from "../../components/common/StatusBadge";
import EmptyState from "../../components/common/EmptyState";
import ConfirmationDialog from "../../components/common/ConfirmationDialog";
import { p1StatusColorMap, p1StatusLabelMap } from "../../components/hr/p1/p1StatusMap";
import type {
  BacMappingInput,
  CreateP1DraftResponse,
  CvuDanhGiaResponse,
  P1ApplyResponse,
  P1PreviewResponse,
  P1TemplatePosition,
} from "../../types/p1";

const { Text } = Typography;

const formatMoney = (value?: number | null) =>
  new Intl.NumberFormat("vi-VN").format(Number(value || 0));

const formatDate = (value?: string) => (value ? dayjs(value).format("DD/MM/YYYY") : "--");

const firstDayOfNextMonth = () => dayjs().add(1, "month").startOf("month");

type WizardStepKey = "info" | "salary" | "preview" | "mapping" | "confirm";

type MappingRow = {
  tu_bac: number;
  luong_cu: number;
  den_bac?: number;
};

const HRBacLuongViTri = () => {
  const { isDark } = useTheme();
  const queryClient = useQueryClient();
  const [messageApi, contextHolder] = message.useMessage();
  const [searchParams, setSearchParams] = useSearchParams();

  const [step, setStep] = useState<WizardStepKey>("info");
  const [selectedPositionId, setSelectedPositionId] = useState<string>();
  const [salaryMid, setSalaryMid] = useState<number | null>(null);
  const [preview, setPreview] = useState<P1PreviewResponse | null>(null);
  const [mappingRows, setMappingRows] = useState<MappingRow[]>([]);
  const [applyDate, setApplyDate] = useState<Dayjs>(firstDayOfNextMonth());
  const [applyReason, setApplyReason] = useState("HR áp dụng bậc lương P1 mới cho vị trí");
  const [confirmOpen, setConfirmOpen] = useState(false);

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
    text: isDark ? "#f8fafc" : "#111827",
    sub: isDark ? "#94a3b8" : "#64748b",
  };

  const positionsQuery = useQuery({
    queryKey: p1Keys.templatePositions,
    queryFn: async () => (await DanhGiaAPI.getP1TemplatePositions()).data.data as P1TemplatePosition[],
  });

  const positionHistoryQuery = useQuery({
    queryKey: p1Keys.danhGiaChucVu({ id_chuc_vu: selectedPositionId }),
    queryFn: async () =>
      (await DanhGiaAPI.getDanhGiaChucVu({ id_chuc_vu: selectedPositionId })).data.data as CvuDanhGiaResponse[],
    enabled: !!selectedPositionId,
  });

  useEffect(() => {
    const queryPositionId = searchParams.get("id_chuc_vu");
    if (queryPositionId && !selectedPositionId) {
      setSelectedPositionId(queryPositionId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const selectedPosition = positionsQuery.data?.find((item) => item.id_chuc_vu === selectedPositionId);
  const positionHistory = positionHistoryQuery.data || [];
  const activeTable = positionHistory.find((item) => item.trang_thai === "AP_DUNG");
  const pendingTables = positionHistory.filter((item) => item.trang_thai === "KHONG_AP_DUNG");
  const soBacCu = activeTable?.bang_luong_chuc_vu.length || 0;

  const previewRow = preview?.rows?.[0];
  const soBacMoi = previewRow?.bang_bac.length || 0;
  const needsMapping = soBacCu > 0 && soBacCu !== soBacMoi;

  const allSteps: { key: WizardStepKey; title: string; description: string; icon: React.ReactNode; hidden?: boolean }[] = [
    { key: "info", title: "Thông tin vị trí", description: "Chọn chức vụ", icon: <ApartmentOutlined /> },
    { key: "salary", title: "Mức lương giữa", description: "Nhập lương mức giữa", icon: <DollarCircleOutlined /> },
    { key: "preview", title: "Preview bảng bậc", description: "Xem trước bảng bậc", icon: <FileDoneOutlined /> },
    { key: "mapping", title: "Mapping bậc", description: "Bậc cũ sang bậc mới", icon: <SwapOutlined />, hidden: !needsMapping },
    { key: "confirm", title: "Xác nhận áp dụng", description: "Ngày hiệu lực & áp dụng", icon: <CheckCircleOutlined /> },
  ];
  const visibleSteps = allSteps.filter((item) => !item.hidden);
  const currentIndex = Math.max(0, visibleSteps.findIndex((item) => item.key === step));

  const previewMutation = useMutation({
    mutationFn: async () => {
      if (!selectedPositionId || !salaryMid) throw new Error("Thiếu dữ liệu vị trí hoặc lương mức giữa");
      const res = await DanhGiaAPI.previewP1SalaryDraft([
        { id_chuc_vu: selectedPositionId, ten_chuc_vu: selectedPosition?.ten_chuc_vu, luong_muc_giua: salaryMid },
      ]);
      return res.data.data as P1PreviewResponse;
    },
    onSuccess: (data) => {
      setPreview(data);
      setStep("preview");
    },
    onError: (err) => messageApi.error(getApiErrorMessage(err, "Không preview được bảng bậc P1")),
  });

  const submitMutation = useMutation({
    mutationFn: async () => {
      if (!selectedPositionId || !previewRow) throw new Error("Thiếu dữ liệu để áp dụng");
      const draftRes = await DanhGiaAPI.createP1SalaryDraft([
        { id_chuc_vu: selectedPositionId, ten_chuc_vu: selectedPosition?.ten_chuc_vu, luong_muc_giua: salaryMid! },
      ]);
      const draftData = draftRes.data.data as CreateP1DraftResponse;
      if (draftData.requires_confirmation || !draftData.data?.length) {
        throw new Error(draftData.message || "Dữ liệu P1 chưa hợp lệ, vui lòng kiểm tra lại");
      }
      const createdId = draftData.data[0].id_cau_hinh_p1;
      const bacMapping: BacMappingInput[] | undefined = needsMapping
        ? mappingRows.map((row) => ({ id_chuc_vu: selectedPositionId, tu_bac: row.tu_bac, den_bac: Number(row.den_bac) }))
        : undefined;
      const applyRes = await DanhGiaAPI.applyP1SalaryDraft({
        ids: [createdId],
        ngay_ap_dung: applyDate.format("YYYY-MM-DD"),
        ly_do: applyReason,
        bac_mapping: bacMapping,
      });
      return applyRes.data.data as P1ApplyResponse;
    },
    onSuccess: (result) => {
      messageApi.success(
        `Đã áp dụng bậc lương P1 mới, tạo ${result.so_quyet_dinh_luong_da_tao} quyết định lương từ ${formatDate(result.ngay_ap_dung)}`,
      );
      if (result.so_nhan_vien_bo_qua > 0) {
        messageApi.warning(`${result.so_nhan_vien_bo_qua} nhân viên bị bỏ qua do không xác định được bậc mới tương ứng`);
      }
      queryClient.invalidateQueries({ queryKey: p1Keys.danhGiaChucVu({ id_chuc_vu: selectedPositionId }) });
      setConfirmOpen(false);
      resetWizard();
    },
    onError: (err) => {
      setConfirmOpen(false);
      messageApi.error(getApiErrorMessage(err, "Không áp dụng được bậc lương P1 mới"));
    },
  });

  const resetWizard = () => {
    setStep("info");
    setSelectedPositionId(undefined);
    setSalaryMid(null);
    setPreview(null);
    setMappingRows([]);
    setApplyDate(firstDayOfNextMonth());
    setApplyReason("HR áp dụng bậc lương P1 mới cho vị trí");
    setSearchParams({});
  };

  const goNext = () => {
    if (step === "info") {
      if (!selectedPositionId) {
        messageApi.warning("Vui lòng chọn chức vụ cần nhập bậc lương");
        return;
      }
      setStep("salary");
      return;
    }
    if (step === "salary") {
      if (!salaryMid || salaryMid <= 0) {
        messageApi.warning("Vui lòng nhập lương mức giữa lớn hơn 0");
        return;
      }
      previewMutation.mutate();
      return;
    }
    if (step === "preview") {
      if (!previewRow?.hop_le) {
        messageApi.warning("Bảng bậc chưa hợp lệ, vui lòng quay lại chỉnh lương mức giữa");
        return;
      }
      if (needsMapping) {
        setMappingRows(
          (activeTable?.bang_luong_chuc_vu || []).map((band) => ({
            tu_bac: Number(band.bac),
            luong_cu: Number(band.luong),
          })),
        );
        setStep("mapping");
      } else {
        setStep("confirm");
      }
      return;
    }
    if (step === "mapping") {
      if (!mappingRows.length || mappingRows.some((item) => !item.den_bac)) {
        messageApi.warning("Vui lòng chọn bậc mới tương ứng cho tất cả các bậc cũ");
        return;
      }
      setStep("confirm");
    }
  };

  const goBack = () => {
    const index = visibleSteps.findIndex((item) => item.key === step);
    if (index > 0) setStep(visibleSteps[index - 1].key);
  };

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      {contextHolder}
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <PageHeader
          isDark={isDark}
          icon={<DollarCircleOutlined />}
          title="Nhập bậc lương vị trí P1"
          subtitle="Nhập lương mức giữa cho một vị trí, hệ thống tự sinh bảng bậc và hướng dẫn từng bước tới khi áp dụng."
        />

        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}>
            <StatTile isDark={isDark} color="#2563eb" icon={<ApartmentOutlined />} title="Chức vụ trong mẫu" value={positionsQuery.data?.length || 0} />
          </Col>
          <Col xs={24} md={8}>
            <StatTile isDark={isDark} color="#16a34a" icon={<CheckCircleOutlined />} title="Số bậc đang áp dụng" value={soBacCu} />
          </Col>
          <Col xs={24} md={8}>
            <StatTile isDark={isDark} color="#d97706" icon={<FileDoneOutlined />} title="Bảng chưa áp dụng" value={pendingTables.length} />
          </Col>
        </Row>

        <Card style={{ borderRadius: 18, background: colors.card, borderColor: colors.border }}>
          <Steps
            size="small"
            current={currentIndex}
            items={visibleSteps.map((item) => ({ title: item.title, description: item.description, icon: item.icon }))}
            style={{ marginBottom: 24 }}
          />

          {step === "info" && (
            <Space direction="vertical" size={14} style={{ width: "100%", maxWidth: 560 }}>
              <div>
                <Text strong>Chức vụ</Text>
                <Select
                  showSearch
                  placeholder="Chọn chức vụ cần nhập bậc lương"
                  optionFilterProp="label"
                  style={{ width: "100%", marginTop: 6 }}
                  loading={positionsQuery.isLoading}
                  value={selectedPositionId}
                  onChange={setSelectedPositionId}
                  options={(positionsQuery.data || []).map((item) => ({
                    value: item.id_chuc_vu,
                    label: `${item.ten_chuc_vu} (${item.id_chuc_vu})`,
                  }))}
                />
              </div>

              {selectedPositionId && (
                <Card size="small" loading={positionHistoryQuery.isLoading} style={{ borderRadius: 12, background: isDark ? "#111827" : "#f8fafc" }}>
                  {activeTable ? (
                    <Space direction="vertical" size={4}>
                      <Space>
                        <Text strong>Bảng đang áp dụng:</Text>
                        <StatusBadge value={activeTable.trang_thai} labelMap={p1StatusLabelMap} colorMap={p1StatusColorMap} />
                      </Space>
                      <Text>Số bậc hiện tại: {soBacCu}</Text>
                      <Text>Lương mức giữa hiện tại: {formatMoney(activeTable.luong_muc_giua)} VND</Text>
                      <Text type="secondary">Ngày tạo: {formatDate(activeTable.ngay_tao)}</Text>
                    </Space>
                  ) : (
                    <Text type="secondary">Vị trí này chưa có bảng bậc P1 nào đang áp dụng.</Text>
                  )}
                  {pendingTables.length > 0 && (
                    <Alert
                      style={{ marginTop: 10 }}
                      type="info"
                      showIcon
                      message={`Đang có ${pendingTables.length} bảng chưa áp dụng cho vị trí này`}
                    />
                  )}
                </Card>
              )}
            </Space>
          )}

          {step === "salary" && (
            <Space direction="vertical" size={14} style={{ width: "100%", maxWidth: 560 }}>
              <Alert type="info" showIcon message={`Vị trí: ${selectedPosition?.ten_chuc_vu || selectedPositionId}`} />
              <div>
                <Text strong>Lương mức giữa</Text>
                <InputNumber
                  min={0}
                  style={{ width: "100%", marginTop: 6 }}
                  value={salaryMid || undefined}
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                  parser={(value) => Number(String(value || "").replace(/,/g, "")) as unknown as number}
                  addonAfter="VND"
                  onChange={(value) => setSalaryMid(Number(value || 0))}
                />
              </div>
            </Space>
          )}

          {step === "preview" && preview && previewRow && (
            <Space direction="vertical" size={12} style={{ width: "100%" }}>
              <Alert
                type={previewRow.hop_le ? "success" : "warning"}
                showIcon
                message={previewRow.hop_le ? "Bảng bậc hợp lệ" : "Bảng bậc chưa hợp lệ"}
                description={
                  previewRow.hop_le
                    ? `Cấu hình ${preview.cau_hinh_luong.id}: bậc giữa ${preview.bac_giua}, bước nhảy ${preview.buoc_nhay}%.`
                    : previewRow.loi.join(", ")
                }
              />
              <Table
                rowKey="bac"
                dataSource={previewRow.bang_bac}
                pagination={false}
                size="small"
                locale={{ emptyText: <EmptyState message="Không có dữ liệu bảng bậc" /> }}
                columns={[
                  { title: "Bậc", dataIndex: "bac", width: 100 },
                  { title: "Tỷ lệ", dataIndex: "ty_le", render: (value: number) => `${value}%` },
                  { title: "Lương", dataIndex: "luong", align: "right", render: (value: number) => `${formatMoney(value)} VND` },
                ]}
              />
            </Space>
          )}

          {step === "mapping" && (
            <Space direction="vertical" size={12} style={{ width: "100%" }}>
              <Alert
                type="warning"
                showIcon
                message="Số bậc thay đổi so với bảng đang áp dụng"
                description="Vui lòng chọn bậc mới tương ứng cho từng bậc cũ trước khi áp dụng."
              />
              <Table
                rowKey="tu_bac"
                dataSource={mappingRows}
                pagination={false}
                columns={[
                  { title: "Bậc cũ", dataIndex: "tu_bac", width: 100, align: "center" },
                  { title: "Lương cũ", dataIndex: "luong_cu", align: "right", render: (value: number) => `${formatMoney(value)} VND` },
                  {
                    title: "Bậc mới",
                    width: 240,
                    render: (_: unknown, record: MappingRow) => (
                      <Select
                        style={{ width: "100%" }}
                        placeholder="Chọn bậc đích"
                        value={record.den_bac}
                        options={(previewRow?.bang_bac || []).map((band) => ({
                          value: band.bac,
                          label: `Bậc ${band.bac} - ${formatMoney(band.luong)} VND`,
                        }))}
                        onChange={(value) =>
                          setMappingRows((current) =>
                            current.map((item) => (item.tu_bac === record.tu_bac ? { ...item, den_bac: value } : item)),
                          )
                        }
                      />
                    ),
                  },
                ]}
              />
            </Space>
          )}

          {step === "confirm" && previewRow && (
            <Space direction="vertical" size={14} style={{ width: "100%", maxWidth: 640 }}>
              <Alert
                type="info"
                showIcon
                message={`Vị trí: ${selectedPosition?.ten_chuc_vu} — lương mức giữa ${formatMoney(salaryMid)} VND — ${soBacMoi} bậc`}
                description={needsMapping ? "Áp dụng theo mapping bậc đã chọn." : "Số bậc không đổi, hệ thống giữ nguyên bậc hiện tại cho từng nhân viên."}
              />
              <div>
                <Text strong>Ngày hiệu lực</Text>
                <DatePicker
                  style={{ width: "100%", marginTop: 6 }}
                  value={applyDate}
                  format="DD/MM/YYYY"
                  onChange={(value) => setApplyDate(value || firstDayOfNextMonth())}
                />
              </div>
              <div>
                <Text strong>Lý do</Text>
                <Input.TextArea rows={3} style={{ marginTop: 6 }} value={applyReason} onChange={(event) => setApplyReason(event.target.value)} />
              </div>
            </Space>
          )}

          <Row justify="space-between" style={{ marginTop: 28 }}>
            <Button icon={<LeftOutlined />} disabled={currentIndex === 0} onClick={goBack}>
              Quay lại
            </Button>
            {step === "confirm" ? (
              <Button type="primary" danger icon={<CheckCircleOutlined />} onClick={() => setConfirmOpen(true)}>
                Áp dụng
              </Button>
            ) : (
              <Button type="primary" icon={<RightOutlined />} loading={previewMutation.isPending} onClick={goNext}>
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
        title="Xác nhận áp dụng bậc lương P1"
        message={`Hệ thống sẽ chuyển bảng cũ (nếu có) sang ngừng áp dụng và tạo quyết định lương cho nhân viên đang giữ vị trí "${selectedPosition?.ten_chuc_vu || ""}" từ ngày ${applyDate.format("DD/MM/YYYY")}. Bạn có chắc chắn muốn áp dụng?`}
        confirmText="Áp dụng"
        loading={submitMutation.isPending}
        onConfirm={() => submitMutation.mutate()}
      />
    </div>
  );
};

export default HRBacLuongViTri;

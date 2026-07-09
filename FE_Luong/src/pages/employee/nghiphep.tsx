import {
  Alert,
  Button,
  Card,
  Checkbox,
  Col,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Row,
  Select,
  Space,
  Steps,
  Table,
  Tabs,
  Tag,
  Typography,
  notification,
} from "antd";
import {
  CalendarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  HistoryOutlined,
  PaperClipOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import StatTile from "../../components/common/StatTile";
import EmptyState from "../../components/common/EmptyState";
import ConfirmationDialog from "../../components/common/ConfirmationDialog";
import FormModalLayout from "../../components/common/bocucmodalbieumau";
import { useAuth } from "../../context/xacthuccontext";
import { useTheme } from "../../context/giaodiencontext";
import { ThongTinCaNhan } from "../../services/api.service";
import { LeaveAPI } from "../../services/api.nghiphep";
import type { LeaveStatus } from "../../services/api.nghiphep";
import {
  LEAVE_REQUEST_LABEL,
  LeaveStatusBadge,
  LOAI_LY_DO_CON_OM_LABELS,
  colorOfMucHuong,
  formatMucHuong,
  formatNhomDieuKien,
} from "../../components/leave/statusMaps";
import { getLeaveErrorMessage } from "../../utils/leaveErrorMap";
import { ALLOWED_LEAVE_MA_LOAI, LEAVE_TYPE_META, filterAllowedLeaveOptions } from "../../utils/leaveTypes";

const { Title, Text } = Typography;

const formatDate = (value?: string | null) => {
  if (!value) return "--";
  if (String(value).includes("/")) return String(value);
  return new Date(value).toLocaleDateString("vi-VN");
};
const formatApiDate = (value: dayjs.Dayjs) => value.format("DD/MM/YYYY");
const numberValue = (value: any) => Number(value || 0);

const HISTORY_STATUSES: LeaveStatus[] = ["DA_DUYET", "TU_CHOI", "HUY"];
const TRACKING_STATUSES: LeaveStatus[] = ["CHO_DUYET", "CHO_HR_DUYET", "DA_DUYET"];

export default function EmployeeLeavePage() {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const [form] = Form.useForm();
  const [attachForm] = Form.useForm();
  const [items, setItems] = useState<any[]>([]);
  const [leaveOptions, setLeaveOptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("create");
  const [step, setStep] = useState(0);
  const [historyStatusFilter, setHistoryStatusFilter] = useState("");
  const [keyword, setKeyword] = useState("");
  const [cancelTarget, setCancelTarget] = useState<any>(null);
  const [cancelling, setCancelling] = useState(false);
  const [attachTarget, setAttachTarget] = useState<any>(null);
  const [attaching, setAttaching] = useState(false);
  const [step0Error, setStep0Error] = useState<string | null>(null);
  const [notificationApi, contextHolder] = notification.useNotification();

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#1e293b" : "#ffffff",
    soft: isDark ? "#111827" : "#f8fafc",
    border: isDark ? "#334155" : "#e5e7eb",
    text: isDark ? "#f8fafc" : "#0f172a",
    sub: isDark ? "#94a3b8" : "#64748b",
  };

  const fetchData = async () => {
    if (!user?.cccd) return;
    setLoading(true);
    try {
      // Từng lệnh gọi được xử lý độc lập (không dùng Promise.all): nếu 1 API lỗi,
      // các API còn lại vẫn phải cập nhật được dữ liệu — trước đây 1 API lỗi làm
      // leaveOptions luôn rỗng, khiến toàn bộ 4 thẻ loại nghỉ bị disable và không
      // ai tạo được đơn.
      const [requestResult, optionResult, profileResult] = await Promise.allSettled([
        LeaveAPI.listMyLeaveRequests(),
        LeaveAPI.getMyLeaveOptions({ nam: new Date().getFullYear() }),
        ThongTinCaNhan(),
      ]);

      if (requestResult.status === "fulfilled") {
        setItems(requestResult.value.data?.data || []);
      }

      if (optionResult.status === "fulfilled") {
        const rawOptions = filterAllowedLeaveOptions<any>(optionResult.value.data?.data || []);
        // /me/options đã tự lọc thai sản theo giới tính, giữ thêm kiểm tra phòng
        // hờ khi backend trả nguyên profile chưa cập nhật giới tính.
        const gender =
          (profileResult.status === "fulfilled" ? profileResult.value.data?.data?.ca_nhan?.gioi_tinh : undefined) ??
          rawOptions[0]?.gioi_tinh_nhan_vien;
        setLeaveOptions(
          rawOptions.filter((item: any) => !(gender === true && item.ma_loai === "THAI_SAN")),
        );
      } else {
        setLeaveOptions([]);
      }

      const failed = [requestResult, optionResult, profileResult].find((r) => r.status === "rejected") as
        | PromiseRejectedResult
        | undefined;
      if (failed) {
        notificationApi.error({
          message: "Một số dữ liệu nghỉ phép chưa tải được",
          description: getLeaveErrorMessage(failed.reason, "Không thể kết nối đến máy chủ. Bấm Tải lại để thử lại."),
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.cccd]);

  // ===== Bước 1: chọn loại nghỉ + đối tượng =====
  const selectedLoaiNghi = Form.useWatch("id_loai_nghi", form);
  const selectedTargetId = Form.useWatch("id_doi_tuong_nghi", form);
  const selectedOption = useMemo(
    () => leaveOptions.find((item) => item.id_loai_nghi === selectedLoaiNghi),
    [leaveOptions, selectedLoaiNghi],
  );
  const targetOptions = selectedOption?.doi_tuong_nghi_phep || [];
  const isMaternityType = selectedOption?.ma_loai === "THAI_SAN";
  const isSickType = selectedOption?.ma_loai === "OM_DAU";
  const isManualRangeType = selectedOption?.ma_loai === "NAM" || selectedOption?.ma_loai === "KHONG_LUONG";
  const requiresTargetChoice = isMaternityType && targetOptions.length > 0;
  const selectedTarget = useMemo(
    () => targetOptions.find((t: any) => t.id_doi_tuong_nghi === selectedTargetId),
    [targetOptions, selectedTargetId],
  );
  const maDoiTuong = selectedTarget?.ma_doi_tuong;
  const isKhamThai = maDoiTuong === "KHAM_THAI";
  const isMaternityCase = isMaternityType && maDoiTuong && maDoiTuong !== "KHAM_THAI";
  const isConOm = isSickType && maDoiTuong === "CON_OM";

  const pickType = (maLoai: string) => {
    const option = leaveOptions.find((item) => item.ma_loai === maLoai);
    if (!option) return;
    form.resetFields();
    form.setFieldsValue({ id_loai_nghi: option.id_loai_nghi });
    setStep0Error(null);
  };

  // ===== Bước 2: chọn thời gian =====
  const watchedTuoiThai = Form.useWatch("tuoi_thai", form);
  const watchedBuoiNghi = Form.useWatch("buoi_nghi", form);
  const isHalfDay = watchedBuoiNghi === "SANG" || watchedBuoiNghi === "CHIEU";
  const needsExplicitDenNgay = isManualRangeType && !isHalfDay;

  // ===== Điều hướng wizard =====
  const stepFields: Record<number, string[]> = {
    0: requiresTargetChoice ? ["id_loai_nghi", "id_doi_tuong_nghi"] : ["id_loai_nghi"],
    1: [
      "tu_ngay",
      ...(needsExplicitDenNgay ? ["den_ngay"] : []),
      ...(isKhamThai ? ["lan_kham_thai"] : []),
      ...(isMaternityCase ? ["tuoi_thai"] : []),
      ...(isConOm ? ["loai_ly_do", "id_nguoi_lien_quan"] : []),
    ],
    2: [],
    3: [],
  };

  const goNext = async () => {
    try {
      await form.validateFields(stepFields[step]);
      setStep0Error(null);
      setStep((s) => s + 1);
    } catch {
      // Trường id_loai_nghi dùng Form.Item noStyle nên antd không hiển thị lỗi
      // ở đâu cả — hiện Alert riêng để người dùng biết vì sao không đi tiếp được.
      if (step === 0 && !selectedLoaiNghi) {
        setStep0Error("Vui lòng chọn một loại nghỉ để tiếp tục.");
      }
    }
  };
  const goBack = () => setStep((s) => Math.max(0, s - 1));

  const resetWizard = () => {
    form.resetFields();
    setStep(0);
  };

  const submit = async (values: any) => {
    setSaving(true);
    try {
      await LeaveAPI.createLeaveRequest({
        id_loai_nghi: values.id_loai_nghi,
        id_doi_tuong_nghi: selectedTarget?.id_doi_tuong_nghi,
        tu_ngay: formatApiDate(values.tu_ngay),
        den_ngay: needsExplicitDenNgay && values.den_ngay ? formatApiDate(values.den_ngay) : undefined,
        buoi_nghi: isHalfDay ? values.buoi_nghi : undefined,
        ly_do: values.ly_do,
        lan_kham_thai: isKhamThai ? values.lan_kham_thai : undefined,
        tuoi_thai: isMaternityCase ? values.tuoi_thai : undefined,
        du_dieu_kien_bhxh: isMaternityCase ? Boolean(values.du_dieu_kien_bhxh) : undefined,
        loai_ly_do: isConOm ? values.loai_ly_do : undefined,
        id_nguoi_lien_quan: isConOm ? values.id_nguoi_lien_quan : undefined,
        tep_dinh_kem: values.tep_dinh_kem?.trim() || undefined,
      });
      notificationApi.success({ message: "Đã gửi đơn nghỉ phép" });
      resetWizard();
      await fetchData();
      setActiveTab("status");
    } catch (error: any) {
      notificationApi.error({
        message: "Không gửi được đơn nghỉ phép",
        description: getLeaveErrorMessage(error, "Kiểm tra lại hạn mức hoặc đổi loại nghỉ phù hợp."),
      });
    } finally {
      setSaving(false);
    }
  };

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await LeaveAPI.cancelLeaveRequest(cancelTarget.id_don_nghi);
      notificationApi.success({ message: "Đã hủy đơn nghỉ phép" });
      setCancelTarget(null);
      await fetchData();
    } catch (error: any) {
      notificationApi.error({
        message: "Không hủy được đơn",
        description: getLeaveErrorMessage(error, "Không thể kết nối đến máy chủ."),
      });
    } finally {
      setCancelling(false);
    }
  };

  const openAttach = (record: any) => {
    attachForm.resetFields();
    setAttachTarget(record);
  };
  const submitAttach = async (values: any) => {
    if (!attachTarget) return;
    setAttaching(true);
    try {
      await LeaveAPI.updateLeaveAttachment(attachTarget.id_don_nghi, values.tep_dinh_kem);
      notificationApi.success({ message: "Đã bổ sung minh chứng" });
      setAttachTarget(null);
      await fetchData();
    } catch (error: any) {
      notificationApi.error({
        message: "Không lưu được minh chứng",
        description: getLeaveErrorMessage(error, "Không thể kết nối đến máy chủ."),
      });
    } finally {
      setAttaching(false);
    }
  };

  // ===== Danh sách cho Tab 2 (lịch sử) và Tab 3 (theo dõi) =====
  const historyItems = useMemo(() => {
    const rows = items.filter((item) => HISTORY_STATUSES.includes(item.trang_thai));
    const filtered = historyStatusFilter ? rows.filter((r) => r.trang_thai === historyStatusFilter) : rows;
    const q = keyword.trim().toLowerCase();
    if (!q) return filtered;
    return filtered.filter((item) =>
      [item.id_don_nghi, item.loai_nghi_phep?.ten_loai, item.ly_do]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q)),
    );
  }, [items, historyStatusFilter, keyword]);

  const trackingItems = useMemo(
    () => items.filter((item) => TRACKING_STATUSES.includes(item.trang_thai)),
    [items],
  );

  const stats = useMemo(() => {
    const pending = items.filter((item) => ["CHO_DUYET", "CHO_HR_DUYET"].includes(item.trang_thai)).length;
    const approvedDays = items
      .filter((item) => item.trang_thai === "DA_DUYET")
      .reduce((sum, item) => sum + numberValue(item.so_ngay_duyet ?? item.so_ngay_yeu_cau), 0);
    const remaining = leaveOptions.reduce((sum, item) => sum + numberValue(item.han_muc?.so_ngay_con_lai), 0);
    return { pending, approvedDays, remaining, optionCount: leaveOptions.length };
  }, [items, leaveOptions]);

  const quota = selectedOption?.han_muc;
  const applicablePolicy = selectedTarget?.chinh_sach || selectedOption?.chinh_sach_phu_hop || selectedOption?.chinh_sach_mac_dinh;

  // ===== Nội dung wizard =====
  const stepTitles = ["Chọn loại nghỉ", "Chọn thời gian", "Nhập lý do", "Đính kèm minh chứng", "Xem lại & gửi"];

  const renderStep0 = () => (
    <Space direction="vertical" size={16} style={{ width: "100%" }}>
      {leaveOptions.length === 0 ? (
        <Alert
          type="warning"
          showIcon
          message="Không có loại nghỉ nào khả dụng"
          description="Không tải được danh sách loại nghỉ phép hoặc bạn chưa được cấp hạn mức năm nay. Bấm 'Tải lại' ở đầu trang hoặc liên hệ HR để được cấp hạn mức."
        />
      ) : null}
      {step0Error ? <Alert type="error" showIcon message={step0Error} /> : null}
      <Row gutter={[14, 14]}>
        {ALLOWED_LEAVE_MA_LOAI.map((maLoai) => {
          const option = leaveOptions.find((item) => item.ma_loai === maLoai);
          const meta = LEAVE_TYPE_META[maLoai];
          const disabled = !option;
          const active = selectedOption?.ma_loai === maLoai;
          return (
            <Col xs={12} md={6} key={maLoai}>
              <Card
                hoverable={!disabled}
                onClick={() => !disabled && pickType(maLoai)}
                style={{
                  borderRadius: 18,
                  textAlign: "center",
                  cursor: disabled ? "not-allowed" : "pointer",
                  opacity: disabled ? 0.45 : 1,
                  border: active ? "2px solid #2563eb" : `1px solid ${colors.border}`,
                  background: colors.card,
                }}
              >
                <div style={{ fontSize: 34 }}>{meta.emoji}</div>
                <Title level={5} style={{ margin: "8px 0 0", color: colors.text }}>
                  {meta.shortLabel}
                </Title>
                {disabled && (
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    Không khả dụng
                  </Text>
                )}
              </Card>
            </Col>
          );
        })}
      </Row>
      <Form.Item name="id_loai_nghi" rules={[{ required: true, message: "Chọn một loại nghỉ" }]} noStyle>
        <Input type="hidden" />
      </Form.Item>

      {selectedOption ? (
        <Card size="small" style={{ background: colors.soft, borderColor: colors.border }}>
          <Space direction="vertical" size={6} style={{ width: "100%" }}>
            <Tag color={selectedOption.huong_luong ? "green" : "orange"}>
              {selectedOption.huong_luong ? "Hưởng lương" : "Không hưởng lương"}
            </Tag>
            {quota ? (
              <Text>
                Hạn mức năm {selectedOption.nam}: <strong>{numberValue(quota.so_ngay_con_lai)}</strong> ngày còn lại
                / {numberValue(quota.so_ngay_duoc_nghi)} ngày được nghỉ
              </Text>
            ) : (
              <Text type="secondary">Loại nghỉ này không theo hạn mức cố định — HR duyệt từng đơn.</Text>
            )}
          </Space>
        </Card>
      ) : null}

      {targetOptions.length > 0 ? (
        <Form.Item
          name="id_doi_tuong_nghi"
          label="Đối tượng áp dụng"
          rules={requiresTargetChoice ? [{ required: true, message: "Chọn đối tượng nghỉ" }] : []}
        >
          <Select
            allowClear={!requiresTargetChoice}
            placeholder="Chọn đối tượng áp dụng"
            options={targetOptions.map((t: any) => ({ value: t.id_doi_tuong_nghi, label: t.ten_doi_tuong }))}
          />
        </Form.Item>
      ) : null}
      {isSickType && !requiresTargetChoice ? (
        <Text type="secondary" style={{ fontSize: 12.5 }}>
          Không chọn đối tượng: hệ thống hiểu là ốm đau thông thường của bản thân.
        </Text>
      ) : null}
    </Space>
  );

  const renderStep1 = () => (
    <Space direction="vertical" size={16} style={{ width: "100%" }}>
      <Row gutter={14}>
        <Col xs={24} md={12}>
          <Form.Item name="tu_ngay" label="Từ ngày" rules={[{ required: true, message: "Chọn ngày bắt đầu" }]}>
            <DatePicker format="DD/MM/YYYY" style={{ width: "100%" }} />
          </Form.Item>
        </Col>
        {isManualRangeType ? (
          <>
            <Col xs={24} md={12}>
              <Form.Item name="buoi_nghi" label="Buổi nghỉ" initialValue="CA_NGAY">
                <Select
                  options={[
                    { value: "CA_NGAY", label: "Cả ngày" },
                    { value: "SANG", label: "Nửa ngày - Sáng" },
                    { value: "CHIEU", label: "Nửa ngày - Chiều" },
                  ]}
                />
              </Form.Item>
            </Col>
            {needsExplicitDenNgay ? (
              <Col xs={24} md={12}>
                <Form.Item name="den_ngay" label="Đến ngày" rules={[{ required: true, message: "Chọn ngày kết thúc" }]}>
                  <DatePicker format="DD/MM/YYYY" style={{ width: "100%" }} />
                </Form.Item>
              </Col>
            ) : null}
          </>
        ) : (
          <Col xs={24} md={12}>
            <Alert type="info" showIcon message="Ngày kết thúc và số ngày nghỉ sẽ do hệ thống tự tính theo quy định." />
          </Col>
        )}
      </Row>

      {isKhamThai ? (
        <Form.Item
          name="lan_kham_thai"
          label="Lần khám thai (1–5)"
          rules={[
            { required: true, message: "Nhập lần khám thai" },
            { type: "number", min: 1, max: 5, message: "Lần khám phải từ 1 đến 5" },
          ]}
        >
          <InputNumber min={1} max={5} style={{ width: "100%" }} />
        </Form.Item>
      ) : null}

      {isMaternityCase ? (
        <>
          <Form.Item
            name="tuoi_thai"
            label="Tuổi thai (tuần)"
            rules={[
              { required: true, message: "Nhập tuổi thai (tuần)" },
              { type: "number", min: 1, max: 50, message: "Tuổi thai phải từ 1 đến 50 tuần" },
            ]}
          >
            <InputNumber min={1} max={50} style={{ width: "100%" }} addonAfter="tuần" />
          </Form.Item>
          {numberValue(watchedTuoiThai) >= 22 ? (
            <Form.Item name="du_dieu_kien_bhxh" valuePropName="checked">
              <Checkbox>Đã đủ điều kiện BHXH để hưởng chế độ sinh con (đóng BHXH đủ theo quy định)</Checkbox>
            </Form.Item>
          ) : null}
        </>
      ) : null}

      {isConOm ? (
        <Row gutter={14}>
          <Col xs={24} md={12}>
            <Form.Item name="loai_ly_do" label="Trường hợp" rules={[{ required: true, message: "Chọn trường hợp" }]}>
              <Select
                options={Object.entries(LOAI_LY_DO_CON_OM_LABELS).map(([value, label]) => ({ value, label }))}
              />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              name="id_nguoi_lien_quan"
              label="Mã định danh con"
              rules={[
                { required: true, message: "Nhập CCCD/mã định danh của con" },
                { len: 12, message: "Mã định danh phải 12 ký tự" },
              ]}
            >
              <Input placeholder="012345678901" maxLength={12} />
            </Form.Item>
          </Col>
        </Row>
      ) : null}

      {applicablePolicy ? (
        <Tag color="blue">
          Chính sách áp dụng: tối đa {applicablePolicy.so_ngay} ngày
          {applicablePolicy.nhom_dieu_kien ? ` · ${formatNhomDieuKien(applicablePolicy.nhom_dieu_kien)}` : ""}
        </Tag>
      ) : null}
    </Space>
  );

  const renderStep2 = () => (
    <Form.Item name="ly_do" label="Lý do nghỉ">
      <Input.TextArea rows={5} placeholder="Nhập lý do nghỉ phép (không bắt buộc)" />
    </Form.Item>
  );

  const renderStep3 = () => (
    <Space direction="vertical" size={10} style={{ width: "100%" }}>
      <Alert
        type="info"
        showIcon
        message="Có thể bổ sung minh chứng sau khi gửi đơn"
        description="Đây là ô nhập đường dẫn/mã tham chiếu chứng từ (giấy ra viện, giấy khai sinh...), không phải upload file. Có thể để trống và bổ sung sau ở tab Theo dõi trạng thái."
      />
      <Form.Item name="tep_dinh_kem" label="Đính kèm minh chứng (URL/mã tham chiếu)">
        <Input placeholder="VD: https://... hoặc số hiệu văn bản" maxLength={500} />
      </Form.Item>
    </Space>
  );

  const renderStep4 = () => {
    const values = form.getFieldsValue();
    return (
      <Space direction="vertical" size={12} style={{ width: "100%" }}>
        <Card size="small" style={{ background: colors.soft, borderColor: colors.border }}>
          <Space direction="vertical" size={6}>
            <Text>
              Loại nghỉ: <strong>{selectedOption ? `${LEAVE_TYPE_META[selectedOption.ma_loai]?.emoji || ""} ${selectedOption.ten_loai}` : "--"}</strong>
            </Text>
            {selectedTarget ? (
              <Text>
                Đối tượng: <strong>{selectedTarget.ten_doi_tuong}</strong>
              </Text>
            ) : null}
            <Text>
              Từ ngày: <strong>{values.tu_ngay ? formatApiDate(values.tu_ngay) : "--"}</strong>
              {needsExplicitDenNgay ? (
                <>
                  {" "}
                  · Đến ngày: <strong>{values.den_ngay ? formatApiDate(values.den_ngay) : "--"}</strong>
                </>
              ) : null}
              {isHalfDay ? " · Nửa ngày" : ""}
            </Text>
            {values.ly_do ? <Text>Lý do: {values.ly_do}</Text> : null}
            {values.tep_dinh_kem ? <Text>Minh chứng: {values.tep_dinh_kem}</Text> : null}
          </Space>
        </Card>
        <Alert
          type="warning"
          showIcon
          message="Số ngày nghỉ chính thức và mức hưởng lương sẽ do hệ thống tính khi bạn gửi đơn"
          description={
            quota
              ? `Hạn mức hiện còn ${numberValue(quota.so_ngay_con_lai)} ngày — hệ thống sẽ kiểm tra lại khi gửi đơn.`
              : "Loại nghỉ này không theo hạn mức cố định, HR sẽ duyệt từng đơn theo chính sách áp dụng."
          }
        />
      </Space>
    );
  };

  const stepContents = [renderStep0(), renderStep1(), renderStep2(), renderStep3(), renderStep4()];

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      {contextHolder}
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <PageHeader
          isDark={isDark}
          icon={<CalendarOutlined />}
          title="Nghỉ phép của tôi"
          subtitle="Tạo đơn, theo dõi trạng thái duyệt và xem lịch sử nghỉ phép."
          extra={
            <Button icon={<ReloadOutlined />} onClick={fetchData} loading={loading} style={{ borderRadius: 12 }}>
              Tải lại
            </Button>
          }
        />

        <Row gutter={[16, 16]}>
          <Col xs={24} md={6}><StatTile isDark={isDark} color="#2563eb" icon={<CalendarOutlined />} title="Loại nghỉ có thể dùng" value={stats.optionCount} /></Col>
          <Col xs={24} md={6}><StatTile isDark={isDark} color="#d97706" icon={<ClockCircleOutlined />} title="Đơn chờ duyệt" value={stats.pending} /></Col>
          <Col xs={24} md={6}><StatTile isDark={isDark} color="#16a34a" icon={<CheckCircleOutlined />} title="Ngày đã duyệt" value={stats.approvedDays} suffix="ngày" /></Col>
          <Col xs={24} md={6}><StatTile isDark={isDark} color="#7c3aed" icon={<HistoryOutlined />} title="Hạn mức còn lại" value={stats.remaining} suffix="ngày" /></Col>
        </Row>

        <Card style={{ borderRadius: 22, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={[
              {
                key: "create",
                label: "Tạo đơn nghỉ",
                children: (
                  <Form form={form} layout="vertical" onFinish={submit}>
                    <Steps current={step} items={stepTitles.map((title) => ({ title }))} style={{ marginBottom: 28 }} />
                    {/* Tất cả các bước luôn được mount (chỉ ẩn/hiện bằng CSS) — antd Form.Item
                        sẽ xóa giá trị field khi unmount, nên không thể chỉ render mỗi bước hiện tại. */}
                    <div style={{ minHeight: 260 }}>
                      {stepContents.map((content, index) => (
                        <div key={index} style={{ display: step === index ? "block" : "none" }}>
                          {content}
                        </div>
                      ))}
                    </div>
                    <Row justify="end" style={{ marginTop: 24, borderTop: `1px solid ${colors.border}`, paddingTop: 18 }}>
                      <Space>
                        {step > 0 ? <Button onClick={goBack}>Quay lại</Button> : null}
                        {step < stepContents.length - 1 ? (
                          <Button type="primary" onClick={goNext}>Tiếp tục</Button>
                        ) : (
                          <Button type="primary" loading={saving} onClick={() => form.submit()}>
                            Gửi đơn
                          </Button>
                        )}
                      </Space>
                    </Row>
                  </Form>
                ),
              },
              {
                key: "history",
                label: "Lịch sử nghỉ phép",
                children: (
                  <Space direction="vertical" size={14} style={{ width: "100%" }}>
                    <Row gutter={[12, 12]}>
                      <Col xs={24} md={12}>
                        <Input.Search
                          allowClear
                          placeholder="Tìm mã đơn, loại nghỉ, lý do..."
                          onSearch={setKeyword}
                          onChange={(e) => setKeyword(e.target.value)}
                        />
                      </Col>
                      <Col xs={24} md={12}>
                        <Select
                          value={historyStatusFilter}
                          onChange={setHistoryStatusFilter}
                          style={{ width: "100%" }}
                          options={[
                            { value: "", label: "Tất cả trạng thái" },
                            ...HISTORY_STATUSES.map((s) => ({ value: s, label: LEAVE_REQUEST_LABEL[s] })),
                          ]}
                        />
                      </Col>
                    </Row>
                    <Table
                      rowKey="id_don_nghi"
                      loading={loading}
                      dataSource={historyItems}
                      locale={{ emptyText: <EmptyState message="Chưa có đơn nghỉ phép trong lịch sử" /> }}
                      scroll={{ x: 1400 }}
                      columns={[
                        { title: "Mã đơn", dataIndex: "id_don_nghi", width: 120 },
                        { title: "Loại nghỉ", width: 170, render: (_, r) => r.loai_nghi_phep?.ten_loai || "--" },
                        { title: "Đối tượng", width: 130, render: (_, r) => r.doi_tuong_nghi_phep?.ten_doi_tuong || "--" },
                        { title: "Từ ngày", dataIndex: "tu_ngay", width: 110, render: formatDate },
                        { title: "Đến ngày", dataIndex: "den_ngay", width: 110, render: formatDate },
                        { title: "Số ngày", dataIndex: "so_ngay_yeu_cau", width: 90 },
                        {
                          title: "Mức hưởng",
                          width: 130,
                          render: (_, r) =>
                            r.muc_huong_luong ? <Tag color={colorOfMucHuong(r.muc_huong_luong)}>{formatMucHuong(r.muc_huong_luong)}</Tag> : "--",
                        },
                        { title: "Lý do", dataIndex: "ly_do", width: 220, ellipsis: true },
                        {
                          title: "Trạng thái",
                          dataIndex: "trang_thai",
                          width: 130,
                          render: (value: string) => <LeaveStatusBadge kind="request" value={value} />,
                        },
                        { title: "Ghi chú duyệt", dataIndex: "ghi_chu_duyet", width: 200, ellipsis: true },
                      ]}
                    />
                  </Space>
                ),
              },
              {
                key: "status",
                label: "Theo dõi trạng thái",
                children: (
                  <Space direction="vertical" size={14} style={{ width: "100%" }}>
                    {trackingItems.length === 0 ? (
                      <EmptyState message="Không có đơn nào đang xử lý" description="Đơn mới tạo hoặc đã duyệt gần đây sẽ hiển thị ở đây." />
                    ) : (
                      trackingItems.map((item) => {
                        const stageIndex = item.trang_thai === "CHO_DUYET" ? 0 : item.trang_thai === "CHO_HR_DUYET" ? 1 : 2;
                        const canCancel = ["CHO_DUYET", "CHO_HR_DUYET"].includes(item.trang_thai);
                        return (
                          <Card key={item.id_don_nghi} style={{ borderRadius: 16, border: `1px solid ${colors.border}`, background: colors.card }}>
                            <Row justify="space-between" align="top" gutter={[16, 16]}>
                              <Col xs={24} md={14}>
                                <Space direction="vertical" size={4}>
                                  <Text strong>{item.id_don_nghi} · {item.loai_nghi_phep?.ten_loai}</Text>
                                  <Text type="secondary">
                                    {formatDate(item.tu_ngay)} {item.den_ngay ? `- ${formatDate(item.den_ngay)}` : ""}
                                    {item.so_ngay_yeu_cau ? ` · ${item.so_ngay_yeu_cau} ngày` : ""}
                                  </Text>
                                  <Steps
                                    size="small"
                                    current={stageIndex}
                                    items={[
                                      { title: "Trưởng phòng duyệt" },
                                      { title: "HR duyệt" },
                                      { title: "Hoàn tất" },
                                    ]}
                                  />
                                  {item.trang_thai === "DA_DUYET" ? (
                                    <Tag color="green">Đã cập nhật Attendance</Tag>
                                  ) : null}
                                </Space>
                              </Col>
                              <Col xs={24} md={10} style={{ textAlign: "right" }}>
                                <Space wrap>
                                  {!item.tep_dinh_kem ? (
                                    <Button icon={<PaperClipOutlined />} onClick={() => openAttach(item)}>
                                      Thêm minh chứng
                                    </Button>
                                  ) : null}
                                  {canCancel ? (
                                    <Button danger onClick={() => setCancelTarget(item)}>
                                      Hủy đơn
                                    </Button>
                                  ) : null}
                                </Space>
                              </Col>
                            </Row>
                          </Card>
                        );
                      })
                    )}
                  </Space>
                ),
              },
            ]}
          />
        </Card>
      </Space>

      <ConfirmationDialog
        open={Boolean(cancelTarget)}
        setOpen={(v) => !v && setCancelTarget(null)}
        isDark={isDark}
        title="Hủy đơn nghỉ phép"
        message={`Bạn có chắc muốn hủy đơn ${cancelTarget?.id_don_nghi || ""}? Hành động này không thể hoàn tác.`}
        confirmText="Hủy đơn"
        loading={cancelling}
        onConfirm={confirmCancel}
      />

      <FormModalLayout
        open={Boolean(attachTarget)}
        setOpen={(v) => !v && setAttachTarget(null)}
        isDark={isDark}
        title={`Bổ sung minh chứng — ${attachTarget?.id_don_nghi || ""}`}
        submitText="Lưu minh chứng"
        loading={attaching}
        width={520}
        onSubmit={() => attachForm.submit()}
      >
        <Form form={attachForm} layout="vertical" onFinish={submitAttach}>
          <Form.Item
            name="tep_dinh_kem"
            label="Đường dẫn/mã tham chiếu minh chứng"
            rules={[{ required: true, message: "Nhập đường dẫn/mã tham chiếu minh chứng" }]}
          >
            <Input placeholder="VD: https://... hoặc số hiệu văn bản" maxLength={500} />
          </Form.Item>
        </Form>
      </FormModalLayout>
    </div>
  );
}

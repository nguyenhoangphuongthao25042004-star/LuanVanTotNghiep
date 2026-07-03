import {
  Button,
  Card,
  Col,
  DatePicker,
  Empty,
  Form,
  Input,
  InputNumber,
  notification,
  Progress,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
} from "antd";
import {
  CalendarOutlined,
  CloseCircleOutlined,
  FileAddOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import FormModalLayout from "../../components/common/bocucmodalbieumau";
import { useAuth } from "../../context/xacthuccontext";
import { useTheme } from "../../context/giaodiencontext";
import { ThongTinCaNhan } from "../../services/api.service";
import { LeaveAPI } from "../../services/api.nghiphep";
import type { LeaveStatus } from "../../services/api.nghiphep";
import {
  classifyMaternityCase,
  getMaternityDaysByTuoiThai,
  MAX_KHAM_THAI_LAN,
  MAX_KHAM_THAI_NGAY_LAM_VIEC,
  MATERNITY_DAYS_TABLE,
} from "../../utils/quydinhthaisan";
import {
  CHAM_CON_OM_TABLE,
  DUONG_SUC_OM_TABLE,
  DUONG_SUC_TS_TABLE,
  colorOfMucHuong,
  formatMucHuong,
  formatNhomDieuKien,
  isLoaiNghiDuongSucOm,
  isLoaiNghiDuongSucTs,
  isLoaiNghiOmDau,
  isLoaiNghiPhepNam,
  isLoaiNghiViecRieng,
  resolveLoaiNghiMatch,
  VIEC_RIENG_TABLE,
} from "../../utils/quydinhnghiphep";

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

const formatApiDate = (value: dayjs.Dayjs) => value.format("DD/MM/YYYY");

const numberValue = (value: any) => Number(value || 0);
const addLeaveDays = (start: dayjs.Dayjs, days: number) =>
  start.add(Math.max(1, Number(days || 1)) - 1, "day");
const countLeaveDays = (start?: dayjs.Dayjs, end?: dayjs.Dayjs) => {
  if (!start || !end) return 0;
  return Math.max(0, end.startOf("day").diff(start.startOf("day"), "day") + 1);
};
const normalizeText = (value?: string) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase();
const isMaternityLeave = (item: any) => {
  const key = `${normalizeText(item?.ma_loai)} ${normalizeText(item?.ten_loai)}`;
  return key.includes("THAI_SAN") || key.includes("THAI SAN");
};

const errorMap: Record<string, string> = {
  DUPLICATE_ID: "Mã đơn nghỉ phép đã tồn tại.",
  NHAN_VIEN_NOT_FOUND: "Không tìm thấy thông tin nhân viên.",
  LOAI_NGHI_PHEP_NOT_FOUND: "Loại nghỉ phép không tồn tại hoặc đã bị khóa.",
  CHINH_SACH_NGHI_PHEP_NOT_FOUND: "Chưa cấu hình chính sách nghỉ phép cho năm nay.",
  DOI_TUONG_NGHI_PHEP_NOT_FOUND: "Không tìm thấy đối tượng nghỉ phép.",
  DOI_TUONG_KHONG_THUOC_LOAI_NGHI: "Đối tượng không khớp với loại nghỉ phép.",
  DOI_TUONG_THAI_SAN_KHONG_PHU_HOP_GIOI_TINH: "Đối tượng nghỉ thai sản không phù hợp với giới tính.",
  NAM_KHONG_DUOC_TAO_NGHI_THAI_SAN_LAO_DONG_NU: "Nhân viên nam không thể tạo đơn nghỉ thai sản dành cho lao động nữ.",
  HAN_MUC_NGHI_PHEP_NOT_FOUND: "Không tìm thấy hạn mức nghỉ phép của nhân viên.",
  KHONG_DU_NGAY_PHEP: "Số ngày phép còn lại không đủ.",
  DEN_NGAY_REQUIRED: "Vui lòng chọn ngày kết thúc nghỉ.",
  INVALID_DATE_RANGE: "Khoảng thời gian nghỉ không hợp lệ.",
  VUOT_SO_NGAY_CHINH_SACH: "Số ngày nghỉ vượt quá giới hạn của chính sách/quy định.",
  VUOT_SO_LAN_KHAM_THAI: "Vượt quá số lần khám thai tối đa trong năm (5 lần).",
  VUOT_SO_NGAY_THAI_LUU: "Vượt quá số ngày nghỉ thai lưu tối đa theo quy định.",
  THIEU_LAN_KHAM: "Vui lòng điền lần khám thai.",
  THIEU_TUOI_THAI: "Vui lòng điền tuổi thai.",
  DON_NGHI_BI_TRUNG: "Khoảng thời gian nghỉ bị trùng với một đơn khác đang chờ duyệt hoặc đã duyệt.",
  NV_DA_NGHI_VIEC: "Nhân viên đã nghỉ việc, không thể tạo đơn.",
  CHUA_DU_DIEU_KIEN_DUONG_SUC: "Chưa đủ điều kiện dưỡng sức (Yêu cầu phải có từ 30 ngày nghỉ ốm đau được duyệt trong năm).",
  CHUA_DU_DIEU_KIEN_DUONG_SUC_THAI_SAN: "Chưa đủ điều kiện dưỡng sức sau thai sản (Phải tạo đơn trong vòng 30 ngày kể từ ngày kết thúc nghỉ thai sản đã duyệt).",
  LOAI_LY_DO_KHONG_PH_HOP: "Lý do nghỉ chi tiết không hợp lệ.",
  LOAI_LY_DO_REQUIRED: "Vui lòng chọn lý do chi tiết.",
  ID_NGUOI_LIEN_QUAN_INVALID: "Mã định danh con không hợp lệ (yêu cầu 12 ký tự số).",
  CHUA_CO_CHINH_SACH_PH_HOP: "Không tìm thấy chính sách nghỉ phép phù hợp cho trường hợp của bạn."
};

const createLeaveRequestId = () => `DN${Date.now().toString(36).toUpperCase().slice(-8)}`;

export default function EmployeeLeavePage() {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const [form] = Form.useForm();
  const [items, setItems] = useState<any[]>([]);
  const [leaveOptions, setLeaveOptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [typeFilter, setTypeFilter] = useState<string>("");
  const [keyword, setKeyword] = useState("");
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
      const params = {
        ...(statusFilter ? { trang_thai: statusFilter as LeaveStatus } : {}),
        ...(typeFilter ? { id_loai_nghi: typeFilter } : {}),
      };
      const [requestRes, optionRes, profileRes] = await Promise.all([
        LeaveAPI.listMyLeaveRequests(params),
        LeaveAPI.getMyLeaveOptions({ nam: new Date().getFullYear() }),
        ThongTinCaNhan(),
      ]);
      setItems(requestRes.data?.data || []);
      const rawOptions = optionRes.data?.data || [];
      const gender = profileRes.data?.data?.ca_nhan?.gioi_tinh ?? rawOptions[0]?.gioi_tinh_nhan_vien;
      setLeaveOptions(
        rawOptions.filter(
          (item: any) => !(gender === true && isMaternityLeave(item)),
        ),
      );
    } catch (error: any) {
      const msg = error.response?.data?.message || "";
      const friendlyMsg = errorMap[msg] || msg || "Không thể kết nối đến máy chủ.";
      notificationApi.error({ message: "Không tải được dữ liệu nghỉ phép", description: friendlyMsg });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, [user?.cccd, statusFilter, typeFilter]);

  const selectedLeaveType = Form.useWatch("id_loai_nghi", form);
  const selectedDays = Form.useWatch("so_ngay_nghi", form);
  const selectedStartDate = Form.useWatch("tu_ngay", form);
  const selectedEndDate = Form.useWatch("den_ngay", form);
  const watchedLanKham = Form.useWatch("lan_kham_thai", form);
  const watchedTuoiThai = Form.useWatch("tuoi_thai", form);
  const selectedTargetId = Form.useWatch("id_doi_tuong_nghi", form);
  const selectedReasonCode = Form.useWatch("loai_ly_do", form);

  const selectedOption = useMemo(
    () => leaveOptions.find((item) => item.id_loai_nghi === selectedLeaveType),
    [leaveOptions, selectedLeaveType],
  );

  const selectedTargetOption = useMemo(() => {
    if (!selectedOption) return undefined;
    const target = selectedOption.doi_tuong_nghi_phep?.find(
      (d: any) => d.id_doi_tuong_nghi === selectedTargetId,
    );
    if (target) return target;
    return selectedOption.doi_tuong_nghi_phep?.find(
      (d: any) => d.ma_doi_tuong === "KHAM_THAI",
    ) || selectedOption.doi_tuong_nghi_phep?.[0];
  }, [selectedOption, selectedTargetId]);
  const isKhamThaiTarget = useMemo(
    () => selectedTargetOption?.ma_doi_tuong === "KHAM_THAI",
    [selectedTargetOption],
  );
  const isMaternitySanity = useMemo(
    () => selectedTargetOption?.ma_doi_tuong === "THAI_SAN",
    [selectedTargetOption],
  );
  const isManualRangeLeave = useMemo(() => {
    const key = `${normalizeText(selectedOption?.ma_loai)} ${normalizeText(selectedOption?.ten_loai)}`;
    return key.includes("PHEP_NAM") || key.includes("PHEP NAM") || key.includes("KHONG_LUONG") || key.includes("KHONG LUONG");
  }, [selectedOption]);
  const requestedDays = useMemo(
    () => isManualRangeLeave ? countLeaveDays(selectedStartDate, selectedEndDate) : numberValue(selectedDays),
    [isManualRangeLeave, selectedDays, selectedStartDate, selectedEndDate],
  );

  const khamThaiDaDung = numberValue(selectedOption?.kham_thai_da_dung);
  const khamThaiConLai = Math.max(0, MAX_KHAM_THAI_LAN - khamThaiDaDung);
  const maternityCase = useMemo(
    () =>
      classifyMaternityCase({
        maDoiTuong: selectedTargetOption?.ma_doi_tuong,
        tuoiThai: watchedTuoiThai,
        duDieuKienBHXH: false,
      }),
    [selectedTargetOption, watchedTuoiThai],
  );
  const maternityDays = useMemo(
    () => (watchedTuoiThai ? getMaternityDaysByTuoiThai(Number(watchedTuoiThai)) : 0),
    [watchedTuoiThai],
  );

  const filteredItems = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) =>
      [
        item.id_don_nghi,
        item.loai_nghi_phep?.ten_loai,
        item.loai_nghi_phep?.ma_loai,
        item.doi_tuong_nghi_phep?.ten_doi_tuong,
        item.ly_do,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q)),
    );
  }, [items, keyword]);

  const stats = useMemo(() => {
    const pending = items.filter((item) => item.trang_thai === "CHO_DUYET").length;
    const approvedDays = items
      .filter((item) => item.trang_thai === "DA_DUYET")
      .reduce((sum, item) => sum + numberValue(item.so_ngay_duyet || item.so_ngay_yeu_cau), 0);
    const remaining = leaveOptions.reduce(
      (sum, item) => sum + numberValue(item.han_muc?.so_ngay_con_lai),
      0,
    );
    return { pending, approvedDays, remaining, optionCount: leaveOptions.length };
  }, [items, leaveOptions]);

  const typeSelectOptions = useMemo(() => {
    // Group theo mức hưởng / nhóm chức năng
    const groups: Record<string, { value: string; label: string }[]> = {
      "Hưởng lương (NP_NAM, NP_TANG)": [],
      "BHXH chi trả (NP_OM, NP_DS_OM, NP_DS_TS)": [],
      "Khác (NP_KL, NP_HOC, NP_TS)": [],
    };
    for (const item of leaveOptions) {
      const label = `${item.ten_loai}${item.ma_loai ? ` (${item.ma_loai})` : ""}`;
      const opt = { value: item.id_loai_nghi, label };
      const ml = String(item.ma_loai || "").toUpperCase();
      if (ml === "NAM" || ml === "TANG_SU") {
        groups["Hưởng lương (NP_NAM, NP_TANG)"].push(opt);
      } else if (["OM_DAU", "DUONG_SUC_SAU_OM", "DUONG_SUC_SAU_THAI_SAN"].includes(ml)) {
        groups["BHXH chi trả (NP_OM, NP_DS_OM, NP_DS_TS)"].push(opt);
      } else {
        groups["Khác (NP_KL, NP_HOC, NP_TS)"].push(opt);
      }
    }
    return [
      { label: "Hưởng lương (NP_NAM, NP_TANG)", options: groups["Hưởng lương (NP_NAM, NP_TANG)"] },
      { label: "BHXH chi trả (NP_OM, NP_DS_OM, NP_DS_TS)", options: groups["BHXH chi trả (NP_OM, NP_DS_OM, NP_DS_TS)"] },
      { label: "Khác (NP_KL, NP_HOC, NP_TS)", options: groups["Khác (NP_KL, NP_HOC, NP_TS)"] },
    ].filter((g) => g.options.length > 0);
  }, [leaveOptions]);

  // === BHXH 2024 / BLLĐ 2019 — Dispatcher cho loai_ly_do + id_nguoi_lien_quan ===
  const loaiRoute = useMemo(
    () => resolveLoaiNghiMatch(selectedOption?.ma_loai),
    [selectedOption],
  );
  const selectedLyDoTarget = useMemo(() => {
    if (!selectedOption) return undefined;
    // Khi đã chọn loại nghỉ, ưu tiên đối tượng mà user pick (nếu có) — hiện tại form auto-pick đầu tiên
    return selectedOption.doi_tuong_nghi_phep?.find(
      (d: any) => d.id_doi_tuong_nghi === selectedTargetId,
    ) || selectedTargetOption;
  }, [selectedOption, selectedTargetId, selectedTargetOption]);

  const lyDoOptions = useMemo(() => {
    if (loaiRoute === "VIEC_RIENG") {
      return Object.entries(VIEC_RIENG_TABLE).map(([code, r]) => ({
        value: code,
        label: `${r.ten_dien_giai} (${r.so_ngay} ngày — ${formatMucHuong(r.muc_huong)})`,
      }));
    }
    if (loaiRoute === "OM_DAU" && selectedLyDoTarget?.ma_doi_tuong === "CON_OM") {
      return Object.entries(CHAM_CON_OM_TABLE).map(([code, r]) => ({
        value: code,
        label: `${r.ten_dien_giai} (${r.so_ngay} ngày/năm/con)`,
      }));
    }
    if (loaiRoute === "DUONG_SUC_SAU_OM") {
      return Object.entries(DUONG_SUC_OM_TABLE).map(([code, r]) => ({
        value: code,
        label: `${r.ten_dien_giai} (${r.so_ngay} ngày — 30% mức tham chiếu)`,
      }));
    }
    if (loaiRoute === "DUONG_SUC_SAU_THAI_SAN") {
      return Object.entries(DUONG_SUC_TS_TABLE).map(([code, r]) => ({
        value: code,
        label: `${r.ten_dien_giai} (${r.so_ngay} ngày — 30% mức tham chiếu)`,
      }));
    }
    return [];
  }, [loaiRoute, selectedLyDoTarget]);

  const requiresLyDo = lyDoOptions.length > 0;
  const selectedReasonDays = useMemo(() => {
    if (!selectedReasonCode) return 0;
    if (loaiRoute === "VIEC_RIENG") return numberValue(VIEC_RIENG_TABLE[selectedReasonCode]?.so_ngay);
    if (loaiRoute === "OM_DAU" && selectedLyDoTarget?.ma_doi_tuong === "CON_OM") {
      return numberValue(CHAM_CON_OM_TABLE[selectedReasonCode]?.so_ngay);
    }
    if (loaiRoute === "DUONG_SUC_SAU_OM") return numberValue(DUONG_SUC_OM_TABLE[selectedReasonCode]?.so_ngay);
    if (loaiRoute === "DUONG_SUC_SAU_THAI_SAN") return numberValue(DUONG_SUC_TS_TABLE[selectedReasonCode]?.so_ngay);
    return 0;
  }, [loaiRoute, selectedLyDoTarget, selectedReasonCode]);
  const requiresNguoiLienQuan =
    loaiRoute === "OM_DAU" && selectedLyDoTarget?.ma_doi_tuong === "CON_OM";

  const openCreate = () => {
    form.resetFields();
    form.setFieldsValue({
      id_don_nghi: createLeaveRequestId(),
      cccd_nv: user?.cccd,
    });
    setOpen(true);
  };

  useEffect(() => {
    if (!open || !selectedOption) return;
    const policyDays = numberValue(selectedTargetOption?.chinh_sach?.so_ngay || selectedOption.chinh_sach_mac_dinh?.so_ngay || 1);
    if (!isManualRangeLeave && !form.getFieldValue("so_ngay_nghi")) {
      form.setFieldValue("so_ngay_nghi", policyDays || 1);
    }
    if (!form.getFieldValue("id_doi_tuong_nghi")) {
      form.setFieldValue("id_doi_tuong_nghi", selectedTargetOption?.id_doi_tuong_nghi);
    }
  }, [form, isManualRangeLeave, open, selectedOption, selectedTargetOption]);

  useEffect(() => {
    if (!open || isManualRangeLeave || !selectedStartDate || !selectedDays) return;
    form.setFieldValue("den_ngay", addLeaveDays(selectedStartDate, selectedDays));
  }, [form, isManualRangeLeave, open, selectedStartDate, selectedDays]);

  useEffect(() => {
    if (!open || !requiresLyDo) return;
    if (!selectedReasonDays) {
      form.setFieldsValue({ so_ngay_nghi: undefined, den_ngay: undefined });
      return;
    }
    form.setFieldValue("so_ngay_nghi", selectedReasonDays);
    if (selectedStartDate) {
      form.setFieldValue("den_ngay", addLeaveDays(selectedStartDate, selectedReasonDays));
    }
  }, [form, open, requiresLyDo, selectedReasonDays, selectedStartDate]);

  useEffect(() => {
    if (!open || !isManualRangeLeave || !selectedStartDate || !selectedEndDate) return;
    form.setFieldValue("so_ngay_nghi", countLeaveDays(selectedStartDate, selectedEndDate));
  }, [form, isManualRangeLeave, open, selectedStartDate, selectedEndDate]);

  useEffect(() => {
    if (!open || !selectedOption || selectedTargetOption) return;
    const quotaLeft = numberValue(selectedOption.han_muc?.so_ngay_con_lai);
    const requestDays = requestedDays;
    if (requestDays > 0 && quotaLeft < requestDays) {
      notificationApi.warning({
        message: "Không đủ ngày phép năm",
        description: "Ngày phép còn lại không đủ cho số ngày vừa nhập. Hãy giảm số ngày hoặc đổi sang loại nghỉ phù hợp.",
      });
    }
  }, [notificationApi, open, requestedDays, selectedOption, selectedTargetOption]);

  const submit = async (values: any) => {
    if (isManualRangeLeave && values.tu_ngay && values.den_ngay && values.den_ngay.isBefore(values.tu_ngay, "day")) {
      notificationApi.warning({ message: "Ngày kết thúc phải sau ngày bắt đầu" });
      return;
    }
    setSaving(true);
    try {
      await LeaveAPI.createLeaveRequest({
        id_don_nghi: values.id_don_nghi,
        id_loai_nghi: values.id_loai_nghi,
        id_doi_tuong_nghi: selectedTargetOption?.id_doi_tuong_nghi,
        tu_ngay: formatApiDate(values.tu_ngay),
        den_ngay: values.den_ngay ? formatApiDate(values.den_ngay) : undefined,
        ly_do: values.ly_do,
        lan_kham_thai: isKhamThaiTarget ? values.lan_kham_thai : undefined,
        tuoi_thai: isMaternitySanity ? values.tuoi_thai : undefined,
        // BHXH 2024 / BLLĐ 2019 — mở rộng
        loai_ly_do: requiresLyDo ? values.loai_ly_do : undefined,
        id_nguoi_lien_quan: requiresNguoiLienQuan ? values.id_nguoi_lien_quan : undefined,
      });
      notificationApi.success({ message: "Đã gửi đơn nghỉ phép" });
      setOpen(false);
      await fetchData();
    } catch (error: any) {
      const msg = error.response?.data?.message || "";
      const friendlyMsg = errorMap[msg] || msg || "Kiểm tra lại hạn mức hoặc đổi loại nghỉ phù hợp.";
      notificationApi.error({
        message: "Không gửi được đơn nghỉ phép",
        description: friendlyMsg,
      });
    } finally {
      setSaving(false);
    }
  };

  const cancelRequest = async (record: any) => {
    try {
      await LeaveAPI.cancelLeaveRequest(record.id_don_nghi);
      notificationApi.success({ message: "Đã hủy đơn nghỉ phép" });
      await fetchData();
    } catch (error: any) {
      const msg = error.response?.data?.message || "";
      const friendlyMsg = errorMap[msg] || msg || "Không thể kết nối đến máy chủ.";
      notificationApi.error({ message: "Không hủy được đơn", description: friendlyMsg });
    }
  };

  const quota = selectedOption?.han_muc;
  const defaultPolicy = selectedTargetOption?.chinh_sach || selectedOption?.chinh_sach_mac_dinh;
  const quotaPercent =
    quota && numberValue(quota.so_ngay_duoc_nghi) > 0
      ? Math.round((numberValue(quota.so_ngay_da_nghi) / numberValue(quota.so_ngay_duoc_nghi)) * 100)
      : 0;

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
                  <Title level={3} style={{ margin: 0, color: colors.text }}>Nghỉ phép của tôi</Title>
                </Space>
              </Space>
            </Col>
            <Col>
              <Space wrap>
                <Button icon={<ReloadOutlined />} onClick={fetchData} style={{ borderRadius: 12 }}>Tải lại</Button>
                <Button type="primary" icon={<FileAddOutlined />} onClick={openCreate} style={{ borderRadius: 12 }}>Tạo đơn</Button>
              </Space>
            </Col>
          </Row>
        </Card>

        <Row gutter={[16, 16]}>
          <Col xs={24} md={12}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="Loại nghỉ có thể dùng" value={stats.optionCount} /></Card></Col>
          <Col xs={24} md={12}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="Đơn chờ duyệt" value={stats.pending} /></Card></Col>
          <Col xs={24} md={12}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="Ngày đã duyệt" value={stats.approvedDays} suffix="ngày" /></Card></Col>
          <Col xs={24} md={12}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="Hạn mức còn lại" value={stats.remaining} suffix="ngày" /></Card></Col>
        </Row>

        <Card style={{ borderRadius: 22, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
            <Col xs={24} md={12}>
              <Input.Search allowClear placeholder="Tìm mã đơn, loại nghỉ, lý do..." onSearch={setKeyword} onChange={(event) => setKeyword(event.target.value)} />
            </Col>
            <Col xs={24} md={12}>
              <Select
                allowClear
                showSearch
                placeholder="Lọc theo loại nghỉ"
                value={typeFilter || undefined}
                onChange={(value) => setTypeFilter(value || "")}
                options={typeSelectOptions}
                style={{ width: "100%" }}
                filterOption={(input, option) => String(option?.label || "").toLowerCase().includes(input.toLowerCase())}
              />
            </Col>
            <Col xs={24} md={12}>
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
            loading={loading}
            dataSource={filteredItems}
            locale={{ emptyText: <Empty description="Chưa có đơn nghỉ phép" /> }}
            scroll={{ x: 2200 }}
            columns={[
              { title: "Mã đơn", dataIndex: "id_don_nghi", width: 120 },
              { title: "Loại nghỉ", width: 180, render: (_, r) => r.loai_nghi_phep?.ten_loai || "--" },
              { title: "Đối tượng", width: 130, render: (_, r) => r.doi_tuong_nghi_phep?.ten_doi_tuong || "Thường" },
              { title: "Từ ngày", dataIndex: "tu_ngay", width: 110, render: formatDate },
              { title: "Đến ngày", dataIndex: "den_ngay", width: 110, render: formatDate },
              { title: "Số ngày", dataIndex: "so_ngay_yeu_cau", width: 90 },
              {
                title: "Tuổi thai / Lần khám",
                width: 160,
                render: (_, r) => {
                  if (r.tuoi_thai != null) return <Tag color="purple">{r.tuoi_thai} tuần</Tag>;
                  if (r.lan_kham_thai != null) return <Tag color="cyan">Lần {r.lan_kham_thai}</Tag>;
                  return "--";
                },
              },
              {
                title: "Ngày làm việc",
                width: 120,
                render: (_, r) => (r.so_ngay_lam_viec != null ? `${r.so_ngay_lam_viec} ngày` : "--"),
              },
              {
                title: "Cờ sinh con",
                width: 110,
                render: (_, r) => (r.la_sinh_con ? <Tag color="gold">Sinh con</Tag> : "--"),
              },
              {
                title: "Lý do chi tiết",
                width: 240,
                render: (_, r) => {
                  if (!r.loai_ly_do) return "--";
                  const map: Record<string, string> = {
                    ...VIEC_RIENG_TABLE,
                    ...CHAM_CON_OM_TABLE,
                    ...DUONG_SUC_OM_TABLE,
                    ...DUONG_SUC_TS_TABLE,
                  } as any;
                  const ten = map[r.loai_ly_do]?.ten_dien_giai || r.loai_ly_do;
                  return <Tag>{ten}</Tag>;
                },
              },
              {
                title: "Mức hưởng",
                width: 110,
                render: (_, r) =>
                  r.muc_huong_luong ? (
                    <Tag color={colorOfMucHuong(r.muc_huong_luong)}>
                      {formatMucHuong(r.muc_huong_luong)}
                    </Tag>
                  ) : (
                    "--"
                  ),
              },
              {
                title: "Nhóm ĐK",
                width: 130,
                render: (_, r) =>
                  r.nhom_dieu_kien ? (
                    <Tag color="blue">{formatNhomDieuKien(r.nhom_dieu_kien)}</Tag>
                  ) : (
                    "--"
                  ),
              },
              { title: "Lý do", dataIndex: "ly_do", width: 200, ellipsis: true },
              {
                title: "Trạng thái",
                dataIndex: "trang_thai",
                width: 110,
                render: (value: string) => <Tag color={statusMap[value]?.color}>{statusMap[value]?.text || value}</Tag>,
              },
              { title: "Ghi chú duyệt", dataIndex: "ghi_chu_duyet", width: 200, ellipsis: true },
              {
                title: "Thao tác",
                fixed: "right",
                width: 90,
                render: (_, record) =>
                  record.trang_thai === "CHO_DUYET" ? (
                    <Button danger icon={<CloseCircleOutlined />} onClick={() => cancelRequest(record)} style={{ borderRadius: 10 }}>Hủy</Button>
                  ) : null,
              },
            ]}
          />
        </Card>
      </Space>

      <FormModalLayout
        open={open}
        setOpen={setOpen}
        isDark={isDark}
        title="Tạo đơn nghỉ phép"
        submitText="Gửi đơn"
        loading={saving}
        width={820}
        onSubmit={() => form.submit()}
      >
        <Form form={form} layout="vertical" onFinish={submit}>
          <Row gutter={14}>
            <Col xs={24} md={12}>
              <Form.Item name="id_don_nghi" label="Mã đơn" rules={[{ required: true }]}>
                <Input disabled />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="cccd_nv" label="CCCD nhân viên">
                <Input disabled />
              </Form.Item>
            </Col>
            <Col xs={24}>
              <Form.Item name="id_loai_nghi" label="Loại nghỉ" rules={[{ required: true, message: "Chọn loại nghỉ" }]}>
                <Select
                  showSearch
                  placeholder="Tìm và chọn loại nghỉ"
                  options={typeSelectOptions}
                  onChange={() => {
                    form.setFieldValue("id_doi_tuong_nghi", undefined);
                    form.setFieldValue("so_ngay_nghi", undefined);
                    form.setFieldValue("den_ngay", undefined);
                    form.setFieldValue("loai_ly_do", undefined);
                  }}
                  filterOption={(input, option) => String(option?.label || "").toLowerCase().includes(input.toLowerCase())}
                />
              </Form.Item>
            </Col>
            {selectedOption ? (
              <Col span={24}>
                <Card size="small" style={{ background: colors.soft, borderColor: colors.border, marginBottom: 8 }}>
                  <Row gutter={[12, 12]} align="middle">
                    <Col xs={24} md={12}>
                      <Text type="secondary">Hạn mức năm {selectedOption.nam}</Text>
                      <Title level={4} style={{ margin: "4px 0 0" }}>
                        {quota ? `${numberValue(quota.so_ngay_con_lai)} ngày còn lại` : "Không có hạn mức"}
                      </Title>
                    </Col>
                    <Col xs={24} md={12}>
                      {quota ? <Progress percent={quotaPercent} size="small" /> : <Tag>Không giới hạn</Tag>}
                    </Col>
                    <Col xs={24}>
                      <Tag color={selectedOption.huong_luong ? "green" : "orange"}>
                        {selectedOption.huong_luong ? "Hưởng lương" : "Không hưởng lương"}
                      </Tag>
                    </Col>
                  </Row>
                </Card>
              </Col>
            ) : null}
            {selectedOption && (selectedOption.doi_tuong_nghi_phep || []).length > 1 ? (
              <Col xs={24}>
                <Form.Item
                  name="id_doi_tuong_nghi"
                  label="Đối tượng nghỉ"
                  rules={[{ required: true, message: "Chọn đối tượng nghỉ" }]}
                >
                  <Select
                    placeholder="Chọn đối tượng áp dụng"
                    onChange={() => {
                      form.setFieldValue("so_ngay_nghi", undefined);
                      form.setFieldValue("den_ngay", undefined);
                      form.setFieldValue("loai_ly_do", undefined);
                    }}
                    options={(selectedOption.doi_tuong_nghi_phep || []).map((d: any) => ({
                      value: d.id_doi_tuong_nghi,
                      label: d.ten_doi_tuong,
                    }))}
                  />
                </Form.Item>
              </Col>
            ) : selectedTargetOption ? (
              <Col xs={24}>
                <Card size="small" style={{ background: colors.soft, borderColor: colors.border }}>
                  <Text type="secondary">Đối tượng</Text>
                  <Title level={5} style={{ margin: "4px 0 0" }}>{selectedTargetOption.ten_doi_tuong}</Title>
                </Card>
              </Col>
            ) : null}
            {defaultPolicy ? (
              <Col span={24}>
                <Tag color="blue">
                  Tối đa {defaultPolicy.so_ngay} ngày
                  {defaultPolicy.ngay_ap_dung ? ` từ ${formatDate(defaultPolicy.ngay_ap_dung)}` : ""}
                </Tag>
              </Col>
            ) : null}
            {isKhamThaiTarget ? (
              <>
                <Col xs={24} md={12}>
                  <Form.Item
                    name="lan_kham_thai"
                    label={`Lần khám thai (1–${MAX_KHAM_THAI_LAN}, tối đa ${MAX_KHAM_THAI_NGAY_LAM_VIEC} ngày làm việc / lần)`}
                    rules={[
                      { required: true, message: "Nhập lần khám thai" },
                      { type: "number", min: 1, max: MAX_KHAM_THAI_LAN, message: `Lần khám phải từ 1 đến ${MAX_KHAM_THAI_LAN}` },
                    ]}
                    initialValue={1}
                  >
                    <InputNumber min={1} max={MAX_KHAM_THAI_LAN} style={{ width: "100%" }} />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Card size="small" style={{ background: colors.soft, borderColor: colors.border, marginTop: 30 }}>
                    <Space direction="vertical" size={2}>
                      <Text type="secondary">Đã dùng trong năm</Text>
                      <Title level={5} style={{ margin: 0 }}>
                        {khamThaiDaDung} / {MAX_KHAM_THAI_LAN} lần
                        {khamThaiConLai === 0 ? (
                          <Tag color="red" style={{ marginLeft: 8 }}>Đã hết lượt</Tag>
                        ) : (
                          <Tag color="blue" style={{ marginLeft: 8 }}>Còn {khamThaiConLai} lần</Tag>
                        )}
                      </Title>
                    </Space>
                  </Card>
                </Col>
                {watchedLanKham && khamThaiConLai > 0 && Number(watchedLanKham) > khamThaiConLai ? (
                  <Col span={24}>
                    <Tag color="red">
                      Lần khám {watchedLanKham} vượt quá số lượt còn lại ({khamThaiConLai}). Tối đa có thể chọn: {khamThaiConLai}.
                    </Tag>
                  </Col>
                ) : null}
              </>
            ) : null}
            {isMaternitySanity ? (
              <>
                <Col xs={24} md={12}>
                  <Form.Item
                    name="tuoi_thai"
                    label="Tuổi thai (tuần)"
                    rules={[
                      { required: true, message: "Nhập tuổi thai (tuần)" },
                      { type: "number", min: 1, max: 50, message: "Tuổi thai phải từ 1 đến 50 tuần" },
                    ]}
                    initialValue={null}
                  >
                    <InputNumber min={1} max={50} style={{ width: "100%" }} addonAfter="tuần" />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  {watchedTuoiThai ? (
                    <Card size="small" style={{ background: colors.soft, borderColor: colors.border, marginTop: 30 }}>
                      <Space direction="vertical" size={2}>
                        <Text type="secondary">Số ngày nghỉ theo Luật BHXH 2024 (Điều 52)</Text>
                        <Title level={4} style={{ margin: 0, color: "#1677ff" }}>
                          {maternityDays} ngày
                        </Title>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          Trường hợp: {maternityCase === "SINH_CON" ? "Chế độ sinh con" : "Thai lưu / sảy thai"} ·
                          {" "}tính cả T7/CN/lễ
                        </Text>
                      </Space>
                    </Card>
                  ) : (
                    <Card size="small" style={{ background: colors.soft, borderColor: colors.border, marginTop: 30 }}>
                      <Text type="secondary">Nhập tuổi thai để xem số ngày nghỉ tương ứng.</Text>
                    </Card>
                  )}
                </Col>
                {Number(watchedTuoiThai || 0) >= 22 ? (
                  <Col span={24}>
                    <Tag color="gold">
                      ⚠ Thai ≥ 22 tuần — đủ điều kiện áp dụng chế độ sinh con (180 ngày). HR sẽ xác nhận điều kiện BHXH.
                    </Tag>
                  </Col>
                ) : null}
                <Col span={24}>
                  <Card
                    size="small"
                    style={{ background: colors.soft, borderColor: colors.border }}
                    title={<Text strong>Bảng tra ngày nghỉ theo tuổi thai (Luật BHXH 2024)</Text>}
                  >
                    <Space wrap>
                      {MATERNITY_DAYS_TABLE.map((row) => (
                        <Tag key={row.range} color={Number(watchedTuoiThai) > 0 && row.days === maternityDays ? "blue" : "default"}>
                          {row.range}: {row.days} ngày
                        </Tag>
                      ))}
                    </Space>
                  </Card>
                </Col>
              </>
            ) : null}
            <Col xs={24} md={12}>
              <Form.Item name="tu_ngay" label="Từ ngày" rules={[{ required: true, message: "Chọn ngày bắt đầu" }]}>
                <DatePicker format="DD/MM/YYYY" style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            {isManualRangeLeave ? (
              <Col xs={24} md={12}>
                <Form.Item name="den_ngay" label="Đến ngày" rules={[{ required: true, message: "Chọn ngày kết thúc" }]}>
                  <DatePicker
                    format="DD/MM/YYYY"
                    style={{ width: "100%" }}
                    disabledDate={(current) => Boolean(selectedStartDate && current && current.isBefore(selectedStartDate, "day"))}
                  />
                </Form.Item>
              </Col>
            ) : (
              <>
                <Col xs={24} md={12}>
                  <Form.Item name="so_ngay_nghi" label="Số ngày nghỉ" rules={[{ required: true, message: "Nhập số ngày nghỉ" }]}>
                    <InputNumber
                      disabled={requiresLyDo}
                      min={0.5}
                      step={0.5}
                      style={{ width: "100%" }}
                      addonAfter="ngày"
                      placeholder={requiresLyDo ? "Chọn lý do để hệ thống tự tính" : undefined}
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item name="den_ngay" label="Đến ngày">
                    <DatePicker disabled format="DD/MM/YYYY" style={{ width: "100%" }} />
                  </Form.Item>
                </Col>
              </>
            )}
            {requiresLyDo ? (
              <>
                <Col xs={24} md={12}>
                  <Form.Item
                    name="loai_ly_do"
                    label="Lý do chi tiết"
                    rules={[{ required: true, message: "Chọn lý do chi tiết" }]}
                  >
                    <Select
                      placeholder="Chọn lý do nghỉ"
                      options={lyDoOptions}
                      showSearch
                      optionFilterProp="label"
                    />
                  </Form.Item>
                </Col>
                {requiresNguoiLienQuan ? (
                  <Col xs={24} md={12}>
                    <Form.Item
                      name="id_nguoi_lien_quan"
                      label="Mã định danh con"
                      rules={[
                        { required: true, message: "Nhập CCCD/CMND của con" },
                        { len: 12, message: "Mã định danh phải 12 ký tự" },
                      ]}
                    >
                      <Input placeholder="012345678901" maxLength={12} />
                    </Form.Item>
                  </Col>
                ) : null}
              </>
            ) : null}
            {selectedOption?.chinh_sach_phu_hop &&
            selectedOption.chinh_sach_phu_hop.so_ngay !==
              selectedOption.chinh_sach_mac_dinh?.so_ngay ? (
              <Col span={24}>
                <Card
                  size="small"
                  style={{ background: colors.soft, borderColor: colors.border }}
                >
                  <Text type="secondary">Chính sách phù hợp với bạn</Text>
                  <Title level={5} style={{ margin: 0 }}>
                    {selectedOption.chinh_sach_phu_hop.so_ngay} ngày ·{" "}
                    {formatNhomDieuKien(selectedOption.chinh_sach_phu_hop.nhom_dieu_kien)}
                  </Title>
                </Card>
              </Col>
            ) : null}
            <Col span={24}>
              <Form.Item name="ly_do" label="Lý do">
                <Input.TextArea rows={4} placeholder="Nhập lý do nghỉ phép" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </FormModalLayout>
    </div>
  );
}

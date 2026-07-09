import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Alert,
  Button,
  Card,
  Col,
  DatePicker,
  Descriptions,
  Input,
  Row,
  Space,
  Steps,
  Table,
  Tabs,
  TimePicker,
  Typography,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { CheckCircleOutlined, ClockCircleOutlined, LeftOutlined, PlusOutlined, RightOutlined } from "@ant-design/icons";
import dayjs, { type Dayjs } from "dayjs";
import { AttendanceAPI } from "../../services/api.chamcong";
import { CauHinhLuongAPI } from "../../services/api.cauhinhluong";
import { AttendanceStatusBadge } from "../../components/attendance/statusMaps";
import { useTheme } from "../../context/giaodiencontext";
import PageHeader from "../../components/common/PageHeader";
import StatTile from "../../components/common/StatTile";
import EmptyState from "../../components/common/EmptyState";
import ConfirmationDialog from "../../components/common/ConfirmationDialog";
import { getApiErrorMessage } from "../../utils/apiError";
import type { CauHinhOt, CreateOtDto, DonOt, LoaiOt } from "../../types/attendance";

const { Text } = Typography;

const LOAI_OT_LABEL: Record<LoaiOt, string> = {
  NGAY_THUONG: "OT ngày thường",
  NGAY_NGHI: "OT cuối tuần",
  NGAY_LE: "OT ngày lễ",
};

const startOfDay = (d: Dayjs) => d.startOf("day");

// Mirror của classifyOtLoai/isHoliday phía backend (chamcongShared.ts) — chỉ để nhân viên xem
// trước loại OT dự kiến, giá trị gửi lên KHÔNG bao gồm loai_ot vì backend tự phân loại lại.
const classifyOtLoaiPreview = (date: Dayjs, holidays: { ngay?: string; ngay_bat_dau?: string; ngay_ket_thuc?: string }[]): LoaiOt => {
  const day = startOfDay(date).valueOf();
  const isHoliday = holidays.some((h) => {
    const from = startOfDay(dayjs(h.ngay_bat_dau || h.ngay)).valueOf();
    const to = startOfDay(dayjs(h.ngay_ket_thuc || h.ngay_bat_dau || h.ngay)).valueOf();
    return day >= from && day <= to;
  });
  if (isHoliday) return "NGAY_LE";
  if ([0, 6].includes(date.day())) return "NGAY_NGHI";
  return "NGAY_THUONG";
};

type WizardStep = "date" | "time" | "type" | "reason" | "preview";

export default function EmployeeAttendanceRequestPage() {
  const { isDark } = useTheme();
  const queryClient = useQueryClient();
  const [messageApi, contextHolder] = message.useMessage();
  const [activeTab, setActiveTab] = useState("register");

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
  };

  const periodsQuery = useQuery({
    queryKey: ["ot", "ky-cong"],
    queryFn: async () => (await AttendanceAPI.listKyCong()).data?.data as any[],
  });
  const holidaysQuery = useQuery({
    queryKey: ["ot", "ngay-nghi-le"],
    queryFn: async () => (await CauHinhLuongAPI.getList("ngay-nghi-le")).data?.data as any[],
  });
  const otConfigsQuery = useQuery({
    queryKey: ["ot", "cau-hinh"],
    queryFn: async () => (await AttendanceAPI.getOtConfigs()).data?.data as CauHinhOt[],
  });
  const myOtQuery = useQuery({
    queryKey: ["ot", "me"],
    queryFn: async () => (await AttendanceAPI.getMyDonOt()).data?.data as DonOt[],
  });

  const openPeriod = (periodsQuery.data || []).find((p) => p.trang_thai === "OPEN");
  const items = myOtQuery.data || [];

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["ot", "me"] });

  return (
    <div style={{ minHeight: "100vh", padding: 24, background: colors.page }}>
      {contextHolder}
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <PageHeader
          isDark={isDark}
          icon={<ClockCircleOutlined />}
          title="Đăng ký OT"
          subtitle="Đăng ký làm thêm giờ trước ngày thực hiện, theo dõi trạng thái duyệt."
        />

        <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={[
              {
                key: "register",
                label: "Đăng ký OT",
                children: (
                  <RegisterWizard
                    isDark={isDark}
                    messageApi={messageApi}
                    openPeriod={openPeriod}
                    holidays={holidaysQuery.data || []}
                    otConfigs={otConfigsQuery.data || []}
                    onSubmitted={() => {
                      invalidate();
                      setActiveTab("history");
                    }}
                  />
                ),
              },
              {
                key: "history",
                label: "Lịch sử OT",
                children: <HistoryTab loading={myOtQuery.isLoading} items={items} />,
              },
              {
                key: "tracking",
                label: "Theo dõi trạng thái",
                children: (
                  <TrackingTab
                    isDark={isDark}
                    loading={myOtQuery.isLoading}
                    items={items}
                    onCreateNew={() => setActiveTab("register")}
                  />
                ),
              },
            ]}
          />
        </Card>
      </Space>
    </div>
  );
}

function RegisterWizard({
  isDark,
  messageApi,
  openPeriod,
  holidays,
  otConfigs,
  onSubmitted,
}: {
  isDark: boolean;
  messageApi: ReturnType<typeof message.useMessage>[0];
  openPeriod: any;
  holidays: any[];
  otConfigs: CauHinhOt[];
  onSubmitted: () => void;
}) {
  const [step, setStep] = useState<WizardStep>("date");
  const [ngay, setNgay] = useState<Dayjs | null>(null);
  const [khungGio, setKhungGio] = useState<[Dayjs, Dayjs] | null>(null);
  const [lyDo, setLyDo] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);

  const allSteps: { key: WizardStep; title: string; description: string }[] = [
    { key: "date", title: "Ngày OT", description: "Chọn ngày làm thêm" },
    { key: "time", title: "Khung giờ OT", description: "Giờ bắt đầu - kết thúc" },
    { key: "type", title: "Loại OT", description: "Tự động phân loại" },
    { key: "reason", title: "Lý do", description: "Nội dung công việc" },
    { key: "preview", title: "Preview & Gửi", description: "Xem lại trước khi gửi" },
  ];
  const currentIndex = allSteps.findIndex((s) => s.key === step);

  const disableOtDate = (date: Dayjs) =>
    !date || !openPeriod || !date.isAfter(dayjs(), "day") || date.month() + 1 !== Number(openPeriod.thang) || date.year() !== Number(openPeriod.nam);

  const loaiOt = ngay ? classifyOtLoaiPreview(ngay, holidays) : null;
  const matchedConfig = otConfigs.find((c) => c.loai_ot === loaiOt && c.trang_thai === "AP_DUNG");

  const submitMutation = useMutation({
    mutationFn: () => {
      const payload: CreateOtDto = {
        ngay: ngay!.format("YYYY-MM-DD"),
        gio_bat_dau: khungGio![0].format("HH:mm"),
        gio_ket_thuc: khungGio![1].format("HH:mm"),
        ly_do: lyDo,
      };
      return AttendanceAPI.createOt(payload);
    },
    onSuccess: () => {
      messageApi.success("Đã gửi đơn OT — không thể sửa lại, chờ duyệt");
      setConfirmOpen(false);
      setStep("date");
      setNgay(null);
      setKhungGio(null);
      setLyDo("");
      onSubmitted();
    },
    onError: (err) => {
      setConfirmOpen(false);
      messageApi.error(getApiErrorMessage(err, "Không gửi được đơn OT"));
    },
  });

  const goNext = () => {
    if (step === "date") {
      if (!ngay) {
        messageApi.warning("Chọn ngày OT");
        return;
      }
      setStep("time");
      return;
    }
    if (step === "time") {
      if (!khungGio) {
        messageApi.warning("Chọn khung giờ OT");
        return;
      }
      if (!khungGio[1].isAfter(khungGio[0])) {
        messageApi.warning("Giờ kết thúc phải sau giờ bắt đầu");
        return;
      }
      setStep("type");
      return;
    }
    if (step === "type") {
      setStep("reason");
      return;
    }
    if (step === "reason") {
      if (!lyDo.trim()) {
        messageApi.warning("Nhập lý do OT");
        return;
      }
      setStep("preview");
    }
  };

  const goBack = () => {
    if (currentIndex > 0) setStep(allSteps[currentIndex - 1].key);
  };

  return (
    <Space direction="vertical" size={18} style={{ width: "100%" }}>
      {!openPeriod ? (
        <Alert type="warning" showIcon message="Không có kỳ công đang mở" description="Chỉ đăng ký OT được khi có kỳ công OPEN cho tháng tương ứng." />
      ) : (
        <Alert type="info" showIcon message={`Kỳ công đang mở: tháng ${openPeriod.thang}/${openPeriod.nam}`} description="OT phải đăng ký cho ngày trong tương lai, thuộc tháng của kỳ đang mở." />
      )}

      <Steps size="small" current={currentIndex} items={allSteps} />

      {step === "date" && (
        <div style={{ maxWidth: 320 }}>
          <Text strong>Ngày OT *</Text>
          <DatePicker style={{ width: "100%", marginTop: 6 }} format="DD/MM/YYYY" value={ngay} disabledDate={disableOtDate} onChange={setNgay} disabled={!openPeriod} />
        </div>
      )}

      {step === "time" && (
        <div style={{ maxWidth: 400 }}>
          <Text strong>Khung giờ OT *</Text>
          <TimePicker.RangePicker style={{ width: "100%", marginTop: 6 }} format="HH:mm" minuteStep={5} value={khungGio as any} onChange={(v) => setKhungGio(v as [Dayjs, Dayjs] | null)} />
        </div>
      )}

      {step === "type" && ngay && loaiOt && (
        <Space direction="vertical" size={10}>
          <Text>Ngày <strong>{ngay.format("DD/MM/YYYY")}</strong> được hệ thống tự phân loại là:</Text>
          <Space>
            <Text strong style={{ fontSize: 16 }}>{LOAI_OT_LABEL[loaiOt]}</Text>
            {matchedConfig && <Text type="secondary">— hệ số {matchedConfig.he_so}</Text>}
          </Space>
          <Text type="secondary">Loại OT do hệ thống tự xác định theo ngày đăng ký, không thể chọn thủ công.</Text>
        </Space>
      )}

      {step === "reason" && (
        <div style={{ maxWidth: 480 }}>
          <Text strong>Lý do OT *</Text>
          <Input.TextArea rows={4} style={{ marginTop: 6 }} value={lyDo} onChange={(e) => setLyDo(e.target.value)} placeholder="Mô tả công việc cần hoàn thành ngoài giờ" />
        </div>
      )}

      {step === "preview" && ngay && khungGio && (
        <Descriptions bordered column={1}>
          <Descriptions.Item label="Ngày OT">{ngay.format("DD/MM/YYYY")}</Descriptions.Item>
          <Descriptions.Item label="Khung giờ">{khungGio[0].format("HH:mm")} - {khungGio[1].format("HH:mm")}</Descriptions.Item>
          <Descriptions.Item label="Loại OT dự kiến">{loaiOt ? LOAI_OT_LABEL[loaiOt] : "--"}</Descriptions.Item>
          <Descriptions.Item label="Lý do">{lyDo}</Descriptions.Item>
        </Descriptions>
      )}

      <Row justify="space-between">
        <Button icon={<LeftOutlined />} disabled={currentIndex === 0} onClick={goBack}>
          Quay lại
        </Button>
        {step === "preview" ? (
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setConfirmOpen(true)}>
            Gửi đơn OT
          </Button>
        ) : (
          <Button type="primary" icon={<RightOutlined />} disabled={!openPeriod} onClick={goNext}>
            Tiếp tục
          </Button>
        )}
      </Row>

      <ConfirmationDialog
        open={confirmOpen}
        setOpen={setConfirmOpen}
        isDark={isDark}
        title="Xác nhận gửi đơn OT"
        message="Sau khi gửi, bạn không thể sửa lại đơn này. Nếu bị từ chối, bạn có thể tạo đơn mới."
        confirmText="Gửi"
        loading={submitMutation.isPending}
        onConfirm={() => submitMutation.mutate()}
      />
    </Space>
  );
}

const otColumns: ColumnsType<DonOt> = [
  { title: "Ngày OT", dataIndex: "ngay", render: (v) => dayjs(v).format("DD/MM/YYYY") },
  { title: "Khung giờ", render: (_, r) => `${r.gio_bat_dau} - ${r.gio_ket_thuc}` },
  { title: "Giờ đăng ký", dataIndex: "so_gio_dang_ky", render: (v) => `${v || 0}h` },
  { title: "Loại OT", dataIndex: "loai_ot", render: (v: LoaiOt | null) => (v ? LOAI_OT_LABEL[v] : "--") },
  { title: "Lý do", dataIndex: "ly_do", ellipsis: true },
  { title: "Trạng thái", dataIndex: "trang_thai", render: (v) => <AttendanceStatusBadge kind="don-ot" value={v} /> },
  { title: "Phản hồi", dataIndex: "phan_hoi", render: (v) => v || "--" },
];

function HistoryTab({ loading, items }: { loading: boolean; items: DonOt[] }) {
  const sorted = [...items].sort((a, b) => dayjs(b.ngay).valueOf() - dayjs(a.ngay).valueOf());
  return (
    <Table<DonOt>
      rowKey="id_don_ot"
      loading={loading}
      dataSource={sorted}
      pagination={{ pageSize: 10 }}
      scroll={{ x: 900 }}
      locale={{ emptyText: <EmptyState message="Chưa có đơn OT nào" /> }}
      columns={otColumns}
    />
  );
}

function TrackingTab({
  isDark,
  loading,
  items,
  onCreateNew,
}: {
  isDark: boolean;
  loading: boolean;
  items: DonOt[];
  onCreateNew: () => void;
}) {
  const stats = useMemo(
    () => ({
      pending: items.filter((i) => i.trang_thai === "PENDING").length,
      approved: items.filter((i) => i.trang_thai === "APPROVED").length,
      rejected: items.filter((i) => i.trang_thai === "REJECTED").length,
    }),
    [items],
  );
  const pendingItems = items.filter((i) => i.trang_thai === "PENDING").sort((a, b) => dayjs(a.ngay).valueOf() - dayjs(b.ngay).valueOf());
  const rejectedItems = items.filter((i) => i.trang_thai === "REJECTED").sort((a, b) => dayjs(b.ngay).valueOf() - dayjs(a.ngay).valueOf());

  return (
    <Space direction="vertical" size={18} style={{ width: "100%" }}>
      <Row gutter={[16, 16]}>
        <Col xs={24} md={8}><StatTile isDark={isDark} color="#d97706" icon={<ClockCircleOutlined />} title="Chờ duyệt" value={stats.pending} /></Col>
        <Col xs={24} md={8}><StatTile isDark={isDark} color="#16a34a" icon={<CheckCircleOutlined />} title="Đã duyệt" value={stats.approved} /></Col>
        <Col xs={24} md={8}><StatTile isDark={isDark} color="#dc2626" icon={<ClockCircleOutlined />} title="Từ chối" value={stats.rejected} /></Col>
      </Row>

      <div>
        <Text strong>Đơn đang chờ duyệt</Text>
        <Table<DonOt>
          style={{ marginTop: 8 }}
          rowKey="id_don_ot"
          loading={loading}
          dataSource={pendingItems}
          pagination={false}
          size="small"
          locale={{ emptyText: <EmptyState message="Không có đơn nào đang chờ duyệt" /> }}
          columns={otColumns.filter((c) => (c as any).dataIndex !== "phan_hoi")}
        />
      </div>

      {rejectedItems.length > 0 && (
        <div>
          <Space align="center" style={{ marginBottom: 8 }}>
            <Text strong>Đơn bị từ chối gần đây</Text>
            <Button size="small" type="primary" icon={<PlusOutlined />} onClick={onCreateNew}>
              Tạo đơn mới
            </Button>
          </Space>
          <Table<DonOt>
            rowKey="id_don_ot"
            dataSource={rejectedItems.slice(0, 5)}
            pagination={false}
            size="small"
            columns={otColumns}
          />
        </div>
      )}
    </Space>
  );
}

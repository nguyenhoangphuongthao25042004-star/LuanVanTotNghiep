import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Alert,
  Button,
  Card,
  Col,
  DatePicker,
  Descriptions,
  Input,
  InputNumber,
  Radio,
  Row,
  Select,
  Space,
  Steps,
  Table,
  Tabs,
  TimePicker,
  Typography,
  message,
} from "antd";
import {
  CarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  FileTextOutlined,
  HomeOutlined,
  LeftOutlined,
  LoginOutlined,
  LogoutOutlined,
  RightOutlined,
} from "@ant-design/icons";
import dayjs, { type Dayjs } from "dayjs";
import { AttendanceAPI } from "../../../services/api.chamcong";
import { AttendanceStatusBadge } from "../../../components/attendance/statusMaps";
import { useTheme } from "../../../context/giaodiencontext";
import PageHeader from "../../../components/common/PageHeader";
import EmptyState from "../../../components/common/EmptyState";
import ConfirmationDialog from "../../../components/common/ConfirmationDialog";
import { getApiErrorMessage } from "../../../utils/apiError";
import type {
  CreateCongTacWfhDto,
  CreateGiaiTrinhDto,
  LoaiDangKyCongTacWfh,
  LoaiGiaiTrinh,
  LogChamCong,
  NgayCong,
} from "../../../types/attendance";

const { Text } = Typography;
const today = dayjs();
const todayKey = today.format("YYYY-MM-DD");
const MONTH_OPTIONS = Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: `Tháng ${i + 1}` }));

const timeOnly = (value?: string | null) => value || "--";
type MessageApi = ReturnType<typeof message.useMessage>[0];

export default function EmployeeAttendanceHubPage() {
  const { isDark } = useTheme();
  const queryClient = useQueryClient();
  const [messageApi, contextHolder] = message.useMessage();
  const [thang, setThang] = useState(today.month() + 1);
  const [nam, setNam] = useState(today.year());

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
  };

  const monthlyQuery = useQuery({
    queryKey: ["attendance", "me", "ngay-cong", thang, nam],
    queryFn: async () => (await AttendanceAPI.getMyAttendance({ thang, nam })).data?.data as NgayCong[],
  });

  const todayLogsQuery = useQuery({
    queryKey: ["attendance", "me", "logs", todayKey],
    queryFn: async () => (await AttendanceAPI.getMyLogs({ tu_ngay: todayKey, den_ngay: todayKey })).data?.data as LogChamCong[],
  });

  const monthlySheetQuery = useQuery({
    queryKey: ["attendance", "me", "bang-cong", thang, nam],
    queryFn: async () => (await AttendanceAPI.getMyMonthlyAttendance({ thang, nam })).data?.data,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["attendance", "me"] });
  };

  const checkMutation = useMutation({
    mutationFn: (loai_log: "CHECK_IN" | "CHECK_OUT") => AttendanceAPI.createLog({ loai_log }),
    onSuccess: (_, loai_log) => {
      messageApi.success(loai_log === "CHECK_IN" ? "Đã Check In" : "Đã Check Out");
      invalidate();
    },
    onError: (err) => messageApi.error(getApiErrorMessage(err, "Không ghi nhận được chấm công")),
  });

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      {contextHolder}
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <PageHeader
          isDark={isDark}
          icon={<ClockCircleOutlined />}
          title="Chấm công"
          subtitle="Check In / Check Out hằng ngày, xem lịch sử và gửi giải trình khi thiếu chấm công."
        />

        <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Tabs
            items={[
              {
                key: "today",
                label: "Chấm công hôm nay",
                children: (
                  <TodayTab
                    isDark={isDark}
                    logs={todayLogsQuery.data || []}
                    loading={todayLogsQuery.isLoading}
                    checking={checkMutation.isPending}
                    onCheck={(loai) => checkMutation.mutate(loai)}
                  />
                ),
              },
              {
                key: "history",
                label: "Lịch sử chấm công",
                children: (
                  <HistoryTab
                    thang={thang}
                    nam={nam}
                    setThang={setThang}
                    setNam={setNam}
                    rows={monthlyQuery.data || []}
                    loading={monthlyQuery.isLoading}
                  />
                ),
              },
              {
                key: "explain",
                label: "Giải trình",
                children: (
                  <ExplainTab
                    isDark={isDark}
                    messageApi={messageApi}
                    thang={thang}
                    nam={nam}
                    rows={monthlyQuery.data || []}
                    xacNhan={(monthlySheetQuery.data as any)?.[0]?.xac_nhan_nhan_vien}
                    onSubmitted={invalidate}
                  />
                ),
              },
              {
                key: "cong-tac-wfh",
                label: "Đăng ký công tác / WFH",
                children: <CongTacWfhTab isDark={isDark} messageApi={messageApi} onSubmitted={invalidate} />,
              },
            ]}
          />
        </Card>
      </Space>
    </div>
  );
}

function TodayTab({
  isDark,
  logs,
  loading,
  checking,
  onCheck,
}: {
  isDark: boolean;
  logs: LogChamCong[];
  loading: boolean;
  checking: boolean;
  onCheck: (loai: "CHECK_IN" | "CHECK_OUT") => void;
}) {
  const [confirmKind, setConfirmKind] = useState<"CHECK_IN" | "CHECK_OUT" | null>(null);
  const checkInLog = logs.find((l) => l.loai_log === "CHECK_IN");
  const checkOutLog = logs.find((l) => l.loai_log === "CHECK_OUT");

  return (
    <Space direction="vertical" size={18} style={{ width: "100%", maxWidth: 640 }}>
      <Alert type="info" showIcon message={`Hôm nay ${today.format("DD/MM/YYYY")} (${today.format("dddd")})`} />
      <Descriptions bordered column={1} size="middle">
        <Descriptions.Item label="Check In">
          {checkInLog ? <Space><CheckCircleOutlined style={{ color: "#16a34a" }} />{timeOnly(checkInLog.gio_log)}</Space> : "Chưa Check In"}
        </Descriptions.Item>
        <Descriptions.Item label="Check Out">
          {checkOutLog ? <Space><CheckCircleOutlined style={{ color: "#16a34a" }} />{timeOnly(checkOutLog.gio_log)}</Space> : "Chưa Check Out"}
        </Descriptions.Item>
      </Descriptions>

      <Row gutter={16}>
        <Col span={12}>
          <Button
            block
            type="primary"
            size="large"
            icon={<LoginOutlined />}
            disabled={loading || !!checkInLog}
            loading={checking}
            onClick={() => setConfirmKind("CHECK_IN")}
          >
            Check In
          </Button>
        </Col>
        <Col span={12}>
          <Button
            block
            danger
            size="large"
            icon={<LogoutOutlined />}
            disabled={loading || !checkInLog || !!checkOutLog}
            loading={checking}
            onClick={() => setConfirmKind("CHECK_OUT")}
          >
            Check Out
          </Button>
        </Col>
      </Row>

      <ConfirmationDialog
        open={!!confirmKind}
        setOpen={(v) => setConfirmKind(v ? confirmKind : null)}
        isDark={isDark}
        title={confirmKind === "CHECK_IN" ? "Xác nhận Check In" : "Xác nhận Check Out"}
        message={`Ghi nhận ${confirmKind === "CHECK_IN" ? "Check In" : "Check Out"} lúc ${dayjs().format("HH:mm")} hôm nay?`}
        confirmText="Xác nhận"
        loading={checking}
        onConfirm={() => {
          if (confirmKind) onCheck(confirmKind);
          setConfirmKind(null);
        }}
      />
    </Space>
  );
}

function HistoryTab({
  thang,
  nam,
  setThang,
  setNam,
  rows,
  loading,
}: {
  thang: number;
  nam: number;
  setThang: (v: number) => void;
  setNam: (v: number) => void;
  rows: NgayCong[];
  loading: boolean;
}) {
  const sorted = [...rows].sort((a, b) => dayjs(b.ngay).valueOf() - dayjs(a.ngay).valueOf());
  return (
    <Space direction="vertical" size={14} style={{ width: "100%" }}>
      <Row gutter={12}>
        <Col xs={12} md={4}>
          <Select style={{ width: "100%" }} value={thang} onChange={setThang} options={MONTH_OPTIONS} />
        </Col>
        <Col xs={12} md={4}>
          <InputNumber style={{ width: "100%" }} value={nam} onChange={(v) => setNam(Number(v))} min={2000} max={2200} />
        </Col>
      </Row>
      <Table<NgayCong>
        rowKey="id_ngay_cong"
        loading={loading}
        dataSource={sorted}
        pagination={{ pageSize: 15 }}
        locale={{ emptyText: <EmptyState message="Chưa có dữ liệu chấm công tháng này" /> }}
        columns={[
          { title: "Ngày", dataIndex: "ngay", render: (v) => dayjs(v).format("DD/MM/YYYY (dddd)") },
          { title: "Check In", dataIndex: "gio_vao_dau_tien", render: timeOnly },
          { title: "Check Out", dataIndex: "gio_ra_cuoi_cung", render: timeOnly },
          { title: "Số giờ thực tế", dataIndex: "so_gio_thuc_te", align: "right" },
          { title: "Trạng thái", dataIndex: "trang_thai", render: (v) => <AttendanceStatusBadge kind="ngay-cong" value={v} /> },
        ]}
      />
    </Space>
  );
}

type ExplainStep = "date" | "type" | "reason" | "preview" | "submit";

function ExplainTab({
  isDark,
  messageApi,
  thang,
  nam,
  rows,
  xacNhan,
  onSubmitted,
}: {
  isDark: boolean;
  messageApi: MessageApi;
  thang: number;
  nam: number;
  rows: NgayCong[];
  xacNhan?: string;
  onSubmitted: () => void;
}) {
  const [step, setStep] = useState<ExplainStep>("date");
  const [selectedDay, setSelectedDay] = useState<NgayCong | null>(null);
  const [loaiLoi, setLoaiLoi] = useState<LoaiGiaiTrinh>("THIEU_CHECK_IN");
  const [proposedTime, setProposedTime] = useState<Dayjs | null>(null);
  const [lyDo, setLyDo] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);

  const eligibleDays = rows.filter((r) => ["THIEU_CHECK_IN", "THIEU_CHECK_OUT"].includes(r.trang_thai));

  const monthStart = dayjs(`${nam}-${String(thang).padStart(2, "0")}-01`);
  const myRequestsQuery = useQuery({
    queryKey: ["attendance", "me", "don-bo-sung-cong", thang, nam],
    queryFn: async () =>
      (
        await AttendanceAPI.getMyNgoaiLe({
          tu_ngay: monthStart.format("YYYY-MM-DD"),
          den_ngay: monthStart.endOf("month").format("YYYY-MM-DD"),
        })
      ).data?.data as any[],
  });

  const allSteps: { key: ExplainStep; title: string; description: string }[] = [
    { key: "date", title: "Chọn ngày", description: "Ngày thiếu chấm công" },
    { key: "type", title: "Chọn loại", description: "Thiếu Check In / Check Out" },
    { key: "reason", title: "Nhập lý do", description: "Giờ đề xuất + lý do" },
    { key: "preview", title: "Preview", description: "Xem lại trước khi gửi" },
    { key: "submit", title: "Gửi", description: "Gửi cho Trưởng phòng" },
  ];
  const currentIndex = allSteps.findIndex((s) => s.key === step);

  const submitMutation = useMutation({
    mutationFn: () => {
      const payload: CreateGiaiTrinhDto = {
        ngay: selectedDay!.ngay,
        loai_loi: loaiLoi,
        ly_do: lyDo,
        ...(loaiLoi === "THIEU_CHECK_IN" ? { gio_vao_de_xuat: proposedTime!.format("HH:mm") } : { gio_ra_de_xuat: proposedTime!.format("HH:mm") }),
      };
      return AttendanceAPI.createNgoaiLe(payload);
    },
    onSuccess: () => {
      messageApi.success("Đã gửi giải trình cho Trưởng phòng — không thể sửa lại");
      setConfirmOpen(false);
      setStep("date");
      setSelectedDay(null);
      setProposedTime(null);
      setLyDo("");
      onSubmitted();
    },
    onError: (err) => {
      setConfirmOpen(false);
      messageApi.error(getApiErrorMessage(err, "Không gửi được giải trình"));
    },
  });

  const goNext = () => {
    if (step === "date") {
      if (!selectedDay) {
        messageApi.warning("Chọn 1 ngày cần giải trình");
        return;
      }
      setLoaiLoi(selectedDay.trang_thai === "THIEU_CHECK_OUT" ? "THIEU_CHECK_OUT" : "THIEU_CHECK_IN");
      setStep("type");
      return;
    }
    if (step === "type") {
      setStep("reason");
      return;
    }
    if (step === "reason") {
      if (!proposedTime) {
        messageApi.warning("Chọn giờ đề xuất");
        return;
      }
      if (!lyDo.trim()) {
        messageApi.warning("Nhập lý do");
        return;
      }
      setStep("preview");
      return;
    }
    if (step === "preview") {
      setStep("submit");
    }
  };

  const goBack = () => {
    if (currentIndex > 0) setStep(allSteps[currentIndex - 1].key);
  };

  return (
    <Space direction="vertical" size={18} style={{ width: "100%" }}>
      <Card size="small" title={`Đơn giải trình / bổ sung công đã gửi — Tháng ${thang}/${nam}`}>
        <Table
          rowKey={(record: any) => record.id_don_bo_sung_cong || record.id}
          size="small"
          loading={myRequestsQuery.isLoading}
          dataSource={myRequestsQuery.data || []}
          pagination={false}
          locale={{ emptyText: <EmptyState message="Chưa gửi đơn nào trong tháng này" /> }}
          columns={[
            { title: "Ngày", dataIndex: "ngay", render: (v: any) => dayjs(v).format("DD/MM/YYYY") },
            { title: "Loại", dataIndex: "loai_loi" },
            { title: "Lý do", dataIndex: "ly_do", ellipsis: true },
            {
              title: "Trạng thái",
              dataIndex: "trang_thai",
              render: (v: any) => <AttendanceStatusBadge kind="don-bo-sung" value={v} />,
            },
            { title: "Phản hồi", dataIndex: "phan_hoi", ellipsis: true, render: (v: any) => v || "--" },
          ]}
        />
      </Card>
      {xacNhan && (
        <Alert
          type={xacNhan === "CO_YEU_CAU_BO_SUNG" ? "warning" : "success"}
          showIcon
          message={`Trạng thái xác nhận công tháng ${thang}/${nam}: ${
            xacNhan === "CO_YEU_CAU_BO_SUNG" ? "Đang có yêu cầu bổ sung chờ xử lý" : xacNhan === "DA_XAC_NHAN" ? "Đã xác nhận" : "Chờ xác nhận"
          }`}
        />
      )}

      <Steps size="small" current={currentIndex} items={allSteps} />

      {step === "date" && (
        <div>
          {eligibleDays.length === 0 ? (
            <EmptyState message="Không có ngày nào thiếu chấm công trong tháng này" description="Chỉ những ngày Thiếu Check In / Thiếu Check Out mới cần giải trình." />
          ) : (
            <Table<NgayCong>
              rowKey="id_ngay_cong"
              dataSource={eligibleDays}
              pagination={false}
              rowSelection={{
                type: "radio",
                selectedRowKeys: selectedDay ? [selectedDay.id_ngay_cong] : [],
                onChange: (_, rows2) => setSelectedDay(rows2[0] || null),
              }}
              onRow={(record) => ({ onClick: () => setSelectedDay(record) })}
              columns={[
                { title: "Ngày", dataIndex: "ngay", render: (v) => dayjs(v).format("DD/MM/YYYY (dddd)") },
                { title: "Trạng thái", dataIndex: "trang_thai", render: (v) => <AttendanceStatusBadge kind="ngay-cong" value={v} /> },
              ]}
            />
          )}
        </div>
      )}

      {step === "type" && selectedDay && (
        <Space direction="vertical" size={14}>
          <Text>Ngày <strong>{dayjs(selectedDay.ngay).format("DD/MM/YYYY")}</strong> đang ở trạng thái:</Text>
          <Radio.Group value={loaiLoi} disabled>
            <Radio value="THIEU_CHECK_IN">Thiếu Check In</Radio>
            <Radio value="THIEU_CHECK_OUT">Thiếu Check Out</Radio>
          </Radio.Group>
          <Text type="secondary">Loại giải trình được xác định tự động theo đúng trạng thái ngày công thật, không thể chọn khác.</Text>
        </Space>
      )}

      {step === "reason" && selectedDay && (
        <Space direction="vertical" size={14} style={{ maxWidth: 480 }}>
          <div>
            <Text strong>{loaiLoi === "THIEU_CHECK_IN" ? "Giờ vào đề xuất *" : "Giờ ra đề xuất *"}</Text>
            <TimePicker style={{ width: "100%", marginTop: 6 }} format="HH:mm" value={proposedTime} onChange={setProposedTime} />
          </div>
          <div>
            <Text strong>Lý do *</Text>
            <Input.TextArea rows={4} style={{ marginTop: 6 }} value={lyDo} onChange={(e) => setLyDo(e.target.value)} placeholder="Giải thích lý do thiếu chấm công" />
          </div>
        </Space>
      )}

      {step === "preview" && selectedDay && (
        <Descriptions bordered column={1}>
          <Descriptions.Item label="Ngày">{dayjs(selectedDay.ngay).format("DD/MM/YYYY")}</Descriptions.Item>
          <Descriptions.Item label="Loại">{loaiLoi === "THIEU_CHECK_IN" ? "Thiếu Check In" : "Thiếu Check Out"}</Descriptions.Item>
          <Descriptions.Item label={loaiLoi === "THIEU_CHECK_IN" ? "Giờ vào đề xuất" : "Giờ ra đề xuất"}>{proposedTime?.format("HH:mm")}</Descriptions.Item>
          <Descriptions.Item label="Lý do">{lyDo}</Descriptions.Item>
        </Descriptions>
      )}

      {step === "submit" && (
        <Alert type="info" showIcon message="Sẵn sàng gửi cho Trưởng phòng duyệt. Sau khi gửi sẽ không thể sửa lại." />
      )}

      <Row justify="space-between">
        <Button icon={<LeftOutlined />} disabled={currentIndex === 0} onClick={goBack}>
          Quay lại
        </Button>
        {step === "submit" ? (
          <Button type="primary" icon={<FileTextOutlined />} onClick={() => setConfirmOpen(true)}>
            Gửi giải trình
          </Button>
        ) : (
          <Button type="primary" icon={<RightOutlined />} onClick={goNext}>
            Tiếp tục
          </Button>
        )}
      </Row>

      <ConfirmationDialog
        open={confirmOpen}
        setOpen={setConfirmOpen}
        isDark={isDark}
        title="Xác nhận gửi giải trình"
        message="Sau khi gửi, bạn sẽ không thể sửa lại đơn này. Trưởng phòng sẽ xem xét và duyệt/từ chối."
        confirmText="Gửi"
        loading={submitMutation.isPending}
        onConfirm={() => submitMutation.mutate()}
      />
    </Space>
  );
}

// Dang ky cong tac / WFH dung chung don_bo_sung_cong voi "Giai trinh" (khong phai bang moi):
// - Cong tac -> loai_loi CONG_TAC_NGOAI (backend co san, cham cong tinh nguyen ngay cong).
// - WFH -> backend khong co loai_loi rieng, dung DIEU_CHINH_CONG + trang_thai_de_xuat: "WFH"
//   de Truong phong/HR biet ro day la yeu cau WFH khi duyet/ap dung, khong phai "dieu chinh
//   cong" chung mo ho nhu truoc.
function CongTacWfhTab({
  isDark,
  messageApi,
  onSubmitted,
}: {
  isDark: boolean;
  messageApi: MessageApi;
  onSubmitted: () => void;
}) {
  const [loai, setLoai] = useState<LoaiDangKyCongTacWfh>("CONG_TAC_NGOAI");
  const [ngay, setNgay] = useState<Dayjs | null>(null);
  const [gioVao, setGioVao] = useState<Dayjs | null>(dayjs("08:00", "HH:mm"));
  const [gioRa, setGioRa] = useState<Dayjs | null>(dayjs("17:00", "HH:mm"));
  const [caNgay, setCaNgay] = useState(true);
  const [lyDo, setLyDo] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);

  const reset = () => {
    setNgay(null);
    setLyDo("");
    setCaNgay(true);
  };

  const submitMutation = useMutation({
    mutationFn: () => {
      const payload: CreateCongTacWfhDto = {
        ngay: ngay!.format("YYYY-MM-DD"),
        loai_loi: loai,
        ly_do: lyDo,
        gio_vao_de_xuat: gioVao!.format("HH:mm"),
        gio_ra_de_xuat: gioRa!.format("HH:mm"),
        gia_tri_ngay_cong_de_xuat: caNgay ? 1 : 0.5,
        ...(loai === "DIEU_CHINH_CONG" ? { trang_thai_de_xuat: "WFH" } : {}),
      };
      return AttendanceAPI.createNgoaiLe(payload);
    },
    onSuccess: () => {
      messageApi.success("Đã gửi đăng ký cho Trưởng phòng — không thể sửa lại");
      setConfirmOpen(false);
      reset();
      onSubmitted();
    },
    onError: (err) => {
      setConfirmOpen(false);
      messageApi.error(getApiErrorMessage(err, "Không gửi được đăng ký"));
    },
  });

  const canSubmit = Boolean(ngay && gioVao && gioRa && lyDo.trim());

  return (
    <Space direction="vertical" size={18} style={{ width: "100%", maxWidth: 560 }}>
      <Alert
        type="info"
        showIcon
        message="Đăng ký trước khi đi công tác hoặc làm việc tại nhà"
        description="Đơn sẽ gửi cho Trưởng phòng duyệt, sau đó HR áp dụng vào bảng công. Không thể sửa sau khi gửi."
      />

      <div>
        <Text strong>Loại đăng ký *</Text>
        <Radio.Group
          value={loai}
          onChange={(e) => setLoai(e.target.value)}
          style={{ display: "block", marginTop: 8 }}
        >
          <Space direction="vertical">
            <Radio value="CONG_TAC_NGOAI">
              <CarOutlined /> Công tác (đi làm việc ngoài văn phòng)
            </Radio>
            <Radio value="DIEU_CHINH_CONG">
              <HomeOutlined /> Làm việc tại nhà (WFH)
            </Radio>
          </Space>
        </Radio.Group>
      </div>

      <Row gutter={14}>
        <Col xs={24} md={12}>
          <Text strong>Ngày *</Text>
          <DatePicker
            aria-label="Ngày đăng ký"
            style={{ width: "100%", marginTop: 6 }}
            format="DD/MM/YYYY"
            value={ngay}
            onChange={setNgay}
          />
        </Col>
        <Col xs={24} md={12}>
          <Text strong>Áp dụng</Text>
          <Radio.Group
            style={{ display: "block", marginTop: 6 }}
            value={caNgay}
            onChange={(e) => setCaNgay(e.target.value)}
            options={[
              { label: "Cả ngày", value: true },
              { label: "Nửa ngày", value: false },
            ]}
            optionType="button"
          />
        </Col>
        <Col xs={24} md={12}>
          <Text strong>Giờ bắt đầu *</Text>
          <TimePicker style={{ width: "100%", marginTop: 6 }} format="HH:mm" value={gioVao} onChange={setGioVao} />
        </Col>
        <Col xs={24} md={12}>
          <Text strong>Giờ kết thúc *</Text>
          <TimePicker style={{ width: "100%", marginTop: 6 }} format="HH:mm" value={gioRa} onChange={setGioRa} />
        </Col>
        <Col span={24}>
          <Text strong>Lý do *</Text>
          <Input.TextArea
            aria-label="Lý do đăng ký"
            rows={4}
            style={{ marginTop: 6 }}
            value={lyDo}
            onChange={(e) => setLyDo(e.target.value)}
            placeholder={loai === "CONG_TAC_NGOAI" ? "VD: Công tác tại chi nhánh khách hàng theo phân công" : "VD: Làm việc tại nhà theo phê duyệt trước của quản lý"}
          />
        </Col>
      </Row>

      <Row justify="end">
        <Button type="primary" disabled={!canSubmit} onClick={() => setConfirmOpen(true)}>
          Gửi đăng ký
        </Button>
      </Row>

      <ConfirmationDialog
        open={confirmOpen}
        setOpen={setConfirmOpen}
        isDark={isDark}
        title={loai === "CONG_TAC_NGOAI" ? "Xác nhận đăng ký công tác" : "Xác nhận đăng ký làm việc tại nhà"}
        message="Sau khi gửi, bạn sẽ không thể sửa lại đơn này. Trưởng phòng sẽ xem xét và duyệt/từ chối."
        confirmText="Gửi"
        loading={submitMutation.isPending}
        onConfirm={() => submitMutation.mutate()}
      />
    </Space>
  );
}

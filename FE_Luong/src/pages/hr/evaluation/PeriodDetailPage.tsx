import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import type { ColumnsType } from "antd/es/table";
import {
  Alert,
  Button,
  Card,
  Col,
  Descriptions,
  Empty,
  Result,
  Row,
  Skeleton,
  Space,
  Table,
  Tabs,
  Tag,
  Tooltip,
  message,
} from "antd";
import {
  CalendarOutlined,
  CheckCircleOutlined,
  FileDoneOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { useTheme } from "../../../context/giaodiencontext";
import { PeriodApi } from "../../../services/evaluation/periodApi";
import { FormApi } from "../../../services/evaluation/formApi";
import { evaluationKeys } from "../../../services/evaluation/queryKeys";
import EvaluationPageHeader from "../../../components/evaluation/EvaluationPageHeader";
import StatusBadge from "../../../components/evaluation/StatusBadge";
import RatingBadge from "../../../components/evaluation/RatingBadge";
import ProgressCard from "../../../components/evaluation/ProgressCard";
import ConfirmationDialog from "../../../components/evaluation/ConfirmationDialog";
import StatTile from "../../../components/common/StatTile";
import { getApiErrorMessage } from "../../../utils/apiError";
import PeriodFormModal, { type PeriodFormValues } from "./PeriodFormModal";
import type {
  CreateEvaluationPeriodDto,
  NhanVienDanhSachResponse,
  PhieuListResponse,
  TrangThaiKyDanhGia,
  TrangThaiPhieuDanhGia,
} from "../../../types/evaluation";

const formatDate = (value?: string) => (value ? dayjs(value).format("DD/MM/YYYY") : "--");
const money = (value?: number | null) =>
  value === null || value === undefined ? "--" : `${new Intl.NumberFormat("vi-VN").format(value)} đ`;

const employeeListColumns: ColumnsType<NhanVienDanhSachResponse> = [
  { title: "CCCD", dataIndex: "cccd_nv", width: 140 },
  { title: "Họ tên", dataIndex: "ten_nhan_vien" },
  { title: "Phòng ban", dataIndex: "id_pb_snapshot", width: 120 },
  { title: "Chức vụ", dataIndex: "id_chuc_vu_snapshot", width: 120 },
  { title: "Chức danh", dataIndex: "chuc_danh_snapshot", width: 160 },
  { title: "Quản lý", dataIndex: "cccd_manager_snapshot", width: 140, render: (v) => v || "--" },
  {
    title: "Trạng thái",
    dataIndex: "trang_thai",
    width: 110,
    render: (v: "VALID" | "INVALID") =>
      v === "VALID" ? (
        <Tag color="green">VALID</Tag>
      ) : (
        <Tooltip title="Không xác định được quản lý cho phòng ban của nhân viên này">
          <Tag color="red">INVALID</Tag>
        </Tooltip>
      ),
  },
];

const formsColumns: ColumnsType<PhieuListResponse> = [
  { title: "Mã phiếu", dataIndex: "id", width: 140 },
  { title: "Nhân viên", dataIndex: "ten_nhan_vien" },
  { title: "Phòng ban", dataIndex: "nhan_vien_phong_ban", width: 130, render: (v) => v || "--" },
  { title: "Chức vụ", dataIndex: "nhan_vien_chuc_vu", width: 130, render: (v) => v || "--" },
  { title: "Quản lý", dataIndex: "ten_manager", width: 140, render: (v) => v || "--" },
  {
    title: "Trạng thái",
    dataIndex: "trang_thai",
    width: 170,
    render: (v: TrangThaiPhieuDanhGia) => <StatusBadge kind="form" value={v} />,
  },
  {
    title: "Điểm",
    dataIndex: "diem_cuoi_cung",
    width: 90,
    align: "right",
    render: (v: number | null) => (v === null ? "--" : v),
  },
  {
    title: "Xếp loại",
    dataIndex: "xep_loai",
    width: 130,
    render: (v) => <RatingBadge value={v} />,
  },
  { title: "Lương P2 thực nhận", dataIndex: "luong_p2_thuc_nhan", width: 150, render: money },
];

type LifecycleAction = "generate-list" | "generate-forms" | "open" | "close" | "lock" | "delete" | null;

export default function PeriodDetailPage() {
  const { isDark } = useTheme();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [messageApi, contextHolder] = message.useMessage();
  const [activeTab, setActiveTab] = useState("overview");
  const [editOpen, setEditOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<LifecycleAction>(null);
  const [lastGeneratedList, setLastGeneratedList] = useState<NhanVienDanhSachResponse[] | null>(null);

  const colors = {
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
    sub: isDark ? "#94a3b8" : "#64748b",
  };

  const periodQuery = useQuery({
    queryKey: evaluationKeys.period(id || ""),
    queryFn: async () => (await PeriodApi.detail(id!)).data.data,
    enabled: Boolean(id),
  });

  const period = periodQuery.data;
  const formsEnabled = Boolean(
    period && ["FORM_GENERATED", "OPEN", "CLOSED", "LOCKED"].includes(period.trang_thai),
  );

  const formsQuery = useQuery({
    queryKey: evaluationKeys.forms({ id_ky: id }),
    queryFn: async () => (await FormApi.list({ id_ky: id })).data.data,
    enabled: Boolean(id) && formsEnabled,
  });

  const invalidatePeriod = () => {
    queryClient.invalidateQueries({ queryKey: evaluationKeys.period(id || "") });
    queryClient.invalidateQueries({ queryKey: ["evaluation", "periods"] });
  };

  const updateMutation = useMutation({
    mutationFn: (payload: Partial<CreateEvaluationPeriodDto>) => PeriodApi.update(id!, payload),
    onSuccess: (res) => {
      messageApi.success(res.data.message || "Cập nhật kỳ đánh giá thành công");
      setEditOpen(false);
      invalidatePeriod();
    },
    onError: (err) => messageApi.error(getApiErrorMessage(err, "Không cập nhật được kỳ đánh giá")),
  });

  const deleteMutation = useMutation({
    mutationFn: () => PeriodApi.remove(id!),
    onSuccess: () => {
      messageApi.success("Xóa kỳ đánh giá thành công");
      queryClient.invalidateQueries({ queryKey: ["evaluation", "periods"] });
      navigate("/dashboard/hr/evaluation/periods");
    },
    onError: (err) => messageApi.error(getApiErrorMessage(err, "Chỉ xóa được kỳ đang ở trạng thái nháp")),
    onSettled: () => setConfirmAction(null),
  });

  const generateListMutation = useMutation({
    mutationFn: () => PeriodApi.generateEmployeeList(id!),
    onSuccess: (res) => {
      messageApi.success(res.data.message || "Tạo danh sách nhân viên đánh giá thành công");
      setLastGeneratedList(res.data.data.danh_sach_nhan_vien);
      setActiveTab("employees");
      invalidatePeriod();
    },
    onError: (err) => messageApi.error(getApiErrorMessage(err, "Không tạo được danh sách nhân viên")),
    onSettled: () => setConfirmAction(null),
  });

  const generateFormsMutation = useMutation({
    mutationFn: () => PeriodApi.generateForms(id!),
    onSuccess: (res) => {
      messageApi.success(res.data.message || "Tạo phiếu đánh giá thành công");
      setActiveTab("forms");
      invalidatePeriod();
    },
    onError: (err) => messageApi.error(getApiErrorMessage(err, "Không tạo được phiếu đánh giá")),
    onSettled: () => setConfirmAction(null),
  });

  const openMutation = useMutation({
    mutationFn: () => PeriodApi.open(id!),
    onSuccess: (res) => {
      messageApi.success(res.data.message || "Mở kỳ đánh giá thành công");
      invalidatePeriod();
    },
    onError: (err) => messageApi.error(getApiErrorMessage(err, "Không mở được kỳ đánh giá")),
    onSettled: () => setConfirmAction(null),
  });

  const closeMutation = useMutation({
    mutationFn: () => PeriodApi.close(id!),
    onSuccess: (res) => {
      messageApi.success(res.data.message || "Đóng kỳ đánh giá thành công");
      invalidatePeriod();
    },
    onError: (err) => messageApi.error(getApiErrorMessage(err, "Không đóng được kỳ đánh giá")),
    onSettled: () => setConfirmAction(null),
  });

  const lockMutation = useMutation({
    mutationFn: () => PeriodApi.lock(id!),
    onSuccess: (res) => {
      messageApi.success(res.data.message || "Khóa kỳ đánh giá thành công");
      invalidatePeriod();
    },
    onError: (err) => messageApi.error(getApiErrorMessage(err, "Không khóa được kỳ đánh giá")),
    onSettled: () => setConfirmAction(null),
  });

  const formsStatusBreakdown = useMemo(() => {
    const forms = formsQuery.data || [];
    const counts: Record<TrangThaiPhieuDanhGia, number> = {
      WAITING_EMPLOYEE: 0,
      WAITING_MANAGER: 0,
      WAITING_CALCULATION: 0,
      PUBLISHED: 0,
      REOPENED: 0,
      LOCKED: 0,
    };
    forms.forEach((form) => {
      counts[form.trang_thai] = (counts[form.trang_thai] || 0) + 1;
    });
    return counts;
  }, [formsQuery.data]);

  const employeeStats = useMemo(() => {
    const list = lastGeneratedList || [];
    return {
      total: list.length,
      valid: list.filter((item) => item.trang_thai === "VALID").length,
      invalid: list.filter((item) => item.trang_thai === "INVALID").length,
    };
  }, [lastGeneratedList]);

  if (periodQuery.isError) {
    const status = periodQuery.error instanceof AxiosError ? periodQuery.error.response?.status : undefined;
    return (
      <Result
        status={status === 404 ? "404" : status === 403 ? "403" : "error"}
        title={
          status === 404
            ? "Không tìm thấy dữ liệu"
            : status === 403
              ? "Bạn không có quyền truy cập trang này"
              : "Đã xảy ra lỗi"
        }
        subTitle={getApiErrorMessage(periodQuery.error, "Không tải được kỳ đánh giá")}
        extra={
          <Button type="primary" onClick={() => navigate("/dashboard/hr/evaluation/periods")}>
            Quay lại danh sách
          </Button>
        }
      />
    );
  }

  const status: TrangThaiKyDanhGia | undefined = period?.trang_thai;

  return (
    <div style={{ minHeight: "100vh" }}>
      {contextHolder}
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <EvaluationPageHeader
          isDark={isDark}
          icon={<CalendarOutlined />}
          title={
            periodQuery.isLoading ? (
              <Skeleton.Input active size="small" style={{ width: 220 }} />
            ) : (
              <Space align="center" size={10}>
                {period?.ten_ky}
                {status && <StatusBadge kind="period" value={status} />}
              </Space>
            )
          }
          subtitle={
            period
              ? `${formatDate(period.ngay_bat_dau)} → ${formatDate(period.ngay_ket_thuc)} · Mẫu: ${period.mau?.ten_mau || period.id_mau}`
              : undefined
          }
          breadcrumb={[
            { label: "Kỳ đánh giá", path: "/dashboard/hr/evaluation/periods" },
            { label: period?.ma_ky || id || "" },
          ]}
          extra={
            !periodQuery.isLoading && status && (
              <Space wrap>
                {status === "DRAFT" && (
                  <>
                    <Button onClick={() => setEditOpen(true)}>Sửa</Button>
                    <Button danger onClick={() => setConfirmAction("delete")}>
                      Xóa
                    </Button>
                    <Button type="primary" onClick={() => setConfirmAction("generate-list")}>
                      Tạo danh sách nhân viên
                    </Button>
                  </>
                )}
                {status === "EMPLOYEE_LIST_CREATED" && (
                  <Button type="primary" onClick={() => setConfirmAction("generate-forms")}>
                    Tạo phiếu đánh giá
                  </Button>
                )}
                {status === "FORM_GENERATED" && (
                  <Button type="primary" onClick={() => setConfirmAction("open")}>
                    Mở kỳ đánh giá
                  </Button>
                )}
                {status === "OPEN" && (
                  <Button onClick={() => setConfirmAction("close")}>Đóng kỳ đánh giá</Button>
                )}
                {status === "CLOSED" && (
                  <Button type="primary" onClick={() => setConfirmAction("lock")}>
                    Khóa kỳ đánh giá
                  </Button>
                )}
              </Space>
            )
          }
        />

        {periodQuery.isLoading ? (
          <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
            <Skeleton active paragraph={{ rows: 6 }} />
          </Card>
        ) : (
          period &&
          status && (
            <>
              <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
                <ProgressCard status={status} />
              </Card>

              <Row gutter={[16, 16]}>
                <Col xs={24} md={8}>
                  <StatTile
                    isDark={isDark}
                    color="#2563eb"
                    icon={<TeamOutlined />}
                    title="Nhân viên trong danh sách"
                    value={employeeStats.total || "--"}
                  />
                </Col>
                <Col xs={24} md={8}>
                  <StatTile
                    isDark={isDark}
                    color="#0d9488"
                    icon={<CheckCircleOutlined />}
                    title="Hợp lệ / Không hợp lệ"
                    value={lastGeneratedList ? `${employeeStats.valid} / ${employeeStats.invalid}` : "--"}
                  />
                </Col>
                <Col xs={24} md={8}>
                  <StatTile
                    isDark={isDark}
                    color="#7c3aed"
                    icon={<FileDoneOutlined />}
                    title="Phiếu đã công bố / khóa"
                    value={
                      formsEnabled
                        ? formsStatusBreakdown.PUBLISHED + formsStatusBreakdown.LOCKED
                        : "--"
                    }
                    suffix={formsEnabled ? `/ ${formsQuery.data?.length ?? 0}` : undefined}
                  />
                </Col>
              </Row>

              <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
                <Tabs
                  activeKey={activeTab}
                  onChange={setActiveTab}
                  items={[
                    {
                      key: "overview",
                      label: "Tổng quan",
                      children: (
                        <Descriptions
                          column={{ xs: 1, md: 2 }}
                          bordered
                          size="small"
                          items={[
                            { key: "ma_ky", label: "Mã kỳ", children: period.ma_ky },
                            { key: "ten_ky", label: "Tên kỳ", children: period.ten_ky },
                            { key: "loai_ky", label: "Loại kỳ", children: period.loai_ky },
                            { key: "mau", label: "Mẫu đánh giá", children: period.mau?.ten_mau || period.id_mau },
                            { key: "batdau", label: "Ngày bắt đầu", children: formatDate(period.ngay_bat_dau) },
                            { key: "ketthuc", label: "Ngày kết thúc", children: formatDate(period.ngay_ket_thuc) },
                            {
                              key: "hopdong",
                              label: "Loại hợp đồng",
                              children: period.loai_hop_dong || "Tất cả",
                            },
                            {
                              key: "phongban",
                              label: "Phòng ban áp dụng",
                              children:
                                period.pham_vi_phong_ban && period.pham_vi_phong_ban.length > 0
                                  ? period.pham_vi_phong_ban.map((p) => p.ten_pb || p.id_pb).join(", ")
                                  : "Tất cả phòng ban",
                            },
                            {
                              key: "chucvu",
                              label: "Chức vụ áp dụng",
                              children:
                                period.pham_vi_chuc_vu && period.pham_vi_chuc_vu.length > 0
                                  ? period.pham_vi_chuc_vu.map((c) => c.ten_chuc_vu || c.id_chuc_vu).join(", ")
                                  : "Tất cả chức vụ",
                            },
                            { key: "created", label: "Ngày tạo", children: formatDate(period.created_at) },
                          ]}
                        />
                      ),
                    },
                    {
                      key: "employees",
                      label: "Danh sách nhân viên",
                      disabled: status === "DRAFT",
                      children: lastGeneratedList ? (
                        <Table<NhanVienDanhSachResponse>
                          rowKey="cccd_nv"
                          dataSource={lastGeneratedList}
                          scroll={{ x: 900 }}
                          pagination={{ pageSize: 10 }}
                          columns={employeeListColumns}
                        />
                      ) : (
                        <Empty description="Chưa tạo danh sách nhân viên ở lần xem này">
                          <Alert
                            type="info"
                            showIcon
                            style={{ textAlign: "left", marginTop: 12 }}
                            message="Danh sách chỉ hiển thị ngay sau khi tạo"
                            description='Danh sách nhân viên chỉ xem được ngay sau khi bấm "Generate Employee List". Nếu bạn đã rời khỏi trang này, hãy chuyển sang tab "Phiếu đánh giá" để xem kết quả sau khi phiếu đã được tạo.'
                          />
                        </Empty>
                      ),
                    },
                    {
                      key: "forms",
                      label: "Phiếu đánh giá",
                      disabled: !formsEnabled,
                      children: (
                        <Table<PhieuListResponse>
                          rowKey="id"
                          loading={formsQuery.isLoading}
                          dataSource={formsQuery.data || []}
                          scroll={{ x: 1100 }}
                          pagination={{ pageSize: 10, showSizeChanger: true }}
                          onRow={(record) => ({
                            style: { cursor: "pointer" },
                            onClick: () => navigate(`/dashboard/hr/evaluation/forms/${record.id}`),
                          })}
                          locale={{ emptyText: <Empty description="Chưa có phiếu đánh giá nào" /> }}
                          columns={formsColumns}
                        />
                      ),
                    },
                  ]}
                />
              </Card>
            </>
          )
        )}
      </Space>

      {period && (
        <PeriodFormModal
          open={editOpen}
          setOpen={setEditOpen}
          isDark={isDark}
          mode="edit"
          initialValue={period}
          loading={updateMutation.isPending}
          onSubmit={(values: PeriodFormValues) =>
            updateMutation.mutate({
              ma_ky: values.ma_ky,
              ten_ky: values.ten_ky,
              loai_ky: values.loai_ky,
              id_mau: values.id_mau,
              ngay_bat_dau: values.ngay_bat_dau ? values.ngay_bat_dau.format("YYYY-MM-DD") : undefined,
              ngay_ket_thuc: values.ngay_ket_thuc ? values.ngay_ket_thuc.format("YYYY-MM-DD") : undefined,
              loai_hop_dong: values.loai_hop_dong || null,
              id_phong_ban: values.id_phong_ban,
            })
          }
        />
      )}

      <ConfirmationDialog
        open={confirmAction === "delete"}
        setOpen={(v) => setConfirmAction(v ? "delete" : null)}
        isDark={isDark}
        title="Xóa kỳ đánh giá"
        message={`Thao tác này sẽ xoá vĩnh viễn kỳ ${period?.ma_ky}. Không thể hoàn tác.`}
        confirmText="Xóa"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
      />
      <ConfirmationDialog
        open={confirmAction === "generate-list"}
        setOpen={(v) => setConfirmAction(v ? "generate-list" : null)}
        isDark={isDark}
        title="Tạo danh sách nhân viên"
        message="Hệ thống sẽ chốt danh sách nhân viên đang hoạt động trong phạm vi và quản lý tương ứng. Tiếp tục?"
        confirmText="Tạo"
        loading={generateListMutation.isPending}
        onConfirm={() => generateListMutation.mutate()}
      />
      <ConfirmationDialog
        open={confirmAction === "generate-forms"}
        setOpen={(v) => setConfirmAction(v ? "generate-forms" : null)}
        isDark={isDark}
        title="Tạo phiếu đánh giá"
        message="Hệ thống sẽ tạo một phiếu đánh giá cho mỗi nhân viên hợp lệ, chốt mẫu và lương hiện tại. Tiếp tục?"
        confirmText="Tạo"
        loading={generateFormsMutation.isPending}
        onConfirm={() => generateFormsMutation.mutate()}
      />
      <ConfirmationDialog
        open={confirmAction === "open"}
        setOpen={(v) => setConfirmAction(v ? "open" : null)}
        isDark={isDark}
        title="Mở kỳ đánh giá"
        message="Nhân viên và quản lý sẽ có thể bắt đầu đánh giá sau khi mở kỳ. Tiếp tục?"
        confirmText="Mở kỳ"
        loading={openMutation.isPending}
        onConfirm={() => openMutation.mutate()}
      />
      <ConfirmationDialog
        open={confirmAction === "close"}
        setOpen={(v) => setConfirmAction(v ? "close" : null)}
        isDark={isDark}
        title="Đóng kỳ đánh giá"
        message="Sau khi đóng, sẽ không thể tự đánh giá / đánh giá quản lý thêm. Tiếp tục?"
        confirmText="Đóng kỳ"
        loading={closeMutation.isPending}
        onConfirm={() => closeMutation.mutate()}
      />
      <ConfirmationDialog
        open={confirmAction === "lock"}
        setOpen={(v) => setConfirmAction(v ? "lock" : null)}
        isDark={isDark}
        title="Khóa kỳ đánh giá"
        message="Thao tác này khoá vĩnh viễn kỳ và toàn bộ phiếu. Yêu cầu mọi phiếu đã Công bố/Khoá và không còn phản hồi chờ xử lý. Tiếp tục?"
        confirmText="Khóa kỳ"
        loading={lockMutation.isPending}
        onConfirm={() => lockMutation.mutate()}
      />
    </div>
  );
}

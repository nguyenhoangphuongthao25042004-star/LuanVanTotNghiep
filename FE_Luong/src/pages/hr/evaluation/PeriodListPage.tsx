import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import type { ColumnsType } from "antd/es/table";
import { Button, Card, Col, Empty, Input, Popconfirm, Result, Row, Select, Space, Table, message } from "antd";
import {
  CalendarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  LockOutlined,
  PlusOutlined,
  ReloadOutlined,
  UnorderedListOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { useTheme } from "../../../context/giaodiencontext";
import { PeriodApi } from "../../../services/evaluation/periodApi";
import { evaluationKeys } from "../../../services/evaluation/queryKeys";
import EvaluationPageHeader from "../../../components/evaluation/EvaluationPageHeader";
import StatusBadge from "../../../components/evaluation/StatusBadge";
import StatTile from "../../../components/common/StatTile";
import { getApiErrorMessage } from "../../../utils/apiError";
import type { KyResponse, TrangThaiKyDanhGia } from "../../../types/evaluation";

const formatDate = (value?: string) => (value ? dayjs(value).format("DD/MM/YYYY") : "--");

const STATUS_OPTIONS: { value: TrangThaiKyDanhGia; label: string }[] = [
  { value: "DRAFT", label: "Nháp" },
  { value: "EMPLOYEE_LIST_CREATED", label: "Đã tạo danh sách NV" },
  { value: "FORM_GENERATED", label: "Đã tạo phiếu" },
  { value: "OPEN", label: "Đang mở" },
  { value: "CLOSED", label: "Đã đóng" },
  { value: "LOCKED", label: "Đã khóa" },
  { value: "CANCELLED", label: "Đã hủy" },
];

export default function PeriodListPage() {
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [messageApi, contextHolder] = message.useMessage();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<TrangThaiKyDanhGia | undefined>(undefined);

  const colors = {
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
  };

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: evaluationKeys.periods({ trang_thai: statusFilter }),
    queryFn: async () => (await PeriodApi.list(statusFilter ? { trang_thai: statusFilter } : undefined)).data.data,
    staleTime: 30 * 1000,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => PeriodApi.remove(id),
    onSuccess: () => {
      messageApi.success("Xóa kỳ đánh giá thành công");
      queryClient.invalidateQueries({ queryKey: ["evaluation", "periods"] });
    },
    onError: (err) => messageApi.error(getApiErrorMessage(err, "Chỉ xóa được kỳ đang ở trạng thái nháp")),
  });

  const filtered = useMemo(() => {
    const list = data || [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (item) => item.ma_ky.toLowerCase().includes(q) || item.ten_ky.toLowerCase().includes(q),
    );
  }, [data, search]);

  const stats = useMemo(
    () => ({
      total: (data || []).length,
      open: (data || []).filter((item) => item.trang_thai === "OPEN").length,
      inProgress: (data || []).filter((item) =>
        ["EMPLOYEE_LIST_CREATED", "FORM_GENERATED"].includes(item.trang_thai),
      ).length,
      locked: (data || []).filter((item) => item.trang_thai === "LOCKED").length,
    }),
    [data],
  );

  const isForbidden = isError && error instanceof AxiosError && error.response?.status === 403;

  const columns: ColumnsType<KyResponse> = [
    { title: "Mã kỳ", dataIndex: "ma_ky", width: 140, sorter: (a, b) => a.ma_ky.localeCompare(b.ma_ky) },
    { title: "Tên kỳ", dataIndex: "ten_ky", sorter: (a, b) => a.ten_ky.localeCompare(b.ten_ky) },
    { title: "Loại kỳ", dataIndex: "loai_ky", width: 110 },
    { title: "Bắt đầu", dataIndex: "ngay_bat_dau", width: 110, render: formatDate },
    { title: "Kết thúc", dataIndex: "ngay_ket_thuc", width: 110, render: formatDate },
    {
      title: "Trạng thái",
      dataIndex: "trang_thai",
      width: 160,
      render: (v: TrangThaiKyDanhGia) => <StatusBadge kind="period" value={v} />,
    },
    { title: "Mẫu áp dụng", dataIndex: ["mau", "ten_mau"], width: 170, render: (v) => v || "--" },
    {
      title: "Ngày tạo",
      dataIndex: "created_at",
      width: 150,
      sorter: (a, b) => dayjs(a.created_at).valueOf() - dayjs(b.created_at).valueOf(),
      defaultSortOrder: "descend",
      render: formatDate,
    },
    {
      title: "Thao tác",
      width: 100,
      render: (_, record) =>
        record.trang_thai === "DRAFT" ? (
          <Popconfirm
            title="Xóa kỳ đánh giá?"
            description={`Thao tác này sẽ xoá vĩnh viễn kỳ ${record.ma_ky}. Không thể hoàn tác.`}
            okButtonProps={{ danger: true }}
            onConfirm={(e) => {
              e?.stopPropagation();
              deleteMutation.mutate(record.id);
            }}
            onCancel={(e) => e?.stopPropagation()}
          >
            <Button danger size="small" onClick={(e) => e.stopPropagation()}>
              Xóa
            </Button>
          </Popconfirm>
        ) : (
          "--"
        ),
    },
  ];

  const goToDetail = (id: string) => navigate(`/dashboard/hr/evaluation/periods/${id}`);

  return (
    <div style={{ minHeight: "100vh" }}>
      {contextHolder}
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <EvaluationPageHeader
          isDark={isDark}
          icon={<CalendarOutlined />}
          title="Kỳ đánh giá"
          subtitle="Quản lý toàn bộ vòng đời kỳ đánh giá năng lực P2."
          extra={
            <Space wrap>
              <Button icon={<ReloadOutlined />} loading={isFetching} onClick={() => refetch()}>
                Tải lại
              </Button>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => navigate("/dashboard/hr/evaluation/periods/new")}
              >
                Tạo kỳ mới
              </Button>
            </Space>
          }
        />

        {isForbidden ? (
          <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
            <Result
              status="403"
              title="Bạn không có quyền truy cập trang này"
              subTitle="Vai trò hiện tại không có quyền quản lý kỳ đánh giá."
            />
          </Card>
        ) : (
          <>
            <Row gutter={[16, 16]}>
              <Col xs={24} md={6}>
                <StatTile isDark={isDark} color="#2563eb" icon={<UnorderedListOutlined />} title="Tổng kỳ" value={stats.total} />
              </Col>
              <Col xs={24} md={6}>
                <StatTile isDark={isDark} color="#0d9488" icon={<CheckCircleOutlined />} title="Đang mở" value={stats.open} />
              </Col>
              <Col xs={24} md={6}>
                <StatTile isDark={isDark} color="#7c3aed" icon={<ClockCircleOutlined />} title="Đang chuẩn bị" value={stats.inProgress} />
              </Col>
              <Col xs={24} md={6}>
                <StatTile isDark={isDark} color="#d97706" icon={<LockOutlined />} title="Đã khóa" value={stats.locked} />
              </Col>
            </Row>

            <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
              <Space direction="vertical" size={14} style={{ width: "100%" }}>
                <Row gutter={[12, 12]} align="middle">
                  <Col xs={24} md={10}>
                    <Input.Search
                      allowClear
                      aria-label="Tìm kiếm kỳ đánh giá theo mã hoặc tên"
                      placeholder="Tìm theo mã hoặc tên kỳ..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </Col>
                  <Col xs={24} md={8}>
                    <Select
                      allowClear
                      aria-label="Lọc theo trạng thái kỳ đánh giá"
                      placeholder="Tất cả trạng thái"
                      style={{ width: "100%" }}
                      value={statusFilter}
                      onChange={setStatusFilter}
                      options={STATUS_OPTIONS}
                    />
                  </Col>
                </Row>

                {isError && (
                  <div role="alert" style={{ color: "#dc2626" }}>
                    {getApiErrorMessage(error, "Không tải được danh sách kỳ đánh giá")}
                  </div>
                )}

                <Table<KyResponse>
                  rowKey="id"
                  loading={isLoading}
                  dataSource={filtered}
                  scroll={{ x: 1100 }}
                  pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (t) => `Tổng ${t} kỳ` }}
                  onRow={(record) => ({
                    tabIndex: 0,
                    role: "button",
                    "aria-label": `Xem chi tiết kỳ ${record.ten_ky}`,
                    style: { cursor: "pointer" },
                    onClick: () => goToDetail(record.id),
                    onKeyDown: (e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        goToDetail(record.id);
                      }
                    },
                  })}
                  locale={{
                    emptyText: (
                      <Empty description="Chưa có kỳ đánh giá nào — tạo kỳ mới để bắt đầu">
                        <Button
                          type="primary"
                          icon={<PlusOutlined />}
                          onClick={() => navigate("/dashboard/hr/evaluation/periods/new")}
                        >
                          Tạo kỳ mới
                        </Button>
                      </Empty>
                    ),
                  }}
                  columns={columns}
                />
              </Space>
            </Card>
          </>
        )}
      </Space>
    </div>
  );
}

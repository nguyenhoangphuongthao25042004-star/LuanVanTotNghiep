import { useMemo, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import type { ColumnsType } from "antd/es/table";
import { Card, Col, Empty, Input, Row, Select, Space, Table } from "antd";
import {
  FileSearchOutlined,
  ClockCircleOutlined,
  TeamOutlined,
  CalculatorOutlined,
  CheckCircleOutlined,
  ReloadOutlined,
  LockOutlined,
} from "@ant-design/icons";
import { useTheme } from "../../../context/giaodiencontext";
import { useAuth } from "../../../context/xacthuccontext";
import { FormApi, type FormListFilters } from "../../../services/evaluation/formApi";
import { PeriodApi } from "../../../services/evaluation/periodApi";
import { evaluationKeys } from "../../../services/evaluation/queryKeys";
import EvaluationPageHeader from "../../../components/evaluation/EvaluationPageHeader";
import StatTile from "../../../components/common/StatTile";
import StatusBadge from "../../../components/evaluation/StatusBadge";
import RatingBadge from "../../../components/evaluation/RatingBadge";
import { getApiErrorMessage } from "../../../utils/apiError";
import { getEvaluationBasePath, getEvaluationRoleFlags } from "../../../utils/evaluationPermissions";
import type { PhieuListResponse, TrangThaiPhieuDanhGia } from "../../../types/evaluation";

const money = (value?: number | null) =>
  value === null || value === undefined ? "--" : `${new Intl.NumberFormat("vi-VN").format(value)} đ`;

const STATUS_OPTIONS: { value: TrangThaiPhieuDanhGia; label: string }[] = [
  { value: "WAITING_EMPLOYEE", label: "Chờ tự đánh giá" },
  { value: "WAITING_MANAGER", label: "Chờ quản lý đánh giá" },
  { value: "WAITING_CALCULATION", label: "Chờ tính điểm" },
  { value: "PUBLISHED", label: "Đã công bố" },
  { value: "REOPENED", label: "Đã mở lại" },
  { value: "LOCKED", label: "Đã khóa" },
];

export default function FormListPage() {
  const { isDark } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [periodFilter, setPeriodFilter] = useState<string | undefined>(undefined);
  const [statusFilter, setStatusFilter] = useState<TrangThaiPhieuDanhGia | undefined>(undefined);

  const { roleKey, isPrivileged, isManagerRole } = getEvaluationRoleFlags(user);
  const basePath = getEvaluationBasePath(roleKey);

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
  };

  const filters: FormListFilters = {
    id_ky: periodFilter,
    trang_thai: statusFilter,
  };

  const { data, isLoading, isError, error, isFetching } = useQuery({
    queryKey: evaluationKeys.forms(filters),
    queryFn: async () => (await FormApi.list(filters)).data.data,
    staleTime: 30 * 1000,
  });

  const { data: periods } = useQuery({
    queryKey: evaluationKeys.periods(),
    queryFn: async () => (await PeriodApi.list()).data.data,
    enabled: isPrivileged,
    staleTime: 30 * 1000,
  });

  const filtered = useMemo(() => {
    const list = data || [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((item) => item.ten_nhan_vien.toLowerCase().includes(q));
  }, [data, search]);

  const stats = useMemo(() => {
    const counts: Record<TrangThaiPhieuDanhGia, number> = {
      WAITING_EMPLOYEE: 0,
      WAITING_MANAGER: 0,
      WAITING_CALCULATION: 0,
      PUBLISHED: 0,
      REOPENED: 0,
      LOCKED: 0,
    };
    (data || []).forEach((item) => {
      counts[item.trang_thai] = (counts[item.trang_thai] || 0) + 1;
    });
    return counts;
  }, [data]);

  const goToDetail = (id: string) => navigate(`${basePath}/evaluation/forms/${id}`);

  const columns: ColumnsType<PhieuListResponse> = [
    { title: "Mã phiếu", dataIndex: "id", width: 150 },
    { title: "Kỳ", dataIndex: "ten_ky", width: 150 },
    { title: "Nhân viên", dataIndex: "ten_nhan_vien" },
    { title: "Phòng ban", dataIndex: "nhan_vien_phong_ban", width: 120, render: (v) => v || "--" },
    { title: "Chức vụ", dataIndex: "nhan_vien_chuc_vu", width: 120, render: (v) => v || "--" },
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
    { title: "Xếp loại", dataIndex: "xep_loai", width: 130, render: (v) => <RatingBadge value={v} /> },
    { title: "Lương P2 thực nhận", dataIndex: "luong_p2_thuc_nhan", width: 150, render: money },
  ];

  const title = isPrivileged
    ? "Evaluation Forms"
    : isManagerRole
      ? "Phiếu đánh giá đội nhóm"
      : "Phiếu đánh giá của tôi";
  const subtitle = isPrivileged
    ? "Theo dõi toàn bộ phiếu đánh giá năng lực P2."
    : isManagerRole
      ? "Phiếu đánh giá của các nhân viên bạn quản lý."
      : "Theo dõi tiến trình đánh giá năng lực P2 của bạn.";

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <EvaluationPageHeader
          isDark={isDark}
          icon={<FileSearchOutlined />}
          title={title}
          subtitle={subtitle}
        />

        <Row gutter={[16, 16]}>
          {(
            [
              ["WAITING_EMPLOYEE", "Chờ tự ĐG", "#2563eb", <ClockCircleOutlined />],
              ["WAITING_MANAGER", "Chờ QL", "#0d9488", <TeamOutlined />],
              ["WAITING_CALCULATION", "Chờ tính", "#7c3aed", <CalculatorOutlined />],
              ["PUBLISHED", "Đã công bố", "#16a34a", <CheckCircleOutlined />],
              ["REOPENED", "Mở lại", "#d97706", <ReloadOutlined />],
              ["LOCKED", "Đã khóa", "#dc2626", <LockOutlined />],
            ] as [TrangThaiPhieuDanhGia, string, string, ReactNode][]
          ).map(([key, label, color, icon]) => (
            <Col xs={12} md={4} key={key}>
              <StatTile isDark={isDark} color={color} icon={icon} title={label} value={stats[key]} />
            </Col>
          ))}
        </Row>

        <Card style={{ borderRadius: 18, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Space direction="vertical" size={14} style={{ width: "100%" }}>
            <Row gutter={[12, 12]}>
              <Col xs={24} md={8}>
                <Input.Search
                  allowClear
                  aria-label="Tìm kiếm phiếu đánh giá theo tên nhân viên"
                  placeholder="Tìm theo tên nhân viên..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </Col>
              {isPrivileged && (
                <Col xs={24} md={8}>
                  <Select
                    allowClear
                    aria-label="Lọc theo kỳ đánh giá"
                    placeholder="Tất cả kỳ đánh giá"
                    style={{ width: "100%" }}
                    value={periodFilter}
                    onChange={setPeriodFilter}
                    options={(periods || []).map((p) => ({ value: p.id, label: `${p.ma_ky} - ${p.ten_ky}` }))}
                    showSearch
                    optionFilterProp="label"
                  />
                </Col>
              )}
              <Col xs={24} md={8}>
                <Select
                  allowClear
                  aria-label="Lọc theo trạng thái phiếu"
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
                {getApiErrorMessage(error, "Không tải được danh sách phiếu đánh giá")}
              </div>
            )}

            <Table<PhieuListResponse>
              rowKey="id"
              loading={isLoading || isFetching}
              dataSource={filtered}
              scroll={{ x: 1200 }}
              pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (t) => `Tổng ${t} phiếu` }}
              onRow={(record) => ({
                tabIndex: 0,
                role: "button",
                "aria-label": `Xem chi tiết phiếu của ${record.ten_nhan_vien}`,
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
                  <Empty
                    description={
                      isPrivileged
                        ? "Chưa có phiếu đánh giá nào phù hợp bộ lọc"
                        : "Bạn chưa có phiếu đánh giá nào"
                    }
                  />
                ),
              }}
              columns={columns}
            />
          </Space>
        </Card>
      </Space>
    </div>
  );
}

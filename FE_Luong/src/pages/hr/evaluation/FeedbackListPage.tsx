import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import type { ColumnsType } from "antd/es/table";
import { Card, Col, Empty, Input, Row, Select, Space, Table } from "antd";
import { ClockCircleOutlined, CheckCircleOutlined, CloseCircleOutlined, CommentOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useTheme } from "../../../context/giaodiencontext";
import { useAuth } from "../../../context/xacthuccontext";
import { FeedbackApi, type FeedbackListFilters } from "../../../services/evaluation/feedbackApi";
import { evaluationKeys } from "../../../services/evaluation/queryKeys";
import EvaluationPageHeader from "../../../components/evaluation/EvaluationPageHeader";
import StatTile from "../../../components/common/StatTile";
import StatusBadge from "../../../components/evaluation/StatusBadge";
import { getApiErrorMessage } from "../../../utils/apiError";
import { getEvaluationBasePath, getEvaluationRoleFlags } from "../../../utils/evaluationPermissions";
import type { FeedbackResponse, TrangThaiPhanHoi } from "../../../types/evaluation";

const formatDate = (value?: string | null) => (value ? dayjs(value).format("DD/MM/YYYY HH:mm") : "--");

const STATUS_OPTIONS: { value: TrangThaiPhanHoi; label: string }[] = [
  { value: "OPEN", label: "Chờ xử lý" },
  { value: "ACCEPTED", label: "Đã chấp nhận" },
  { value: "REJECTED", label: "Đã từ chối" },
];

export default function FeedbackListPage() {
  const { isDark } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<TrangThaiPhanHoi | undefined>(undefined);
  const [periodFormFilter, setPeriodFormFilter] = useState("");

  const { roleKey, isPrivileged } = getEvaluationRoleFlags(user);
  const basePath = getEvaluationBasePath(roleKey);

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
  };

  const filters: FeedbackListFilters = {
    trang_thai: statusFilter,
    id_phieu: periodFormFilter || undefined,
  };

  const { data, isLoading, isError, error, isFetching } = useQuery({
    queryKey: evaluationKeys.feedbacks(filters),
    queryFn: async () => (await FeedbackApi.list(filters)).data.data,
    staleTime: 30 * 1000,
  });

  const filtered = useMemo(() => {
    const list = data || [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((item) => item.ly_do.toLowerCase().includes(q));
  }, [data, search]);

  const stats = useMemo(
    () => ({
      open: (data || []).filter((item) => item.trang_thai === "OPEN").length,
      accepted: (data || []).filter((item) => item.trang_thai === "ACCEPTED").length,
      rejected: (data || []).filter((item) => item.trang_thai === "REJECTED").length,
    }),
    [data],
  );

  const goToDetail = (id: string) => navigate(`${basePath}/evaluation/feedback/${id}`);

  const columns: ColumnsType<FeedbackResponse> = [
    { title: "Mã phản hồi", dataIndex: "id", width: 150 },
    {
      title: "Mã phiếu",
      dataIndex: "id_phieu",
      width: 150,
      render: (v) => (
        <a
          onClick={(e) => {
            e.stopPropagation();
            navigate(`${basePath}/evaluation/forms/${v}`);
          }}
        >
          {v}
        </a>
      ),
    },
    ...(isPrivileged ? [{ title: "Nhân viên", dataIndex: "cccd_nv", width: 140 } as const] : []),
    { title: "Lý do", dataIndex: "ly_do", ellipsis: true },
    {
      title: "Trạng thái",
      dataIndex: "trang_thai",
      width: 130,
      render: (v: TrangThaiPhanHoi) => <StatusBadge kind="feedback" value={v} />,
    },
    { title: "Ngày gửi", dataIndex: "created_at", width: 160, render: formatDate },
    { title: "Ngày xử lý", dataIndex: "resolved_at", width: 160, render: formatDate },
  ];

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <EvaluationPageHeader
          isDark={isDark}
          icon={<CommentOutlined />}
          title={isPrivileged ? "Feedback đánh giá P2" : "Phản hồi của tôi"}
          subtitle={
            isPrivileged
              ? "Hàng chờ xử lý phản hồi kết quả đánh giá năng lực P2."
              : "Lịch sử phản hồi kết quả đánh giá bạn đã gửi."
          }
        />

        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}>
            <StatTile isDark={isDark} color="#d97706" icon={<ClockCircleOutlined />} title="Chờ xử lý" value={stats.open} />
          </Col>
          <Col xs={24} md={8}>
            <StatTile isDark={isDark} color="#16a34a" icon={<CheckCircleOutlined />} title="Đã chấp nhận" value={stats.accepted} />
          </Col>
          <Col xs={24} md={8}>
            <StatTile isDark={isDark} color="#dc2626" icon={<CloseCircleOutlined />} title="Đã từ chối" value={stats.rejected} />
          </Col>
        </Row>

        <Card style={{ borderRadius: 18, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Space direction="vertical" size={14} style={{ width: "100%" }}>
            <Row gutter={[12, 12]}>
              <Col xs={24} md={8}>
                <Input.Search
                  allowClear
                  aria-label="Tìm kiếm phản hồi theo lý do"
                  placeholder="Tìm theo lý do..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </Col>
              <Col xs={24} md={8}>
                <Input
                  allowClear
                  aria-label="Lọc theo mã phiếu"
                  placeholder="Lọc theo mã phiếu"
                  value={periodFormFilter}
                  onChange={(e) => setPeriodFormFilter(e.target.value)}
                />
              </Col>
              <Col xs={24} md={8}>
                <Select
                  allowClear
                  aria-label="Lọc theo trạng thái phản hồi"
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
                {getApiErrorMessage(error, "Không tải được danh sách phản hồi")}
              </div>
            )}

            <Table<FeedbackResponse>
              rowKey="id"
              loading={isLoading || isFetching}
              dataSource={filtered}
              scroll={{ x: 900 }}
              pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (t) => `Tổng ${t} phản hồi` }}
              onRow={(record) => ({
                tabIndex: 0,
                role: "button",
                "aria-label": `Xem chi tiết phản hồi ${record.id}`,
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
                      isPrivileged ? "Chưa có phản hồi nào cần xử lý" : "Bạn chưa gửi phản hồi nào"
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

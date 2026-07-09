import { useMemo, useState, type KeyboardEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";
import type { ColumnsType } from "antd/es/table";
import { Button, Card, Empty, Input, Result, Space, Table, Tag } from "antd";
import { PlusOutlined, ReloadOutlined, SolutionOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useTheme } from "../../../context/giaodiencontext";
import { useAuth } from "../../../context/xacthuccontext";
import { getRoleKey } from "../../../utils/vaitro";
import { TemplateApi } from "../../../services/evaluation/templateApi";
import { evaluationKeys } from "../../../services/evaluation/queryKeys";
import EvaluationPageHeader from "../../../components/evaluation/EvaluationPageHeader";
import { getApiErrorMessage } from "../../../utils/apiError";
import type { MauResponse } from "../../../types/evaluation";

const formatDate = (value?: string) => (value ? dayjs(value).format("DD/MM/YYYY") : "--");

const buildColumns = (): ColumnsType<MauResponse> => [
  {
    title: "Mã mẫu",
    dataIndex: "id",
    width: 100,
    sorter: (a, b) => a.id.localeCompare(b.id),
  },
  {
    title: "Tên mẫu",
    dataIndex: "ten_mau",
    sorter: (a, b) => a.ten_mau.localeCompare(b.ten_mau),
  },
  { title: "Mô tả", dataIndex: "mo_ta", ellipsis: true, render: (v) => v || "--" },
  {
    title: "Yêu cầu nhận xét QL",
    dataIndex: "yeu_cau_nhan_xet_quan_ly",
    width: 160,
    filters: [
      { text: "Có", value: true },
      { text: "Không", value: false },
    ],
    onFilter: (value, record) => record.yeu_cau_nhan_xet_quan_ly === value,
    render: (v: boolean) => (v ? <Tag color="blue">Có</Tag> : <Tag>Không</Tag>),
  },
  {
    title: "Trạng thái",
    dataIndex: "trang_thai",
    width: 120,
    render: (v: string) => (
      <Tag color={v === "hoat_dong" ? "green" : "default"}>{v === "hoat_dong" ? "Hoạt động" : v}</Tag>
    ),
  },
  {
    title: "Ngày tạo",
    dataIndex: "created_at",
    width: 160,
    sorter: (a, b) => dayjs(a.created_at).valueOf() - dayjs(b.created_at).valueOf(),
    defaultSortOrder: "descend",
    render: formatDate,
  },
];

const columns = buildColumns();

export default function TemplateListPage() {
  const { isDark } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const roleKey = getRoleKey(user?.role);
  const isAdmin = roleKey === "admin";

  const colors = {
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
  };

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: evaluationKeys.templates,
    queryFn: async () => (await TemplateApi.list()).data.data,
    staleTime: 5 * 60 * 1000,
  });

  const filtered = useMemo(() => {
    const list = data || [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (item) => item.id.toLowerCase().includes(q) || item.ten_mau.toLowerCase().includes(q),
    );
  }, [data, search]);

  const goToDetail = (id: string) => navigate(`/dashboard/hr/evaluation/templates/${id}`);
  const goToCreate = () => navigate("/dashboard/admin/evaluation/templates/new");

  // Role-mismatch 403s come from the auth middleware layer (before the controller
  // runs) — treat as a full-page "no access" state rather than a partial table.
  const isForbidden = isError && error instanceof AxiosError && error.response?.status === 403;

  return (
    <div style={{ minHeight: "100vh", padding: 0 }}>
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <EvaluationPageHeader
          isDark={isDark}
          icon={<SolutionOutlined />}
          title="Evaluation Templates"
          subtitle="Mẫu tiêu chí dùng khi tạo kỳ đánh giá năng lực P2."
          extra={
            <Space wrap>
              <Button icon={<ReloadOutlined />} loading={isFetching} onClick={() => refetch()}>
                Tải lại
              </Button>
              {isAdmin && (
                <Button type="primary" icon={<PlusOutlined />} onClick={goToCreate}>
                  New Template
                </Button>
              )}
            </Space>
          }
        />

        {isForbidden ? (
          <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
            <Result
              status="403"
              title="Bạn không có quyền truy cập trang này"
              subTitle="Vai trò hiện tại không có quyền xem danh sách mẫu đánh giá."
            />
          </Card>
        ) : (
          <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
            <Space direction="vertical" size={14} style={{ width: "100%" }}>
              <Input.Search
                allowClear
                placeholder="Tìm theo mã hoặc tên mẫu..."
                aria-label="Tìm kiếm mẫu đánh giá theo mã hoặc tên"
                style={{ maxWidth: 360 }}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              {isError && (
                <div role="alert" style={{ color: "#dc2626" }}>
                  {getApiErrorMessage(error, "Không tải được danh sách mẫu đánh giá")}
                </div>
              )}

              <Table<MauResponse>
                rowKey="id"
                loading={isLoading}
                dataSource={filtered}
                scroll={{ x: 860 }}
                pagination={{
                  pageSize: 10,
                  showSizeChanger: true,
                  showTotal: (total) => `Tổng ${total} mẫu đánh giá`,
                }}
                onRow={(record) => ({
                  tabIndex: 0,
                  role: "button",
                  "aria-label": `Xem chi tiết mẫu ${record.ten_mau}`,
                  style: { cursor: "pointer" },
                  onClick: () => goToDetail(record.id),
                  onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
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
                        search
                          ? "Không tìm thấy mẫu đánh giá phù hợp"
                          : isAdmin
                            ? "Chưa có mẫu đánh giá nào — tạo mẫu mới để bắt đầu"
                            : "Chưa có mẫu đánh giá nào"
                      }
                    >
                      {isAdmin && !search && (
                        <Button type="primary" icon={<PlusOutlined />} onClick={goToCreate}>
                          New Template
                        </Button>
                      )}
                    </Empty>
                  ),
                }}
                columns={columns}
              />
            </Space>
          </Card>
        )}
      </Space>
    </div>
  );
}

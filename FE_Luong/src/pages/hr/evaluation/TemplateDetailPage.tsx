import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";
import type { ColumnsType } from "antd/es/table";
import { Button, Card, Col, Empty, Result, Row, Skeleton, Space, Table } from "antd";
import { CheckCircleOutlined, PercentageOutlined, SolutionOutlined, UnorderedListOutlined } from "@ant-design/icons";
import { useTheme } from "../../../context/giaodiencontext";
import { TemplateApi } from "../../../services/evaluation/templateApi";
import { evaluationKeys } from "../../../services/evaluation/queryKeys";
import EvaluationPageHeader from "../../../components/evaluation/EvaluationPageHeader";
import StatTile from "../../../components/common/StatTile";
import { getApiErrorMessage } from "../../../utils/apiError";
import type { ChiTietMau } from "../../../types/evaluation";

const columns: ColumnsType<ChiTietMau> = [
  { title: "Tiêu chí", dataIndex: "ten_tieu_chi", render: (v, r) => v || r.id_tieu_chi },
  {
    title: "Trọng số",
    dataIndex: "trong_so",
    width: 120,
    align: "right",
    render: (v: number) => `${v}%`,
  },
];

export default function TemplateDetailPage() {
  const { isDark } = useTheme();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const colors = {
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
  };

  const { data, isLoading, isError, error } = useQuery({
    queryKey: evaluationKeys.template(id || ""),
    queryFn: async () => (await TemplateApi.detail(id!)).data.data,
    enabled: Boolean(id),
  });

  if (isError) {
    const status = error instanceof AxiosError ? error.response?.status : undefined;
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
        subTitle={getApiErrorMessage(error, "Không tải được mẫu đánh giá")}
        extra={
          <Button type="primary" onClick={() => navigate("/dashboard/hr/evaluation/templates")}>
            Quay lại danh sách
          </Button>
        }
      />
    );
  }

  return (
    <div style={{ minHeight: "100vh" }}>
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <EvaluationPageHeader
          isDark={isDark}
          icon={<SolutionOutlined />}
          title={
            isLoading ? (
              <Skeleton.Input active size="small" style={{ width: 220 }} />
            ) : (
              data?.ten_mau
            )
          }
          subtitle={data?.mo_ta || undefined}
          breadcrumb={[
            { label: "Evaluation Templates", path: "/dashboard/hr/evaluation/templates" },
            { label: data?.ten_mau || id || "" },
          ]}
        />

        {isLoading ? (
          <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
            <Skeleton active paragraph={{ rows: 6 }} />
          </Card>
        ) : (
          <>
            <Row gutter={[16, 16]}>
              <Col xs={24} md={8}>
                <StatTile
                  isDark={isDark}
                  color="#2563eb"
                  icon={<PercentageOutlined />}
                  title="Tổng trọng số"
                  value={(data?.chi_tiet || []).reduce((s, c) => s + Number(c.trong_so), 0)}
                  suffix="%"
                />
              </Col>
              <Col xs={24} md={8}>
                <StatTile
                  isDark={isDark}
                  color="#0d9488"
                  icon={<UnorderedListOutlined />}
                  title="Số tiêu chí"
                  value={(data?.chi_tiet || []).length}
                />
              </Col>
              <Col xs={24} md={8}>
                <StatTile
                  isDark={isDark}
                  color="#7c3aed"
                  icon={<CheckCircleOutlined />}
                  title="Yêu cầu nhận xét QL"
                  value={data?.yeu_cau_nhan_xet_quan_ly ? "Có" : "Không"}
                />
              </Col>
            </Row>

            <Card
              style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}
            >
              <Table<ChiTietMau>
                rowKey="id"
                dataSource={data?.chi_tiet || []}
                pagination={false}
                scroll={{ x: 480 }}
                locale={{ emptyText: <Empty description="Mẫu chưa có tiêu chí" /> }}
                columns={columns}
              />
            </Card>
          </>
        )}
      </Space>
    </div>
  );
}

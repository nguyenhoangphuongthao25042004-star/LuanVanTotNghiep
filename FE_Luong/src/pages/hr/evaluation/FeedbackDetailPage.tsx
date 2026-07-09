import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { Controller, useForm } from "react-hook-form";
import { Button, Card, Descriptions, Input, Result, Segmented, Skeleton, Space, Typography, message } from "antd";
import dayjs from "dayjs";
import { useTheme } from "../../../context/giaodiencontext";
import { useAuth } from "../../../context/xacthuccontext";
import { FeedbackApi } from "../../../services/evaluation/feedbackApi";
import { evaluationKeys } from "../../../services/evaluation/queryKeys";
import EvaluationPageHeader from "../../../components/evaluation/EvaluationPageHeader";
import StatusBadge from "../../../components/evaluation/StatusBadge";
import FormModalLayout from "../../../components/common/bocucmodalbieumau";
import { getApiErrorMessage } from "../../../utils/apiError";
import { getEvaluationBasePath, getEvaluationRoleFlags } from "../../../utils/evaluationPermissions";
import type { ProcessFeedbackDto } from "../../../types/evaluation";

const { Text } = Typography;

const formatDate = (value?: string | null) => (value ? dayjs(value).format("DD/MM/YYYY HH:mm") : "--");

interface ProcessFormValues {
  decision: "ACCEPTED" | "REJECTED";
  phan_hoi_xu_ly: string;
}

export default function FeedbackDetailPage() {
  const { isDark } = useTheme();
  const { user } = useAuth();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [messageApi, contextHolder] = message.useMessage();
  const [processOpen, setProcessOpen] = useState(false);

  const { roleKey, isPrivileged } = getEvaluationRoleFlags(user);
  const basePath = getEvaluationBasePath(roleKey);

  const colors = {
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
  };

  const feedbackQuery = useQuery({
    queryKey: evaluationKeys.feedback(id || ""),
    queryFn: async () => (await FeedbackApi.detail(id!)).data.data,
    enabled: Boolean(id),
  });

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProcessFormValues>({ defaultValues: { decision: "ACCEPTED", phan_hoi_xu_ly: "" } });

  const processMutation = useMutation({
    mutationFn: (payload: ProcessFeedbackDto) => FeedbackApi.process(id!, payload),
    onSuccess: (res) => {
      messageApi.success(res.data.message || "Xử lý phản hồi thành công");
      queryClient.invalidateQueries({ queryKey: evaluationKeys.feedback(id || "") });
      queryClient.invalidateQueries({ queryKey: ["evaluation", "feedback"] });
      queryClient.invalidateQueries({ queryKey: ["evaluation", "forms"] });
      setProcessOpen(false);
      reset();
    },
    onError: (err) => messageApi.error(getApiErrorMessage(err, "Không xử lý được phản hồi")),
  });

  if (feedbackQuery.isError) {
    const status =
      feedbackQuery.error instanceof AxiosError ? feedbackQuery.error.response?.status : undefined;
    return (
      <Result
        status={status === 404 ? "404" : status === 403 ? "403" : "error"}
        title={
          status === 404
            ? "Không tìm thấy dữ liệu"
            : status === 403
              ? "Bạn không có quyền xem phản hồi này"
              : "Đã xảy ra lỗi"
        }
        subTitle={getApiErrorMessage(feedbackQuery.error, "Không tải được phản hồi")}
        extra={
          <Button type="primary" onClick={() => navigate(`${basePath}/evaluation/feedback`)}>
            Quay lại danh sách
          </Button>
        }
      />
    );
  }

  const feedback = feedbackQuery.data;
  const canProcess = isPrivileged && feedback?.trang_thai === "OPEN";

  return (
    <div style={{ minHeight: "100vh" }}>
      {contextHolder}
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <EvaluationPageHeader
          isDark={isDark}
          title={
            feedbackQuery.isLoading ? (
              "..."
            ) : (
              <Space align="center" size={10}>
                {`Phản hồi ${feedback?.id}`}
                {feedback && <StatusBadge kind="feedback" value={feedback.trang_thai} />}
              </Space>
            )
          }
          breadcrumb={[
            { label: "Feedback", path: `${basePath}/evaluation/feedback` },
            { label: feedback?.id || id || "" },
          ]}
          extra={
            canProcess && (
              <Button type="primary" onClick={() => setProcessOpen(true)}>
                Process
              </Button>
            )
          }
        />

        {feedbackQuery.isLoading || !feedback ? (
          <Card style={{ borderRadius: 20 }}>
            <Skeleton active paragraph={{ rows: 6 }} />
          </Card>
        ) : (
          <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
            <Descriptions
              column={{ xs: 1, md: 2 }}
              bordered
              size="small"
              items={[
                {
                  key: "phieu",
                  label: "Phiếu liên quan",
                  children: (
                    <a onClick={() => navigate(`${basePath}/evaluation/forms/${feedback.id_phieu}`)}>
                      {feedback.id_phieu}
                    </a>
                  ),
                },
                { key: "nv", label: "Nhân viên", children: feedback.cccd_nv },
                { key: "created", label: "Ngày gửi", children: formatDate(feedback.created_at) },
                {
                  key: "status",
                  label: "Trạng thái",
                  children: <StatusBadge kind="feedback" value={feedback.trang_thai} />,
                },
                {
                  key: "reason",
                  label: "Lý do phản hồi",
                  span: 2,
                  children: feedback.ly_do,
                },
                {
                  key: "attachment",
                  label: "Tài liệu đính kèm",
                  span: 2,
                  children: feedback.attachment ? (
                    <a href={feedback.attachment} target="_blank" rel="noreferrer">
                      {feedback.attachment}
                    </a>
                  ) : (
                    "Không có"
                  ),
                },
                ...(feedback.trang_thai !== "OPEN"
                  ? [
                      {
                        key: "resolution",
                        label: "Nội dung xử lý",
                        span: 2,
                        children: feedback.phan_hoi_xu_ly || "--",
                      },
                      {
                        key: "resolvedAt",
                        label: "Ngày xử lý",
                        children: formatDate(feedback.resolved_at),
                      },
                    ]
                  : []),
              ]}
            />
          </Card>
        )}
      </Space>

      <FormModalLayout
        open={processOpen}
        setOpen={setProcessOpen}
        isDark={isDark}
        title="Xử lý phản hồi"
        subtitle={`Xác nhận kết quả xử lý cho phản hồi ${feedback?.id ?? ""}.`}
        width={520}
        loading={processMutation.isPending}
        submitText="Xác nhận"
        onSubmit={handleSubmit((values) => processMutation.mutate(values))}
      >
        <Space direction="vertical" size={16} style={{ width: "100%" }}>
          <div>
            <Text strong id="decision-label" style={{ display: "block", marginBottom: 6 }}>
              Quyết định *
            </Text>
            <Controller
              control={control}
              name="decision"
              render={({ field }) => (
                <Segmented
                  aria-labelledby="decision-label"
                  value={field.value}
                  onChange={field.onChange}
                  options={[
                    { label: "Chấp nhận", value: "ACCEPTED" },
                    { label: "Từ chối", value: "REJECTED" },
                  ]}
                />
              )}
            />
          </div>
          <div>
            <Text strong id="resolution-label" style={{ display: "block", marginBottom: 6 }}>
              Nội dung phản hồi xử lý *
            </Text>
            <Controller
              control={control}
              name="phan_hoi_xu_ly"
              rules={{ required: "Nội dung phản hồi xử lý không được để trống" }}
              render={({ field }) => (
                <Input.TextArea
                  {...field}
                  aria-labelledby="resolution-label"
                  rows={4}
                  placeholder="Giải thích quyết định xử lý"
                  status={errors.phan_hoi_xu_ly ? "error" : undefined}
                />
              )}
            />
            {errors.phan_hoi_xu_ly && (
              <Text type="danger" role="alert" style={{ fontSize: 12.5 }}>
                {errors.phan_hoi_xu_ly.message}
              </Text>
            )}
          </div>
        </Space>
      </FormModalLayout>
    </div>
  );
}

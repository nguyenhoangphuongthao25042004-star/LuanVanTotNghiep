import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import type { ColumnsType } from "antd/es/table";
import {
  Avatar,
  Button,
  Card,
  Col,
  Empty,
  Input,
  Result,
  Row,
  Skeleton,
  Space,
  Table,
  Typography,
  message,
} from "antd";
import { UserOutlined } from "@ant-design/icons";
import { useTheme } from "../../../context/giaodiencontext";
import { useAuth } from "../../../context/xacthuccontext";
import { FormApi } from "../../../services/evaluation/formApi";
import { FeedbackApi } from "../../../services/evaluation/feedbackApi";
import { evaluationKeys } from "../../../services/evaluation/queryKeys";
import EvaluationPageHeader from "../../../components/evaluation/EvaluationPageHeader";
import StatusBadge from "../../../components/evaluation/StatusBadge";
import RatingBadge from "../../../components/evaluation/RatingBadge";
import ScoreSummaryCard from "../../../components/evaluation/ScoreSummaryCard";
import StatusTimeline from "../../../components/evaluation/StatusTimeline";
import ConfirmationDialog from "../../../components/evaluation/ConfirmationDialog";
import FormModalLayout from "../../../components/common/bocucmodalbieumau";
import EvaluationScoreForm from "../../../components/evaluation/EvaluationScoreForm";
import { getApiErrorMessage } from "../../../utils/apiError";
import { getEvaluationBasePath, getEvaluationRoleFlags } from "../../../utils/evaluationPermissions";
import type { ChiTietTieuChi, EvaluateScoreInput } from "../../../types/evaluation";

const { Text } = Typography;

const readOnlyColumns: ColumnsType<ChiTietTieuChi> = [
  { title: "Tiêu chí", dataIndex: "ten_tieu_chi_snapshot" },
  { title: "Trọng số", dataIndex: "trong_so_snapshot", width: 90, render: (v) => `${v}%` },
  { title: "Điểm tối đa", dataIndex: "diem_toi_da_snapshot", width: 100 },
  {
    title: "Tự đánh giá",
    dataIndex: "diem_tu_danh_gia",
    width: 200,
    render: (v, record) => (
      <div>
        <div>{v ?? "--"}</div>
        {record.nhan_xet_tu_danh_gia && (
          <Text type="secondary" style={{ fontSize: 12.5 }}>
            {record.nhan_xet_tu_danh_gia}
          </Text>
        )}
      </div>
    ),
  },
  {
    title: "Quản lý đánh giá",
    dataIndex: "diem_quan_ly",
    width: 200,
    render: (v, record) => (
      <div>
        <div>{v ?? "--"}</div>
        {record.nhan_xet_quan_ly && (
          <Text type="secondary" style={{ fontSize: 12.5 }}>
            {record.nhan_xet_quan_ly}
          </Text>
        )}
      </div>
    ),
  },
];

type ConfirmKind = "submit-self" | "submit-manager" | "calculate" | "publish" | "reopen" | null;

export default function FormDetailPage() {
  const { isDark } = useTheme();
  const { user } = useAuth();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [messageApi, contextHolder] = message.useMessage();

  const [confirmKind, setConfirmKind] = useState<ConfirmKind>(null);
  const [pendingScores, setPendingScores] = useState<EvaluateScoreInput[]>([]);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackReason, setFeedbackReason] = useState("");

  const colors = {
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
    sub: isDark ? "#94a3b8" : "#64748b",
  };

  const formQuery = useQuery({
    queryKey: evaluationKeys.form(id || ""),
    queryFn: async () => (await FormApi.detail(id!)).data.data,
    enabled: Boolean(id),
  });

  const form = formQuery.data;
  const { roleKey, isPrivileged, isOwner, isAssignedManager } = getEvaluationRoleFlags(user, form);
  const basePath = getEvaluationBasePath(roleKey);

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: evaluationKeys.form(id || "") });
    queryClient.invalidateQueries({ queryKey: ["evaluation", "forms"] });
  };

  const selfDraftMutation = useMutation({
    mutationFn: (scores: EvaluateScoreInput[]) => FormApi.selfEvaluate(id!, { scores, submit: false }),
    onSuccess: (res) => {
      messageApi.success(res.data.message || "Cập nhật tự đánh giá thành công");
      invalidate();
    },
    onError: (err) => messageApi.error(getApiErrorMessage(err, "Không lưu được nháp")),
  });

  const selfSubmitMutation = useMutation({
    mutationFn: (scores: EvaluateScoreInput[]) => FormApi.selfEvaluate(id!, { scores, submit: true }),
    onSuccess: (res) => {
      messageApi.success(res.data.message || "Cập nhật tự đánh giá thành công");
      invalidate();
    },
    onError: (err) => messageApi.error(getApiErrorMessage(err, "Không nộp được đánh giá")),
    onSettled: () => setConfirmKind(null),
  });

  const managerDraftMutation = useMutation({
    mutationFn: (scores: EvaluateScoreInput[]) => FormApi.managerEvaluate(id!, { scores, submit: false }),
    onSuccess: (res) => {
      messageApi.success(res.data.message || "Cập nhật đánh giá của quản lý thành công");
      invalidate();
    },
    onError: (err) => messageApi.error(getApiErrorMessage(err, "Không lưu được nháp")),
  });

  const managerSubmitMutation = useMutation({
    mutationFn: (scores: EvaluateScoreInput[]) => FormApi.managerEvaluate(id!, { scores, submit: true }),
    onSuccess: (res) => {
      messageApi.success(res.data.message || "Cập nhật đánh giá của quản lý thành công");
      invalidate();
    },
    onError: (err) => messageApi.error(getApiErrorMessage(err, "Không nộp được đánh giá")),
    onSettled: () => setConfirmKind(null),
  });

  const calculateMutation = useMutation({
    mutationFn: () => FormApi.calculate(id!),
    onSuccess: (res) => {
      messageApi.success(res.data.message || "Tính điểm thành công");
      invalidate();
    },
    onError: (err) => messageApi.error(getApiErrorMessage(err, "Không tính được điểm")),
    onSettled: () => setConfirmKind(null),
  });

  const publishMutation = useMutation({
    mutationFn: () => FormApi.publish(id!),
    onSuccess: (res) => {
      messageApi.success(res.data.message || "Công bố kết quả thành công");
      invalidate();
    },
    onError: (err) => messageApi.error(getApiErrorMessage(err, "Không công bố được kết quả")),
    onSettled: () => setConfirmKind(null),
  });

  const reopenMutation = useMutation({
    mutationFn: () => FormApi.reopen(id!),
    onSuccess: (res) => {
      messageApi.success(res.data.message || "Mở lại phiếu đánh giá thành công");
      invalidate();
    },
    onError: (err) => messageApi.error(getApiErrorMessage(err, "Không mở lại được phiếu")),
    onSettled: () => setConfirmKind(null),
  });

  const feedbackMutation = useMutation({
    mutationFn: () => FeedbackApi.create({ id_phieu: id!, ly_do: feedbackReason.trim() }),
    onSuccess: (res) => {
      messageApi.success(res.data.message || "Đã gửi phản hồi kết quả đánh giá");
      setFeedbackOpen(false);
      setFeedbackReason("");
    },
    onError: (err) => messageApi.error(getApiErrorMessage(err, "Không gửi được phản hồi")),
  });

  if (formQuery.isError) {
    const status = formQuery.error instanceof AxiosError ? formQuery.error.response?.status : undefined;
    return (
      <Result
        status={status === 404 ? "404" : status === 403 ? "403" : "error"}
        title={
          status === 404
            ? "Không tìm thấy dữ liệu"
            : status === 403
              ? "Bạn không có quyền xem phiếu này"
              : "Đã xảy ra lỗi"
        }
        subTitle={getApiErrorMessage(formQuery.error, "Không tải được phiếu đánh giá")}
        extra={
          <Button type="primary" onClick={() => navigate(`${basePath}/evaluation/forms`)}>
            Quay lại danh sách
          </Button>
        }
      />
    );
  }

  if (formQuery.isLoading || !form) {
    return (
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <Card style={{ borderRadius: 20 }}>
          <Skeleton active paragraph={{ rows: 2 }} />
        </Card>
        <Card style={{ borderRadius: 20 }}>
          <Skeleton active paragraph={{ rows: 6 }} />
        </Card>
      </Space>
    );
  }

  const status = form.trang_thai;
  const editableSelf = isOwner && ["WAITING_EMPLOYEE", "REOPENED"].includes(status);
  const editableManager = isAssignedManager && ["WAITING_MANAGER", "REOPENED"].includes(status);
  const canCalculate = isPrivileged && status === "WAITING_CALCULATION";
  const canPublish = canCalculate && form.diem_cuoi_cung !== null && form.diem_cuoi_cung !== undefined;
  const canReopen = isPrivileged && status === "PUBLISHED";
  const canSendFeedback = isOwner && status === "PUBLISHED";
  const calculated = form.diem_cuoi_cung !== null && form.diem_cuoi_cung !== undefined;

  return (
    <div style={{ minHeight: "100vh" }}>
      {contextHolder}
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <EvaluationPageHeader
          isDark={isDark}
          icon={<Avatar icon={<UserOutlined />} />}
          title={
            <Space align="center" size={10}>
              {form.ten_nhan_vien}
              <StatusBadge kind="form" value={status} />
              {calculated && <RatingBadge value={form.xep_loai} />}
            </Space>
          }
          subtitle={`${form.nhan_vien_phong_ban || "--"} · ${form.nhan_vien_chuc_vu || "--"} · Quản lý: ${form.ten_manager || "--"}`}
          breadcrumb={[
            { label: "Phiếu đánh giá", path: `${basePath}/evaluation/forms` },
            { label: form.ten_nhan_vien },
          ]}
          extra={
            <Space wrap>
              {canCalculate && (
                <Button type="primary" onClick={() => setConfirmKind("calculate")}>
                  Tính điểm
                </Button>
              )}
              {canPublish && (
                <Button type="primary" onClick={() => setConfirmKind("publish")}>
                  Công bố
                </Button>
              )}
              {canReopen && <Button onClick={() => setConfirmKind("reopen")}>Mở lại</Button>}
              {canSendFeedback && <Button onClick={() => setFeedbackOpen(true)}>Gửi phản hồi</Button>}
            </Space>
          }
        />

        <ScoreSummaryCard
          diemCuoiCung={form.diem_cuoi_cung}
          xepLoai={form.xep_loai}
          luongP2ToiDa={form.luong_p2_toi_da_snapshot ?? null}
          luongP2ThucNhan={form.luong_p2_thuc_nhan}
          cardStyle={{ borderRadius: 18, background: colors.card }}
        />

        <Row gutter={[16, 16]}>
          <Col xs={24} lg={17}>
            <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
              {editableSelf ? (
                <EvaluationScoreForm
                  chiTiet={form.chi_tiet}
                  side="self"
                  savingDraft={selfDraftMutation.isPending}
                  submitting={selfSubmitMutation.isPending}
                  onSaveDraft={(scores) => selfDraftMutation.mutate(scores)}
                  onSubmit={(scores) => {
                    setPendingScores(scores);
                    setConfirmKind("submit-self");
                  }}
                />
              ) : editableManager ? (
                <EvaluationScoreForm
                  chiTiet={form.chi_tiet}
                  side="manager"
                  savingDraft={managerDraftMutation.isPending}
                  submitting={managerSubmitMutation.isPending}
                  onSaveDraft={(scores) => managerDraftMutation.mutate(scores)}
                  onSubmit={(scores) => {
                    setPendingScores(scores);
                    setConfirmKind("submit-manager");
                  }}
                />
              ) : (
                <Table<ChiTietTieuChi>
                  rowKey="id_tieu_chi"
                  dataSource={form.chi_tiet}
                  pagination={false}
                  scroll={{ x: 760 }}
                  locale={{ emptyText: <Empty description="Phiếu chưa có tiêu chí" /> }}
                  columns={readOnlyColumns}
                />
              )}
            </Card>
          </Col>
          <Col xs={24} lg={7}>
            <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
              <Text strong style={{ display: "block", marginBottom: 12 }}>
                Dòng thời gian
              </Text>
              <StatusTimeline form={form} />
            </Card>
          </Col>
        </Row>
      </Space>

      <ConfirmationDialog
        open={confirmKind === "submit-self" || confirmKind === "submit-manager"}
        setOpen={(v) => setConfirmKind(v ? confirmKind : null)}
        isDark={isDark}
        title="Nộp đánh giá"
        message="Sau khi nộp, bạn không thể sửa điểm trừ khi phiếu được mở lại. Tiếp tục?"
        confirmText="Nộp đánh giá"
        loading={selfSubmitMutation.isPending || managerSubmitMutation.isPending}
        onConfirm={() =>
          confirmKind === "submit-self"
            ? selfSubmitMutation.mutate(pendingScores)
            : managerSubmitMutation.mutate(pendingScores)
        }
      />
      <ConfirmationDialog
        open={confirmKind === "calculate"}
        setOpen={(v) => setConfirmKind(v ? "calculate" : null)}
        isDark={isDark}
        title="Tính điểm"
        message="Hệ thống sẽ tính điểm cuối cùng, xếp loại và lương P2 từ điểm quản lý đã chấm. Tiếp tục?"
        confirmText="Tính điểm"
        loading={calculateMutation.isPending}
        onConfirm={() => calculateMutation.mutate()}
      />
      <ConfirmationDialog
        open={confirmKind === "publish"}
        setOpen={(v) => setConfirmKind(v ? "publish" : null)}
        isDark={isDark}
        title="Công bố kết quả"
        message="Kết quả sẽ hiển thị cho nhân viên. Tiếp tục?"
        confirmText="Công bố"
        loading={publishMutation.isPending}
        onConfirm={() => publishMutation.mutate()}
      />
      <ConfirmationDialog
        open={confirmKind === "reopen"}
        setOpen={(v) => setConfirmKind(v ? "reopen" : null)}
        isDark={isDark}
        title="Mở lại phiếu đánh giá"
        message="Phiếu sẽ được mở lại để chấm điểm lại, số lần mở lại sẽ tăng thêm 1. Tiếp tục?"
        confirmText="Mở lại"
        loading={reopenMutation.isPending}
        onConfirm={() => reopenMutation.mutate()}
      />

      <FormModalLayout
        open={feedbackOpen}
        setOpen={(v) => {
          setFeedbackOpen(v);
          if (!v) setFeedbackReason("");
        }}
        isDark={isDark}
        title="Gửi phản hồi kết quả đánh giá"
        subtitle="Nêu rõ lý do bạn không đồng ý với kết quả đã công bố. HR sẽ xem xét và phản hồi."
        width={520}
        loading={feedbackMutation.isPending}
        submitText="Gửi phản hồi"
        onSubmit={() => {
          if (!feedbackReason.trim()) {
            messageApi.error("Nhập lý do phản hồi");
            return;
          }
          feedbackMutation.mutate();
        }}
      >
        <Input.TextArea
          rows={5}
          value={feedbackReason}
          onChange={(e) => setFeedbackReason(e.target.value)}
          placeholder="VD: Tôi cho rằng điểm tiêu chí X chưa phản ánh đúng kết quả công việc vì..."
          maxLength={1000}
        />
      </FormModalLayout>
    </div>
  );
}

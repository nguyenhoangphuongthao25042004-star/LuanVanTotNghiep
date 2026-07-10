import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { Button, Card, Input, Space, Table, Typography, message } from "antd";
import type { ColumnsType } from "antd/es/table";
import { DeleteOutlined, EditOutlined, PlusOutlined, ProfileOutlined } from "@ant-design/icons";
import { useTheme } from "../../../context/giaodiencontext";
import { TieuChiApi } from "../../../services/evaluation/tieuChiApi";
import { evaluationKeys } from "../../../services/evaluation/queryKeys";
import PageHeader from "../../../components/common/PageHeader";
import EmptyState from "../../../components/common/EmptyState";
import FormModalLayout from "../../../components/common/bocucmodalbieumau";
import ConfirmationDialog from "../../../components/common/ConfirmationDialog";
import { getApiErrorMessage } from "../../../utils/apiError";
import type { CreateTieuChiDto, TieuChiResponse, UpdateTieuChiDto } from "../../../types/evaluation";

const { Text } = Typography;

export default function CriteriaListPage() {
  const { isDark } = useTheme();
  const queryClient = useQueryClient();
  const [messageApi, contextHolder] = message.useMessage();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<TieuChiResponse | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TieuChiResponse | null>(null);

  const colors = {
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
  };

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateTieuChiDto>({ defaultValues: { id: "", ten_tieu_chi: "", mo_ta: "" } });

  const criteriaQuery = useQuery({
    queryKey: evaluationKeys.criteriaCatalog,
    queryFn: async () => (await TieuChiApi.list()).data.data,
    staleTime: 30 * 1000,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: evaluationKeys.criteriaCatalog });
  };

  const createMutation = useMutation({
    mutationFn: (payload: CreateTieuChiDto) => TieuChiApi.create(payload),
    onSuccess: (res) => {
      messageApi.success(res.data.message || "Tạo tiêu chí thành công");
      invalidate();
      closeModal();
    },
    onError: (err) => messageApi.error(getApiErrorMessage(err, "Không tạo được tiêu chí")),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateTieuChiDto }) => TieuChiApi.update(id, payload),
    onSuccess: (res) => {
      messageApi.success(res.data.message || "Cập nhật tiêu chí thành công");
      invalidate();
      closeModal();
    },
    onError: (err) => messageApi.error(getApiErrorMessage(err, "Không cập nhật được tiêu chí")),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => TieuChiApi.remove(id),
    onSuccess: (res) => {
      messageApi.success(res.data.message || "Xóa tiêu chí thành công");
      invalidate();
      setDeleteTarget(null);
    },
    onError: (err) => {
      messageApi.error(getApiErrorMessage(err, "Không xóa được tiêu chí — có thể đang được dùng trong Khung năng lực hoặc Mẫu đánh giá"));
      setDeleteTarget(null);
    },
  });

  const openCreate = () => {
    setEditing(null);
    reset({ id: "", ten_tieu_chi: "", mo_ta: "" });
    setModalOpen(true);
  };

  const openEdit = (record: TieuChiResponse) => {
    setEditing(record);
    reset({ id: record.id, ten_tieu_chi: record.ten_tieu_chi, mo_ta: record.mo_ta || "" });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditing(null);
  };

  const onSubmit = (values: CreateTieuChiDto) => {
    if (editing) {
      updateMutation.mutate({ id: editing.id, payload: { ten_tieu_chi: values.ten_tieu_chi, mo_ta: values.mo_ta } });
    } else {
      createMutation.mutate(values);
    }
  };

  const columns: ColumnsType<TieuChiResponse> = [
    { title: "Mã tiêu chí", dataIndex: "id", width: 160 },
    { title: "Tên tiêu chí", dataIndex: "ten_tieu_chi" },
    { title: "Mô tả", dataIndex: "mo_ta", render: (v) => v || "--" },
    {
      title: "",
      width: 110,
      render: (_, record) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(record)} />
          <Button size="small" danger icon={<DeleteOutlined />} onClick={() => setDeleteTarget(record)} />
        </Space>
      ),
    },
  ];

  return (
    <div style={{ minHeight: "100vh" }}>
      {contextHolder}
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <PageHeader
          isDark={isDark}
          icon={<ProfileOutlined />}
          title="Danh mục tiêu chí (P2)"
          subtitle="Quản lý tập tiêu chí dùng để xây Mẫu đánh giá và Khung năng lực."
          extra={
            <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
              Tạo tiêu chí
            </Button>
          }
        />

        <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Table<TieuChiResponse>
            rowKey="id"
            loading={criteriaQuery.isLoading}
            dataSource={criteriaQuery.data || []}
            pagination={{ pageSize: 10 }}
            locale={{
              emptyText: (
                <EmptyState
                  message="Chưa có tiêu chí nào"
                  description="Tạo tiêu chí trước khi xây Mẫu đánh giá hoặc Khung năng lực."
                  actionText="Tạo tiêu chí"
                  onAction={openCreate}
                />
              ),
            }}
            columns={columns}
          />
        </Card>
      </Space>

      <FormModalLayout
        open={modalOpen}
        setOpen={(v) => !v && closeModal()}
        isDark={isDark}
        title={editing ? "Sửa tiêu chí" : "Tạo tiêu chí"}
        width={520}
        loading={createMutation.isPending || updateMutation.isPending}
        submitText={editing ? "Lưu thay đổi" : "Tạo tiêu chí"}
        onSubmit={handleSubmit(onSubmit)}
      >
        <Space direction="vertical" size={12} style={{ width: "100%" }}>
          <div>
            <Text strong id="tc-id-label">
              Mã tiêu chí *
            </Text>
            <Controller
              control={control}
              name="id"
              rules={{ required: "Nhập mã tiêu chí" }}
              render={({ field }) => (
                <Input
                  {...field}
                  aria-labelledby="tc-id-label"
                  disabled={Boolean(editing)}
                  placeholder="VD: TC_GIAO_TIEP"
                  style={{ marginTop: 6 }}
                  status={errors.id ? "error" : undefined}
                />
              )}
            />
            {errors.id && (
              <Text type="danger" style={{ display: "block", fontSize: 12.5 }}>
                {errors.id.message}
              </Text>
            )}
          </div>
          <div>
            <Text strong id="tc-name-label">
              Tên tiêu chí *
            </Text>
            <Controller
              control={control}
              name="ten_tieu_chi"
              rules={{ required: "Nhập tên tiêu chí" }}
              render={({ field }) => (
                <Input
                  {...field}
                  aria-labelledby="tc-name-label"
                  placeholder="VD: Kỹ năng giao tiếp"
                  style={{ marginTop: 6 }}
                  status={errors.ten_tieu_chi ? "error" : undefined}
                />
              )}
            />
            {errors.ten_tieu_chi && (
              <Text type="danger" style={{ display: "block", fontSize: 12.5 }}>
                {errors.ten_tieu_chi.message}
              </Text>
            )}
          </div>
          <div>
            <Text strong id="tc-desc-label">
              Mô tả
            </Text>
            <Controller
              control={control}
              name="mo_ta"
              render={({ field }) => (
                <Input.TextArea {...field} aria-labelledby="tc-desc-label" rows={3} style={{ marginTop: 6 }} />
              )}
            />
          </div>
        </Space>
      </FormModalLayout>

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        setOpen={(v) => !v && setDeleteTarget(null)}
        isDark={isDark}
        title="Xóa tiêu chí"
        message={`Bạn có chắc muốn xóa tiêu chí "${deleteTarget?.ten_tieu_chi || ""}"? Không thể xóa nếu tiêu chí đang được dùng trong Khung năng lực hoặc Mẫu đánh giá.`}
        confirmText="Xóa"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
      />
    </div>
  );
}

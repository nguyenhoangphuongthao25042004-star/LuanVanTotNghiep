import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { Alert, Button, Card, Col, Row, Select, Space, Table, Tag, Typography, message } from "antd";
import type { ColumnsType } from "antd/es/table";
import { ApartmentOutlined, EditOutlined, PlusOutlined, StopOutlined, PlayCircleOutlined } from "@ant-design/icons";
import { useTheme } from "../../../context/giaodiencontext";
import { GetDataPBan } from "../../../services/apiPBan.service";
import { GetData_CVu } from "../../../services/api.CVu";
import { KhungApi } from "../../../services/evaluation/khungApi";
import { TieuChiApi } from "../../../services/evaluation/tieuChiApi";
import { evaluationKeys } from "../../../services/evaluation/queryKeys";
import PageHeader from "../../../components/common/PageHeader";
import EmptyState from "../../../components/common/EmptyState";
import FormModalLayout from "../../../components/common/bocucmodalbieumau";
import CriteriaWeightEditor from "../../../components/evaluation/CriteriaWeightEditor";
import { getApiErrorMessage } from "../../../utils/apiError";
import type { CreateKhungDto, KhungResponse } from "../../../types/evaluation";

const { Text } = Typography;

interface DeptOption {
  id_pb: string;
  ten_pb: string;
}
interface PosOption {
  id_chuc_vu: string;
  ten_chuc_vu: string;
}

export default function FrameworkListPage() {
  const { isDark } = useTheme();
  const queryClient = useQueryClient();
  const [messageApi, contextHolder] = message.useMessage();
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<KhungResponse | null>(null);

  const colors = {
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
  };

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateKhungDto>({
    defaultValues: { id_pb: "", id_chuc_vu: "", tieu_chi: [{ id_tieu_chi: "", trong_so: 0 }] },
  });

  const {
    control: editControl,
    handleSubmit: handleEditSubmit,
    reset: resetEdit,
    formState: { errors: editErrors },
  } = useForm<Pick<CreateKhungDto, "tieu_chi">>({
    defaultValues: { tieu_chi: [{ id_tieu_chi: "", trong_so: 0 }] },
  });

  const frameworksQuery = useQuery({
    queryKey: evaluationKeys.frameworks(),
    queryFn: async () => (await KhungApi.list()).data.data,
    staleTime: 30 * 1000,
  });

  const departmentsQuery = useQuery({
    queryKey: ["evaluation", "departments"],
    queryFn: async () => ((await GetDataPBan()).data?.data || []) as DeptOption[],
    staleTime: 5 * 60 * 1000,
  });

  const positionsQuery = useQuery({
    queryKey: ["evaluation", "positions"],
    queryFn: async () => ((await GetData_CVu()).data?.data || []) as PosOption[],
    staleTime: 5 * 60 * 1000,
  });

  const criteriaQuery = useQuery({
    queryKey: evaluationKeys.criteriaCatalog,
    queryFn: async () => (await TieuChiApi.list()).data.data,
    staleTime: 5 * 60 * 1000,
  });
  const hasCriteriaOptions = (criteriaQuery.data || []).length > 0;

  const createMutation = useMutation({
    mutationFn: (payload: CreateKhungDto) => KhungApi.create(payload),
    onSuccess: (res) => {
      messageApi.success(res.data.message || "Tạo khung năng lực thành công");
      queryClient.invalidateQueries({ queryKey: ["evaluation", "frameworks"] });
      setModalOpen(false);
      reset();
    },
    onError: (err) => messageApi.error(getApiErrorMessage(err, "Không tạo được khung năng lực")),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<CreateKhungDto> & { trang_thai?: string } }) =>
      KhungApi.update(id, payload),
    onSuccess: (res) => {
      messageApi.success(res.data.message || "Cập nhật khung năng lực thành công");
      queryClient.invalidateQueries({ queryKey: ["evaluation", "frameworks"] });
      setEditTarget(null);
    },
    onError: (err) => messageApi.error(getApiErrorMessage(err, "Không cập nhật được khung năng lực")),
  });

  const validateWeights = (tieu_chi: CreateKhungDto["tieu_chi"]) => {
    const totalWeight = tieu_chi.reduce((sum, item) => sum + Number(item.trong_so || 0), 0);
    if (Math.abs(totalWeight - 100) > 0.001) {
      messageApi.error("Tổng trọng số tiêu chí phải bằng 100");
      return false;
    }
    const ids = tieu_chi.map((item) => item.id_tieu_chi);
    if (new Set(ids).size !== ids.length) {
      messageApi.error("Một tiêu chí chỉ được cấu hình một lần trong khung");
      return false;
    }
    return true;
  };

  const onSubmit = (values: CreateKhungDto) => {
    if (!validateWeights(values.tieu_chi)) return;
    createMutation.mutate(values);
  };

  const openEdit = (record: KhungResponse) => {
    resetEdit({
      tieu_chi: (record.chi_tiet || []).map((item) => ({ id_tieu_chi: item.id_tieu_chi, trong_so: Number(item.trong_so) })),
    });
    setEditTarget(record);
  };

  const onEditSubmit = (values: Pick<CreateKhungDto, "tieu_chi">) => {
    if (!editTarget) return;
    if (!validateWeights(values.tieu_chi)) return;
    updateMutation.mutate({ id: editTarget.id, payload: { tieu_chi: values.tieu_chi } });
  };

  const toggleStatus = (record: KhungResponse) => {
    const next = record.trang_thai === "HOAT_DONG" ? "NGUNG_HOAT_DONG" : "HOAT_DONG";
    updateMutation.mutate({ id: record.id, payload: { trang_thai: next } });
  };

  const deptMap = useMemo(
    () => new Map((departmentsQuery.data || []).map((item) => [item.id_pb, item.ten_pb])),
    [departmentsQuery.data],
  );
  const posMap = useMemo(
    () => new Map((positionsQuery.data || []).map((item) => [item.id_chuc_vu, item.ten_chuc_vu])),
    [positionsQuery.data],
  );

  const columns: ColumnsType<KhungResponse> = [
    { title: "Phòng ban", dataIndex: "id_pb", render: (v, r) => r.ten_pb || deptMap.get(v) || v },
    { title: "Chức vụ", dataIndex: "id_chuc_vu", render: (v, r) => r.ten_chuc_vu || posMap.get(v) || v },
    { title: "Số tiêu chí", render: (_, r) => r.chi_tiet?.length || 0 },
    {
      title: "Trọng số",
      render: (_, r) => `${(r.chi_tiet || []).reduce((s, i) => s + Number(i.trong_so || 0), 0)}%`,
    },
    {
      title: "Trạng thái",
      dataIndex: "trang_thai",
      render: (v: string) => <Tag color={v === "HOAT_DONG" ? "green" : "default"}>{v === "HOAT_DONG" ? "Hoạt động" : "Ngừng dùng"}</Tag>,
    },
    {
      title: "",
      width: 130,
      render: (_, record) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(record)} />
          <Button
            size="small"
            icon={record.trang_thai === "HOAT_DONG" ? <StopOutlined /> : <PlayCircleOutlined />}
            onClick={() => toggleStatus(record)}
            loading={updateMutation.isPending}
          >
            {record.trang_thai === "HOAT_DONG" ? "Ngừng dùng" : "Kích hoạt"}
          </Button>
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
          icon={<ApartmentOutlined />}
          title="Khung năng lực"
          subtitle="Mapping Phòng ban + Chức vụ → bộ tiêu chí đánh giá năng lực P2. HR chỉ được tạo kỳ đánh giá cho các cặp phòng ban/chức vụ đã có khung ở đây."
          extra={
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
              Tạo khung năng lực
            </Button>
          }
        />

        <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Table<KhungResponse>
            rowKey="id"
            loading={frameworksQuery.isLoading}
            dataSource={frameworksQuery.data || []}
            pagination={{ pageSize: 10 }}
            locale={{
              emptyText: (
                <EmptyState
                  message="Chưa có khung năng lực nào"
                  description="Tạo khung năng lực cho từng cặp phòng ban + chức vụ trước khi HR có thể mở kỳ đánh giá."
                  actionText="Tạo khung năng lực"
                  onAction={() => setModalOpen(true)}
                />
              ),
            }}
            columns={columns}
          />
        </Card>
      </Space>

      <FormModalLayout
        open={modalOpen}
        setOpen={setModalOpen}
        isDark={isDark}
        title="Tạo khung năng lực"
        subtitle="Chọn phòng ban, chức vụ và bộ tiêu chí + trọng số áp dụng."
        width={820}
        loading={createMutation.isPending}
        submitText="Lưu khung năng lực"
        onSubmit={handleSubmit(onSubmit)}
      >
        {!hasCriteriaOptions && (
          <Alert
            type="warning"
            showIcon
            style={{ marginBottom: 16 }}
            message="Chưa có tiêu chí nào để chọn"
            description="Vào Cấu hình đánh giá (P2) → Danh mục tiêu chí để tạo tiêu chí trước."
          />
        )}
        <Row gutter={14}>
          <Col xs={24} md={12}>
            <Text strong id="fw-pb-label">
              Phòng ban *
            </Text>
            <Controller
              control={control}
              name="id_pb"
              rules={{ required: "Chọn phòng ban" }}
              render={({ field }) => (
                <Select
                  {...field}
                  aria-labelledby="fw-pb-label"
                  placeholder="Chọn phòng ban"
                  style={{ width: "100%", marginTop: 6, marginBottom: 4 }}
                  loading={departmentsQuery.isLoading}
                  showSearch
                  optionFilterProp="label"
                  status={errors.id_pb ? "error" : undefined}
                  options={(departmentsQuery.data || []).map((d) => ({ value: d.id_pb, label: `${d.id_pb} - ${d.ten_pb}` }))}
                />
              )}
            />
            {errors.id_pb && (
              <Text type="danger" style={{ display: "block", fontSize: 12.5, marginBottom: 12 }}>
                {errors.id_pb.message}
              </Text>
            )}
          </Col>
          <Col xs={24} md={12}>
            <Text strong id="fw-cv-label">
              Chức vụ *
            </Text>
            <Controller
              control={control}
              name="id_chuc_vu"
              rules={{ required: "Chọn chức vụ" }}
              render={({ field }) => (
                <Select
                  {...field}
                  aria-labelledby="fw-cv-label"
                  placeholder="Chọn chức vụ"
                  style={{ width: "100%", marginTop: 6, marginBottom: 4 }}
                  loading={positionsQuery.isLoading}
                  showSearch
                  optionFilterProp="label"
                  status={errors.id_chuc_vu ? "error" : undefined}
                  options={(positionsQuery.data || []).map((p) => ({ value: p.id_chuc_vu, label: `${p.id_chuc_vu} - ${p.ten_chuc_vu}` }))}
                />
              )}
            />
            {errors.id_chuc_vu && (
              <Text type="danger" style={{ display: "block", fontSize: 12.5, marginBottom: 12 }}>
                {errors.id_chuc_vu.message}
              </Text>
            )}
          </Col>
          <Col span={24} style={{ marginTop: 8 }}>
            <CriteriaWeightEditor control={control} errors={errors} options={criteriaQuery.data || []} />
          </Col>
        </Row>
      </FormModalLayout>

      <FormModalLayout
        open={Boolean(editTarget)}
        setOpen={(v) => !v && setEditTarget(null)}
        isDark={isDark}
        title="Sửa khung năng lực"
        subtitle={
          editTarget
            ? `${editTarget.ten_pb || deptMap.get(editTarget.id_pb) || editTarget.id_pb} · ${editTarget.ten_chuc_vu || posMap.get(editTarget.id_chuc_vu) || editTarget.id_chuc_vu}`
            : undefined
        }
        width={820}
        loading={updateMutation.isPending}
        submitText="Lưu thay đổi"
        onSubmit={handleEditSubmit(onEditSubmit)}
      >
        <CriteriaWeightEditor control={editControl} errors={editErrors} options={criteriaQuery.data || []} />
      </FormModalLayout>
    </div>
  );
}

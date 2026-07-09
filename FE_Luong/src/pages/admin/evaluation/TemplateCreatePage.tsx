import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { Alert, Button, Card, Col, Input, Row, Space, Switch, Typography, message } from "antd";
import { SolutionOutlined } from "@ant-design/icons";
import { useTheme } from "../../../context/giaodiencontext";
import { TemplateApi } from "../../../services/evaluation/templateApi";
import { evaluationKeys } from "../../../services/evaluation/queryKeys";
import { getKnownCriteriaOptions } from "../../../services/evaluation/criteriaCatalog";
import EvaluationPageHeader from "../../../components/evaluation/EvaluationPageHeader";
import CriteriaWeightEditor from "../../../components/evaluation/CriteriaWeightEditor";
import { getApiErrorMessage } from "../../../utils/apiError";
import type { CreateEvaluationTemplateDto } from "../../../types/evaluation";

const { Text } = Typography;

const ID_PATTERN = /^[A-Z0-9_]+$/;
const fieldWrapStyle = { width: "100%", marginBottom: 20 } as const;

export default function TemplateCreatePage() {
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [messageApi, contextHolder] = message.useMessage();

  const colors = {
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
  };

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateEvaluationTemplateDto>({
    defaultValues: {
      id: "",
      ten_mau: "",
      mo_ta: "",
      yeu_cau_nhan_xet_quan_ly: false,
      tieu_chi: [{ id_tieu_chi: "", trong_so: 0 }],
    },
  });

  const { data: criteriaOptions } = useQuery({
    queryKey: evaluationKeys.criteria,
    queryFn: getKnownCriteriaOptions,
    staleTime: 5 * 60 * 1000,
  });
  const hasCriteriaOptions = (criteriaOptions || []).length > 0;

  const createMutation = useMutation({
    mutationFn: (payload: CreateEvaluationTemplateDto) => TemplateApi.create(payload),
    onSuccess: (res) => {
      messageApi.success(res.data.message || "Tạo mẫu đánh giá thành công");
      queryClient.invalidateQueries({ queryKey: evaluationKeys.templates });
      navigate(`/dashboard/hr/evaluation/templates/${res.data.data.id}`);
    },
    onError: (error) => {
      messageApi.error(getApiErrorMessage(error, "Không tạo được mẫu đánh giá"));
    },
  });

  const onSubmit = (values: CreateEvaluationTemplateDto) => {
    const totalWeight = values.tieu_chi.reduce((sum, item) => sum + Number(item.trong_so || 0), 0);
    if (Math.abs(totalWeight - 100) > 0.001) {
      messageApi.error("Tổng trọng số tiêu chí của mẫu phải bằng 100");
      return;
    }
    const ids = values.tieu_chi.map((item) => item.id_tieu_chi);
    if (new Set(ids).size !== ids.length) {
      messageApi.error("Một tiêu chí chỉ được cấu hình một lần trong mẫu");
      return;
    }
    createMutation.mutate({
      ...values,
      id: values.id.toUpperCase(),
      mo_ta: values.mo_ta || null,
    });
  };

  return (
    <div style={{ minHeight: "100vh" }}>
      {contextHolder}
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <EvaluationPageHeader
          isDark={isDark}
          icon={<SolutionOutlined />}
          title="Tạo mẫu đánh giá mới"
          breadcrumb={[
            { label: "Mẫu đánh giá", path: "/dashboard/hr/evaluation/templates" },
            { label: "Tạo mới" },
          ]}
        />

        <Card
          style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}
        >
          <form onSubmit={handleSubmit(onSubmit)}>
            <Alert
              type="info"
              showIcon
              style={{ marginBottom: 20 }}
              message="Danh sách tiêu chí lấy từ dữ liệu đã dùng trước đó"
              description="Backend chưa có API danh mục tiêu chí (Backend Gap) nên các lựa chọn dưới đây chỉ gồm tiêu chí đã từng xuất hiện trong Mẫu đánh giá hoặc Khung năng lực hiện có."
            />
            {!hasCriteriaOptions && (
              <Alert
                type="warning"
                showIcon
                style={{ marginBottom: 20 }}
                message="Chưa có tiêu chí nào để chọn"
                description="Hệ thống chưa có Mẫu đánh giá hoặc Khung năng lực nào để lấy danh sách tiêu chí. Vui lòng bổ sung tiêu chí qua dữ liệu hệ thống trước."
              />
            )}
            <Row gutter={14}>
              <Col xs={24} md={12}>
                <Space direction="vertical" size={4} style={fieldWrapStyle}>
                  <Text strong id="field-id-label">
                    Mã mẫu *
                  </Text>
                  <Controller
                    control={control}
                    name="id"
                    rules={{
                      required: "Mã mẫu đánh giá không được để trống",
                      maxLength: { value: 10, message: "Mã mẫu đánh giá không được vượt quá 10 ký tự" },
                      pattern: {
                        value: ID_PATTERN,
                        message: "Mã mẫu đánh giá chỉ được chứa chữ in hoa, số và dấu gạch dưới",
                      },
                    }}
                    render={({ field }) => (
                      <Input
                        {...field}
                        aria-labelledby="field-id-label"
                        aria-describedby="field-id-hint"
                        placeholder="VD: MAU01"
                        maxLength={10}
                        showCount
                        style={{ textTransform: "uppercase" }}
                        onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                        status={errors.id ? "error" : undefined}
                      />
                    )}
                  />
                  <Text id="field-id-hint" type={errors.id ? "danger" : "secondary"} style={{ fontSize: 12.5 }}>
                    {errors.id?.message ?? "Chữ in hoa, số và dấu gạch dưới, tối đa 10 ký tự."}
                  </Text>
                </Space>
              </Col>
              <Col xs={24} md={12}>
                <Space direction="vertical" size={4} style={fieldWrapStyle}>
                  <Text strong id="field-name-label">
                    Tên mẫu *
                  </Text>
                  <Controller
                    control={control}
                    name="ten_mau"
                    rules={{
                      required: "Tên mẫu đánh giá không được để trống",
                      maxLength: {
                        value: 150,
                        message: "Tên mẫu đánh giá không được vượt quá 150 ký tự",
                      },
                    }}
                    render={({ field }) => (
                      <Input
                        {...field}
                        aria-labelledby="field-name-label"
                        aria-describedby="field-name-hint"
                        placeholder="Tên mẫu đánh giá"
                        maxLength={150}
                        status={errors.ten_mau ? "error" : undefined}
                      />
                    )}
                  />
                  <Text
                    id="field-name-hint"
                    type={errors.ten_mau ? "danger" : "secondary"}
                    style={{ fontSize: 12.5 }}
                  >
                    {errors.ten_mau?.message ?? "Tối đa 150 ký tự."}
                  </Text>
                </Space>
              </Col>
              <Col span={24}>
                <Space direction="vertical" size={4} style={fieldWrapStyle}>
                  <Text strong id="field-desc-label">
                    Mô tả (tuỳ chọn)
                  </Text>
                  <Controller
                    control={control}
                    name="mo_ta"
                    render={({ field }) => (
                      <Input.TextArea
                        {...field}
                        aria-labelledby="field-desc-label"
                        value={field.value ?? ""}
                        rows={3}
                        placeholder="Mô tả (tuỳ chọn)"
                      />
                    )}
                  />
                </Space>
              </Col>
              <Col span={24}>
                <Space direction="vertical" size={2} style={fieldWrapStyle}>
                  <Space align="center" size={10}>
                    <Text strong id="field-comment-label">
                      Yêu cầu nhận xét của quản lý
                    </Text>
                    <Controller
                      control={control}
                      name="yeu_cau_nhan_xet_quan_ly"
                      render={({ field }) => (
                        <Switch
                          checked={field.value}
                          onChange={field.onChange}
                          aria-labelledby="field-comment-label"
                        />
                      )}
                    />
                  </Space>
                  <Text type="secondary" style={{ fontSize: 12.5 }}>
                    Khi bật, quản lý bắt buộc phải nhập nhận xét cho mọi tiêu chí khi nộp đánh giá.
                  </Text>
                </Space>
              </Col>
              <Col span={24}>
                <CriteriaWeightEditor
                  control={control}
                  errors={errors}
                  options={criteriaOptions || []}
                />
              </Col>
            </Row>

            <Row
              justify="end"
              style={{
                marginTop: 28,
                borderTop: isDark ? "1px solid rgba(255,255,255,0.06)" : "1px solid #f1f5f9",
                paddingTop: 20,
              }}
            >
              <Space size={14}>
                <Button onClick={() => navigate("/dashboard/hr/evaluation/templates")}>Hủy</Button>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={createMutation.isPending}
                  disabled={!hasCriteriaOptions}
                >
                  Lưu dữ liệu
                </Button>
              </Space>
            </Row>
          </form>
        </Card>
      </Space>
    </div>
  );
}

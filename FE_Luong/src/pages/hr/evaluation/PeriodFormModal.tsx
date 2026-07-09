import { useEffect, type ReactNode } from "react";
import { Controller, useForm } from "react-hook-form";
import { useQuery } from "@tanstack/react-query";
import { AutoComplete, Col, DatePicker, Input, Row, Select, Typography } from "antd";
import dayjs, { type Dayjs } from "dayjs";
import FormModalLayout from "../../../components/common/bocucmodalbieumau";
import { TemplateApi } from "../../../services/evaluation/templateApi";
import { evaluationKeys } from "../../../services/evaluation/queryKeys";
import { GetDataPBan } from "../../../services/apiPBan.service";
import type { KyResponse } from "../../../types/evaluation";

const { Text } = Typography;

export interface PeriodFormValues {
  ma_ky: string;
  ten_ky: string;
  loai_ky: string;
  id_mau: string;
  ngay_bat_dau: Dayjs | null;
  ngay_ket_thuc: Dayjs | null;
  loai_hop_dong?: string | null;
  id_phong_ban: string[];
}

const CONTRACT_TYPE_PRESETS = [
  { value: "Toàn thời gian", label: "Toàn thời gian" },
  { value: "Bán thời gian", label: "Bán thời gian" },
  { value: "Thử việc", label: "Thử việc" },
  { value: "Thời vụ", label: "Thời vụ" },
];

interface Props {
  open: boolean;
  setOpen: (v: boolean) => void;
  isDark: boolean;
  mode: "create" | "edit";
  initialValue?: KyResponse;
  loading?: boolean;
  onSubmit: (values: PeriodFormValues) => void;
}

const emptyValues: PeriodFormValues = {
  ma_ky: "",
  ten_ky: "",
  loai_ky: "",
  id_mau: "",
  ngay_bat_dau: null,
  ngay_ket_thuc: null,
  loai_hop_dong: undefined,
  id_phong_ban: [],
};

const toFormValues = (ky?: KyResponse): PeriodFormValues =>
  ky
    ? {
        ma_ky: ky.ma_ky,
        ten_ky: ky.ten_ky,
        loai_ky: ky.loai_ky,
        id_mau: ky.id_mau,
        ngay_bat_dau: ky.ngay_bat_dau ? dayjs(ky.ngay_bat_dau) : null,
        ngay_ket_thuc: ky.ngay_ket_thuc ? dayjs(ky.ngay_ket_thuc) : null,
        loai_hop_dong: ky.loai_hop_dong || undefined,
        id_phong_ban: (ky.pham_vi_phong_ban || []).map((row) => row.id_pb),
      }
    : emptyValues;

export default function PeriodFormModal({
  open,
  setOpen,
  isDark,
  mode,
  initialValue,
  loading,
  onSubmit,
}: Props) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PeriodFormValues>({ defaultValues: toFormValues(initialValue) });

  useEffect(() => {
    if (open) reset(toFormValues(initialValue));
  }, [open, initialValue, reset]);

  const { data: templates } = useQuery({
    queryKey: evaluationKeys.templates,
    queryFn: async () => (await TemplateApi.list()).data.data,
    staleTime: 5 * 60 * 1000,
    enabled: open,
  });

  const { data: departments, isLoading: departmentsLoading } = useQuery({
    queryKey: ["evaluation", "departments"],
    queryFn: async () => (await GetDataPBan()).data?.data || [],
    staleTime: 5 * 60 * 1000,
    enabled: open,
  });

  const activeTemplates = (templates || []).filter((t) => t.trang_thai === "hoat_dong");

  return (
    <FormModalLayout
      open={open}
      setOpen={setOpen}
      isDark={isDark}
      title={mode === "create" ? "Tạo kỳ đánh giá P2" : "Chỉnh sửa kỳ đánh giá P2"}
      subtitle="Chọn mẫu đánh giá và phạm vi áp dụng cho kỳ này."
      width={760}
      loading={loading}
      submitText={mode === "create" ? "Tạo kỳ" : "Lưu thay đổi"}
      onSubmit={handleSubmit(onSubmit)}
    >
      <Row gutter={14}>
        <Col xs={24} md={12}>
          <FieldLabel htmlFor="ma_ky">Mã kỳ *</FieldLabel>
          <Controller
            control={control}
            name="ma_ky"
            rules={{
              required: "Mã kỳ đánh giá không được để trống",
              maxLength: { value: 30, message: "Mã kỳ đánh giá không được vượt quá 30 ký tự" },
            }}
            render={({ field }) => (
              <Input
                {...field}
                id="ma_ky"
                placeholder="VD: Q3_2026"
                maxLength={30}
                status={errors.ma_ky ? "error" : undefined}
                style={fieldStyle}
              />
            )}
          />
          <FieldHint error={errors.ma_ky?.message} />
        </Col>
        <Col xs={24} md={12}>
          <FieldLabel htmlFor="ten_ky">Tên kỳ *</FieldLabel>
          <Controller
            control={control}
            name="ten_ky"
            rules={{
              required: "Tên kỳ đánh giá không được để trống",
              maxLength: { value: 150, message: "Tên kỳ đánh giá không được vượt quá 150 ký tự" },
            }}
            render={({ field }) => (
              <Input
                {...field}
                id="ten_ky"
                placeholder="VD: Đánh giá năng lực Quý 3/2026"
                status={errors.ten_ky ? "error" : undefined}
                style={fieldStyle}
              />
            )}
          />
          <FieldHint error={errors.ten_ky?.message} />
        </Col>
        <Col xs={24} md={12}>
          <FieldLabel htmlFor="loai_ky">Loại kỳ *</FieldLabel>
          <Controller
            control={control}
            name="loai_ky"
            rules={{ required: "Loại kỳ đánh giá không được để trống" }}
            render={({ field }) => (
              <AutoComplete
                {...field}
                id="loai_ky"
                placeholder="VD: Quý, Năm"
                status={errors.loai_ky ? "error" : undefined}
                style={fieldStyle}
                options={[{ value: "Quý" }, { value: "Năm" }, { value: "Tháng" }]}
                filterOption={(input, option) =>
                  (option?.value ?? "").toLowerCase().includes(input.toLowerCase())
                }
              />
            )}
          />
          <FieldHint error={errors.loai_ky?.message} />
        </Col>
        <Col xs={24} md={12}>
          <FieldLabel htmlFor="id_mau">Mẫu đánh giá *</FieldLabel>
          <Controller
            control={control}
            name="id_mau"
            rules={{ required: "Mã mẫu đánh giá không được để trống" }}
            render={({ field }) => (
              <Select
                {...field}
                id="id_mau"
                placeholder="Chọn mẫu đánh giá"
                status={errors.id_mau ? "error" : undefined}
                style={fieldStyle}
                showSearch
                optionFilterProp="label"
                options={activeTemplates.map((t) => ({ value: t.id, label: `${t.id} - ${t.ten_mau}` }))}
              />
            )}
          />
          <FieldHint error={errors.id_mau?.message} hint="Chỉ hiển thị các mẫu đang hoạt động." />
        </Col>
        <Col xs={24} md={12}>
          <FieldLabel htmlFor="ngay_bat_dau">Ngày bắt đầu *</FieldLabel>
          <Controller
            control={control}
            name="ngay_bat_dau"
            rules={{ required: "Ngày bắt đầu không được để trống" }}
            render={({ field }) => (
              <DatePicker
                {...field}
                id="ngay_bat_dau"
                format="DD/MM/YYYY"
                status={errors.ngay_bat_dau ? "error" : undefined}
                style={fieldStyle}
              />
            )}
          />
          <FieldHint error={errors.ngay_bat_dau?.message} />
        </Col>
        <Col xs={24} md={12}>
          <FieldLabel htmlFor="ngay_ket_thuc">Ngày kết thúc *</FieldLabel>
          <Controller
            control={control}
            name="ngay_ket_thuc"
            rules={{
              required: "Ngày kết thúc phải lớn hơn ngày bắt đầu",
              validate: (value, formValues) =>
                !value ||
                !formValues.ngay_bat_dau ||
                dayjs(value).isAfter(dayjs(formValues.ngay_bat_dau)) ||
                "Ngày kết thúc phải lớn hơn ngày bắt đầu",
            }}
            render={({ field }) => (
              <DatePicker
                {...field}
                id="ngay_ket_thuc"
                format="DD/MM/YYYY"
                status={errors.ngay_ket_thuc ? "error" : undefined}
                style={fieldStyle}
              />
            )}
          />
          <FieldHint error={errors.ngay_ket_thuc?.message} />
        </Col>
        <Col span={24}>
          <FieldLabel htmlFor="loai_hop_dong">Loại hợp đồng (tuỳ chọn)</FieldLabel>
          <Controller
            control={control}
            name="loai_hop_dong"
            render={({ field }) => (
              <AutoComplete
                {...field}
                id="loai_hop_dong"
                allowClear
                placeholder="Tất cả loại hợp đồng"
                style={fieldStyle}
                options={CONTRACT_TYPE_PRESETS.map((item) => ({ value: item.value }))}
                filterOption={(input, option) =>
                  (option?.value ?? "").toLowerCase().includes(input.toLowerCase())
                }
              />
            )}
          />
        </Col>
        <Col span={24} style={{ marginTop: 4, marginBottom: 8 }}>
          <FieldLabel htmlFor="id_phong_ban">Phòng ban áp dụng *</FieldLabel>
          <Controller
            control={control}
            name="id_phong_ban"
            rules={{ required: "Chọn ít nhất 1 phòng ban" }}
            render={({ field }) => (
              <Select
                {...field}
                id="id_phong_ban"
                mode="multiple"
                placeholder="Chọn phòng ban áp dụng"
                style={fieldStyle}
                loading={departmentsLoading}
                optionFilterProp="label"
                status={errors.id_phong_ban ? "error" : undefined}
                options={(departments || []).map((d: { id_pb: string; ten_pb: string }) => ({
                  value: d.id_pb,
                  label: `${d.id_pb} - ${d.ten_pb}`,
                }))}
              />
            )}
          />
          <FieldHint
            error={errors.id_phong_ban?.message}
            hint="Hệ thống tự lấy toàn bộ chức vụ đang có nhân sự trong các phòng ban này."
          />
        </Col>
      </Row>
    </FormModalLayout>
  );
}

const fieldStyle = { width: "100%" };

function FieldLabel({ htmlFor, children }: { htmlFor: string; children: ReactNode }) {
  return (
    <label htmlFor={htmlFor} style={{ display: "block", marginBottom: 6 }}>
      <Text strong>{children}</Text>
    </label>
  );
}

function FieldHint({ error, hint }: { error?: string; hint?: string }) {
  return (
    <Text
      type={error ? "danger" : "secondary"}
      role={error ? "alert" : undefined}
      style={{ display: "block", fontSize: 12.5, marginTop: 4, marginBottom: 14, minHeight: 18 }}
    >
      {error || hint || " "}
    </Text>
  );
}

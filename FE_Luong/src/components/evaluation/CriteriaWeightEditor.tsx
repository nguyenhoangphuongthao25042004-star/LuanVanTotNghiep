import { useMemo } from "react";
import { Button, Col, InputNumber, Progress, Row, Select, Space, Tooltip, Typography } from "antd";
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { Controller, useFieldArray } from "react-hook-form";

const { Text } = Typography;

interface TieuChiOption {
  id: string;
  ten_tieu_chi: string;
}

// Shared by any form whose shape includes `tieu_chi: { id_tieu_chi, trong_so }[]`
// (Mẫu đánh giá, Khung năng lực, ...) — typed loosely (plain `any`, not react-hook-form's
// `Control<any>`) because RHF's Control/FieldErrors generics are invariant across different
// concrete DTOs and reject structurally-compatible-but-different form types.
interface Props {
  control: any;
  errors: any;
  options: TieuChiOption[];
}

export default function CriteriaWeightEditor({ control, errors, options }: Props) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "tieu_chi",
  });

  // Hoisted so this isn't recomputed for every row on every keystroke.
  const selectOptions = useMemo(
    () => options.map((option) => ({ value: option.id, label: `${option.id} - ${option.ten_tieu_chi}` })),
    [options],
  );

  return (
    <Controller
      control={control}
      name="tieu_chi"
      render={({ field: { value } }) => {
        const totalWeight = ((value || []) as { trong_so?: number }[]).reduce(
          (sum: number, item) => sum + (Number(item?.trong_so) || 0),
          0,
        );
        const isValidTotal = Math.abs(totalWeight - 100) <= 0.001;
        const diff = Math.round((100 - totalWeight) * 100) / 100;

        return (
          <div>
            <Row justify="space-between" align="middle" style={{ marginBottom: 8 }} gutter={[8, 4]}>
              <Col>
                <Text strong id="criteria-list-label">
                  Danh sách tiêu chí *
                </Text>
              </Col>
              <Col>
                <Text
                  role="status"
                  style={{ color: isValidTotal ? "#15803d" : "#dc2626", fontWeight: 500 }}
                >
                  Tổng trọng số: {totalWeight}%{" "}
                  {isValidTotal
                    ? "✓"
                    : diff > 0
                      ? `(còn thiếu ${diff}%)`
                      : `(vượt quá ${Math.abs(diff)}%)`}
                </Text>
              </Col>
            </Row>
            <Progress
              percent={Math.min(totalWeight, 100)}
              status={isValidTotal ? "success" : totalWeight > 100 ? "exception" : "active"}
              showInfo={false}
              aria-label={`Tổng trọng số tiêu chí: ${totalWeight} trên 100 phần trăm`}
              style={{ marginBottom: 12 }}
            />

            <Space
              direction="vertical"
              size={10}
              style={{ width: "100%" }}
              role="group"
              aria-labelledby="criteria-list-label"
            >
              {fields.map((fieldItem, index) => {
                const rowHasError = Boolean(
                  errors.tieu_chi?.[index]?.id_tieu_chi || errors.tieu_chi?.[index]?.trong_so,
                );
                return (
                  <Row
                    gutter={10}
                    key={fieldItem.id}
                    align="middle"
                    style={
                      rowHasError
                        ? {
                            background: "rgba(220,38,38,0.06)",
                            borderRadius: 8,
                            paddingTop: 4,
                            paddingBottom: 4,
                            marginLeft: 0,
                            marginRight: 0,
                            borderLeft: "3px solid #dc2626",
                          }
                        : undefined
                    }
                  >
                    <Col flex="1 1 auto">
                      <Controller
                        control={control}
                        name={`tieu_chi.${index}.id_tieu_chi`}
                        rules={{ required: "Chọn tiêu chí" }}
                        render={({ field }) => (
                          <Select
                            {...field}
                            aria-label={`Tiêu chí dòng ${index + 1}`}
                            placeholder="Chọn tiêu chí"
                            style={{ width: "100%" }}
                            showSearch
                            optionFilterProp="label"
                            options={selectOptions}
                            status={errors.tieu_chi?.[index]?.id_tieu_chi ? "error" : undefined}
                          />
                        )}
                      />
                    </Col>
                    <Col flex="0 0 140px">
                      <Controller
                        control={control}
                        name={`tieu_chi.${index}.trong_so`}
                        rules={{
                          required: true,
                          min: 0,
                          max: 100,
                        }}
                        render={({ field }) => (
                          <InputNumber
                            {...field}
                            aria-label={`Trọng số dòng ${index + 1} (phần trăm)`}
                            min={0}
                            max={100}
                            addonAfter="%"
                            style={{ width: "100%" }}
                            status={errors.tieu_chi?.[index]?.trong_so ? "error" : undefined}
                          />
                        )}
                      />
                    </Col>
                    <Col flex="0 0 40px">
                      <Tooltip
                        title={
                          fields.length <= 1
                            ? "Mẫu phải có ít nhất 1 tiêu chí"
                            : `Xóa tiêu chí dòng ${index + 1}`
                        }
                      >
                        <Button
                          danger
                          type="text"
                          icon={<DeleteOutlined />}
                          disabled={fields.length <= 1}
                          aria-label={`Xóa tiêu chí dòng ${index + 1}`}
                          onClick={() => remove(index)}
                        />
                      </Tooltip>
                    </Col>
                  </Row>
                );
              })}
            </Space>

            <Button
              type="dashed"
              icon={<PlusOutlined />}
              style={{ marginTop: 12 }}
              onClick={() => append({ id_tieu_chi: "", trong_so: 0 })}
            >
              Thêm tiêu chí
            </Button>

            {typeof errors.tieu_chi?.message === "string" && (
              <Text type="danger" role="alert" style={{ display: "block", marginTop: 8 }}>
                {errors.tieu_chi.message}
              </Text>
            )}
          </div>
        );
      }}
    />
  );
}

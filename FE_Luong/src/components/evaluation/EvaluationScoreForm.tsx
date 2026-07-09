import { Controller, useFieldArray, useForm } from "react-hook-form";
import { Button, Col, Input, InputNumber, Row, Space, Typography } from "antd";
import type { ChiTietTieuChi, EvaluateScoreInput } from "../../types/evaluation";

const { Text } = Typography;

interface ScoreRow {
  id_tieu_chi: string;
  diem: number | null;
  nhan_xet: string;
}

interface FormValues {
  scores: ScoreRow[];
}

interface Props {
  chiTiet: ChiTietTieuChi[];
  side: "self" | "manager";
  savingDraft: boolean;
  submitting: boolean;
  onSaveDraft: (scores: EvaluateScoreInput[]) => void;
  onSubmit: (scores: EvaluateScoreInput[]) => void;
}

const toRows = (chiTiet: ChiTietTieuChi[], side: "self" | "manager"): ScoreRow[] =>
  chiTiet.map((row) => ({
    id_tieu_chi: row.id_tieu_chi,
    diem: side === "self" ? row.diem_tu_danh_gia : row.diem_quan_ly,
    nhan_xet: (side === "self" ? row.nhan_xet_tu_danh_gia : row.nhan_xet_quan_ly) || "",
  }));

const toScorePayload = (rows: ScoreRow[]): EvaluateScoreInput[] =>
  rows
    .filter((row) => row.diem !== null && row.diem !== undefined)
    .map((row) => ({ id_tieu_chi: row.id_tieu_chi, diem: Number(row.diem), nhan_xet: row.nhan_xet || undefined }));

// Shared by both Self-Evaluate and Manager-Evaluate — identical shape/validation
// per the contract (§7.3); only the target field (side) and submit action differ.
export default function EvaluationScoreForm({
  chiTiet,
  side,
  savingDraft,
  submitting,
  onSaveDraft,
  onSubmit,
}: Props) {
  const { control, watch } = useForm<FormValues>({
    defaultValues: { scores: toRows(chiTiet, side) },
  });
  const { fields } = useFieldArray({ control, name: "scores" });
  const watchedScores = watch("scores");

  const allScored = watchedScores.every((row) => row.diem !== null && row.diem !== undefined);

  const readOtherSide = (id: string) => {
    const row = chiTiet.find((item) => item.id_tieu_chi === id);
    if (!row) return { score: null, comment: "" };
    return side === "self"
      ? { score: row.diem_quan_ly, comment: row.nhan_xet_quan_ly || "" }
      : { score: row.diem_tu_danh_gia, comment: row.nhan_xet_tu_danh_gia || "" };
  };

  return (
    <div>
      <Space direction="vertical" size={16} style={{ width: "100%" }}>
        {fields.map((fieldItem, index) => {
          const criterion = chiTiet[index];
          const other = readOtherSide(criterion.id_tieu_chi);
          return (
            <div
              key={fieldItem.id}
              style={{ borderBottom: "1px dashed rgba(148,163,184,0.4)", paddingBottom: 14 }}
            >
              <Row justify="space-between" align="top" gutter={[12, 4]}>
                <Col span={24}>
                  <Text strong>
                    {criterion.ten_tieu_chi_snapshot} ({criterion.trong_so_snapshot}%)
                  </Text>
                </Col>
              </Row>
              <Row gutter={[16, 8]} style={{ marginTop: 8 }}>
                <Col xs={24} md={12}>
                  <Text
                    type="secondary"
                    style={{ fontSize: 12, display: "block", marginBottom: 4 }}
                    id={`score-label-${index}`}
                  >
                    {side === "self" ? "Tự đánh giá (điểm 0-10) *" : "Quản lý đánh giá (điểm 0-10) *"}
                  </Text>
                  <Controller
                    control={control}
                    name={`scores.${index}.diem`}
                    rules={{ min: 0, max: 10 }}
                    render={({ field }) => (
                      <InputNumber
                        {...field}
                        aria-labelledby={`score-label-${index}`}
                        min={0}
                        max={criterion.diem_toi_da_snapshot || 10}
                        style={{ width: "100%" }}
                        placeholder="0-10"
                      />
                    )}
                  />
                  <Controller
                    control={control}
                    name={`scores.${index}.nhan_xet`}
                    render={({ field }) => (
                      <Input.TextArea
                        {...field}
                        aria-label={`Nhận xét dòng ${index + 1}`}
                        rows={2}
                        style={{ marginTop: 6 }}
                        placeholder="Nhận xét (tuỳ chọn)"
                      />
                    )}
                  />
                </Col>
                <Col xs={24} md={12}>
                  <Text type="secondary" style={{ fontSize: 12, display: "block", marginBottom: 4 }}>
                    {side === "self" ? "Quản lý đánh giá" : "Tự đánh giá của nhân viên"}
                  </Text>
                  <Text style={{ display: "block" }}>{other.score ?? "Chưa chấm"}</Text>
                  {other.comment && (
                    <Text type="secondary" style={{ display: "block", fontSize: 12.5, marginTop: 4 }}>
                      {other.comment}
                    </Text>
                  )}
                </Col>
              </Row>
            </div>
          );
        })}
      </Space>

      <Row justify="end" style={{ marginTop: 20 }}>
        <Space size={12}>
          <Button loading={savingDraft} onClick={() => onSaveDraft(toScorePayload(watchedScores))}>
            Lưu nháp
          </Button>
          <Button
            type="primary"
            loading={submitting}
            disabled={!allScored}
            onClick={() => onSubmit(toScorePayload(watchedScores))}
          >
            Nộp đánh giá
          </Button>
        </Space>
      </Row>
    </div>
  );
}

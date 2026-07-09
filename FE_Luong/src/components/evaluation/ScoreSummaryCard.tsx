import type { CSSProperties } from "react";
import { Card, Col, Row, Statistic } from "antd";
import RatingBadge from "./RatingBadge";
import type { XepLoai } from "../../types/evaluation";

const money = (value?: number | null) =>
  value === null || value === undefined ? "--" : `${new Intl.NumberFormat("vi-VN").format(value)} đ`;

interface Props {
  diemCuoiCung: number | null;
  xepLoai: XepLoai | string | null;
  luongP2ToiDa: number | null;
  luongP2ThucNhan: number | null;
  cardStyle: CSSProperties;
}

// Only meaningful once diem_cuoi_cung is populated (i.e. Calculate has run) —
// renders an explicit "not yet calculated" state rather than 0s, per contract §11.4.
export default function ScoreSummaryCard({
  diemCuoiCung,
  xepLoai,
  luongP2ToiDa,
  luongP2ThucNhan,
  cardStyle,
}: Props) {
  const calculated = diemCuoiCung !== null && diemCuoiCung !== undefined;

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} md={6}>
        <Card style={cardStyle}>
          <Statistic title="Điểm cuối cùng" value={calculated ? diemCuoiCung : "Chưa tính"} />
        </Card>
      </Col>
      <Col xs={24} md={6}>
        <Card style={cardStyle}>
          <div style={{ fontSize: 14, color: "inherit", opacity: 0.65, marginBottom: 6 }}>Xếp loại</div>
          <RatingBadge value={xepLoai} />
        </Card>
      </Col>
      <Col xs={24} md={6}>
        <Card style={cardStyle}>
          <Statistic title="Lương P2 tối đa" value={money(luongP2ToiDa)} />
        </Card>
      </Col>
      <Col xs={24} md={6}>
        <Card style={cardStyle}>
          <Statistic title="Lương P2 thực nhận" value={calculated ? money(luongP2ThucNhan) : "Chưa tính"} />
        </Card>
      </Col>
    </Row>
  );
}

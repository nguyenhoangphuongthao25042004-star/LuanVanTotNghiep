import { Col, Row, Select, Typography } from "antd";

const { Text } = Typography;

interface Option {
  value: string;
  label: string;
}

interface Props {
  departmentOptions: Option[];
  positionOptions: Option[];
  departmentValue: string[];
  positionValue: string[];
  onDepartmentChange: (value: string[]) => void;
  onPositionChange: (value: string[]) => void;
  departmentLoading?: boolean;
  positionLoading?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
}

export default function ScopePicker({
  departmentOptions,
  positionOptions,
  departmentValue,
  positionValue,
  onDepartmentChange,
  onPositionChange,
  departmentLoading,
  positionLoading,
  disabled,
  readOnly,
}: Props) {
  return (
    <Row gutter={[14, 14]}>
      <Col xs={24} md={12}>
        <Text strong id="scope-department-label">
          Phòng ban áp dụng (tuỳ chọn)
        </Text>
        <Select
          aria-labelledby="scope-department-label"
          mode="multiple"
          allowClear
          style={{ width: "100%", marginTop: 6 }}
          placeholder="Tất cả phòng ban"
          loading={departmentLoading}
          disabled={disabled || readOnly}
          value={departmentValue}
          onChange={onDepartmentChange}
          options={departmentOptions}
          optionFilterProp="label"
          maxTagCount="responsive"
        />
      </Col>
      <Col xs={24} md={12}>
        <Text strong id="scope-position-label">
          Chức vụ áp dụng (tuỳ chọn)
        </Text>
        <Select
          aria-labelledby="scope-position-label"
          mode="multiple"
          allowClear
          style={{ width: "100%", marginTop: 6 }}
          placeholder="Tất cả chức vụ"
          loading={positionLoading}
          disabled={disabled || readOnly}
          value={positionValue}
          onChange={onPositionChange}
          options={positionOptions}
          optionFilterProp="label"
          maxTagCount="responsive"
        />
      </Col>
    </Row>
  );
}

import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Col,
  DatePicker,
  Empty,
  Form,
  Input,
  InputNumber,
  Row,
  Select,
  Space,
  Table,
  Tabs,
  Typography,
  message,
} from "antd";
import { DeleteOutlined, PlusOutlined, SaveOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { AttendanceAPI } from "../../../services/api.chamcong";
import { toArray } from "../../../utils/apiNormalize";
import { getApiErrorMessage } from "../../../utils/apiError";
import { AttendanceStatusBadge, NGAY_CONG_LABEL } from "../../../components/attendance/statusMaps";
import type { KyCong } from "./AttendanceManagementPage";

const { Text } = Typography;
const LOG_TYPE_OPTIONS = [
  { value: "CHECK_IN", label: "Check-in" },
  { value: "CHECK_OUT", label: "Check-out" },
  { value: "FACE_SCAN", label: "Quét khuôn mặt" },
];
const dateText = (value: any) => (value ? dayjs(value).format("DD/MM/YYYY") : "--");

interface Props {
  period?: KyCong;
}

function ManualLogPanel({ onDone }: { onDone: () => void }) {
  const [messageApi, contextHolder] = message.useMessage();
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);

  const submit = async (values: any) => {
    setSaving(true);
    try {
      await AttendanceAPI.createManualLog({
        cccd_nv: values.cccd_nv,
        ngay_log: values.ngay_log.format("YYYY-MM-DD"),
        gio_log: values.gio_log,
        loai_log: values.loai_log,
        ma_thiet_bi: values.ma_thiet_bi || undefined,
        dia_diem: values.dia_diem || undefined,
        ghi_chu: values.ghi_chu || undefined,
      });
      messageApi.success("Đã nhập log chấm công thủ công");
      form.resetFields();
      onDone();
    } catch (error) {
      messageApi.error(getApiErrorMessage(error, "Không nhập được log chấm công"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      {contextHolder}
      <Alert
        type="info"
        showIcon
        message="Dùng khi nhân viên quên quẹt thẻ hoặc máy chấm công lỗi — log được đánh dấu MANUAL_ADJUSTMENT."
        style={{ marginBottom: 16 }}
      />
      <Form form={form} layout="vertical" onFinish={submit}>
        <Row gutter={12}>
          <Col xs={24} md={8}>
            <Form.Item name="cccd_nv" label="CCCD nhân viên" rules={[{ required: true, message: "Nhập CCCD" }]}>
              <Input placeholder="0123456789xx" />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="ngay_log" label="Ngày" rules={[{ required: true, message: "Chọn ngày" }]}>
              <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
            </Form.Item>
          </Col>
          <Col xs={12} md={4}>
            <Form.Item name="gio_log" label="Giờ" rules={[{ required: true, message: "Nhập giờ" }]}>
              <Input placeholder="08:00" />
            </Form.Item>
          </Col>
          <Col xs={12} md={4}>
            <Form.Item name="loai_log" label="Loại log" rules={[{ required: true, message: "Chọn loại log" }]}>
              <Select options={LOG_TYPE_OPTIONS} />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="dia_diem" label="Địa điểm (tuỳ chọn)">
              <Input placeholder="Văn phòng chính" />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item name="ghi_chu" label="Ghi chú (tuỳ chọn)">
              <Input.TextArea rows={2} />
            </Form.Item>
          </Col>
        </Row>
        <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={saving}>
          Nhập log
        </Button>
      </Form>
    </div>
  );
}

function ImportLogsPanel({ onDone }: { onDone: () => void }) {
  const [messageApi, contextHolder] = message.useMessage();
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);

  const submit = async (values: any) => {
    const items = (values.items || []).map((item: any) => ({
      cccd_nv: item.cccd_nv,
      ngay_log: item.ngay_log.format("YYYY-MM-DD"),
      gio_log: item.gio_log,
      loai_log: item.loai_log,
    }));
    setSaving(true);
    try {
      await AttendanceAPI.importLogs(items);
      messageApi.success(`Đã import ${items.length} log chấm công`);
      form.resetFields();
      onDone();
    } catch (error) {
      messageApi.error(getApiErrorMessage(error, "Không import được log chấm công"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      {contextHolder}
      <Alert
        type="info"
        showIcon
        message="Thêm nhiều dòng log cùng lúc (ví dụ đối chiếu từ máy chấm công ngoài) rồi import chung một lần."
        style={{ marginBottom: 16 }}
      />
      <Form form={form} layout="vertical" onFinish={submit} initialValues={{ items: [{}] }}>
        <Form.List name="items">
          {(fields, { add, remove }) => (
            <Space direction="vertical" style={{ width: "100%" }} size={10}>
              {fields.map((field) => (
                <Row gutter={10} key={field.key} align="middle">
                  <Col xs={24} md={6}>
                    <Form.Item name={[field.name, "cccd_nv"]} rules={[{ required: true, message: "CCCD" }]} style={{ marginBottom: 0 }}>
                      <Input placeholder="CCCD nhân viên" />
                    </Form.Item>
                  </Col>
                  <Col xs={12} md={6}>
                    <Form.Item name={[field.name, "ngay_log"]} rules={[{ required: true, message: "Ngày" }]} style={{ marginBottom: 0 }}>
                      <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" placeholder="Ngày" />
                    </Form.Item>
                  </Col>
                  <Col xs={6} md={4}>
                    <Form.Item name={[field.name, "gio_log"]} rules={[{ required: true, message: "Giờ" }]} style={{ marginBottom: 0 }}>
                      <Input placeholder="08:00" />
                    </Form.Item>
                  </Col>
                  <Col xs={6} md={5}>
                    <Form.Item name={[field.name, "loai_log"]} rules={[{ required: true, message: "Loại" }]} style={{ marginBottom: 0 }}>
                      <Select options={LOG_TYPE_OPTIONS} placeholder="Loại log" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={3}>
                    <Button danger type="text" icon={<DeleteOutlined />} disabled={fields.length <= 1} onClick={() => remove(field.name)} />
                  </Col>
                </Row>
              ))}
              <Button type="dashed" icon={<PlusOutlined />} onClick={() => add()}>
                Thêm dòng
              </Button>
            </Space>
          )}
        </Form.List>
        <div style={{ marginTop: 16 }}>
          <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={saving}>
            Import log
          </Button>
        </div>
      </Form>
    </div>
  );
}

function BatchAdjustPanel({ period }: { period?: KyCong }) {
  const [messageApi, contextHolder] = message.useMessage();
  const [rows, setRows] = useState<any[]>([]);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const load = async () => {
    if (!period?.id_ky_cong) {
      setRows([]);
      return;
    }
    setLoading(true);
    try {
      const response = await AttendanceAPI.getHrNgayCong({ id_ky_cong: period.id_ky_cong });
      setRows(toArray(response));
    } catch (error) {
      messageApi.error(getApiErrorMessage(error, "Không tải được ngày công"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period?.id_ky_cong]);

  const submit = async (values: any) => {
    if (selectedRowKeys.length === 0) {
      messageApi.warning("Chọn ít nhất một dòng ngày công để điều chỉnh hàng loạt");
      return;
    }
    setSaving(true);
    try {
      const items = selectedRowKeys.map((id) => ({
        id_ngay_cong: id,
        trang_thai: values.trang_thai,
        so_gio_ot_thuc_te: values.ot,
        ly_do: values.ly_do,
      }));
      const res = await AttendanceAPI.adjustNgayCongBatch(items);
      const result = res.data?.data || res.data;
      messageApi.success(`Đã điều chỉnh ${result?.succeeded?.length ?? items.length} dòng, ${result?.failed?.length ?? 0} lỗi`);
      setSelectedRowKeys([]);
      form.resetFields();
      await load();
    } catch (error) {
      messageApi.error(getApiErrorMessage(error, "Không điều chỉnh hàng loạt được"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      {contextHolder}
      <Alert
        type="warning"
        showIcon
        message="Chọn nhiều dòng ngày công rồi áp dụng cùng một điều chỉnh (ví dụ: đánh dấu công tác/nghỉ lễ cho cả nhóm)."
        style={{ marginBottom: 16 }}
      />
      <Table
        rowKey="id_ngay_cong"
        loading={loading}
        dataSource={rows}
        size="small"
        scroll={{ x: 900 }}
        pagination={{ pageSize: 10 }}
        rowSelection={{ selectedRowKeys, onChange: setSelectedRowKeys }}
        locale={{ emptyText: <Empty description="Không có ngày công trong kỳ này" /> }}
        columns={[
          { title: "Nhân viên", dataIndex: "ten_nhan_vien", width: 200, render: (v, r: any) => v || r.cccd_nv },
          { title: "Ngày", dataIndex: "ngay", width: 120, render: dateText },
          { title: "Trạng thái", dataIndex: "trang_thai", width: 160, render: (v) => <AttendanceStatusBadge kind="ngay-cong" value={v} /> },
        ]}
        style={{ marginBottom: 16 }}
      />
      <Form form={form} layout="vertical" onFinish={submit}>
        <Row gutter={12}>
          <Col xs={24} md={8}>
            <Form.Item name="trang_thai" label="Trạng thái mới" rules={[{ required: true, message: "Chọn trạng thái" }]}>
              <Select options={Object.entries(NGAY_CONG_LABEL).map(([value, label]) => ({ value, label }))} showSearch />
            </Form.Item>
          </Col>
          <Col xs={24} md={6}>
            <Form.Item name="ot" label="Giờ OT (tuỳ chọn)">
              <InputNumber min={0} step={0.5} style={{ width: "100%" }} />
            </Form.Item>
          </Col>
          <Col xs={24} md={10}>
            <Form.Item name="ly_do" label="Lý do điều chỉnh" rules={[{ required: true, message: "Nhập lý do" }]}>
              <Input placeholder="Ví dụ: công tác tập thể phòng Kinh doanh" />
            </Form.Item>
          </Col>
        </Row>
        <Text type="secondary" style={{ display: "block", marginBottom: 12 }}>
          Đã chọn {selectedRowKeys.length} dòng.
        </Text>
        <Button type="primary" htmlType="submit" loading={saving} disabled={selectedRowKeys.length === 0}>
          Áp dụng cho các dòng đã chọn
        </Button>
      </Form>
    </div>
  );
}

export default function AttendanceBatchTab({ period }: Props) {
  const [refreshKey, setRefreshKey] = useState(0);
  return (
    <Tabs
      items={[
        {
          key: "manual",
          label: "Nhập log thủ công",
          children: <ManualLogPanel onDone={() => setRefreshKey((k) => k + 1)} />,
        },
        {
          key: "import",
          label: "Import hàng loạt",
          children: <ImportLogsPanel onDone={() => setRefreshKey((k) => k + 1)} />,
        },
        {
          key: "batch-adjust",
          label: "Điều chỉnh hàng loạt",
          children: <BatchAdjustPanel key={refreshKey} period={period} />,
        },
      ]}
    />
  );
}

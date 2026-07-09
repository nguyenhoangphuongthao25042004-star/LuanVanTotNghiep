import { useEffect, useMemo, useState } from "react";
import { Alert, Button, Col, DatePicker, Empty, Form, Input, InputNumber, Modal, Row, Select, Space, Table, message } from "antd";
import { EditOutlined, ReloadOutlined, SearchOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { AttendanceAPI } from "../../../services/api.chamcong";
import { toArray } from "../../../utils/apiNormalize";
import { getApiErrorMessage } from "../../../utils/apiError";
import { AttendanceStatusBadge, NGAY_CONG_LABEL } from "../../../components/attendance/statusMaps";
import type { KyCong } from "./AttendanceManagementPage";

const { TextArea } = Input;
const dateText = (value: any) => (value ? dayjs(value).format("DD/MM/YYYY") : "--");

interface Props {
  period?: KyCong;
}

export default function AttendanceDailyTab({ period }: Props) {
  const [messageApi, contextHolder] = message.useMessage();
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null);
  const [editing, setEditing] = useState<any>(null);
  const [form] = Form.useForm();

  const isClosed = period?.trang_thai === "CLOSED";

  const load = async () => {
    if (!period?.id_ky_cong) {
      setRows([]);
      return;
    }
    setLoading(true);
    try {
      const response = await AttendanceAPI.getHrNgayCong({
        id_ky_cong: period.id_ky_cong,
        tu_ngay: dateRange?.[0]?.format("YYYY-MM-DD"),
        den_ngay: dateRange?.[1]?.format("YYYY-MM-DD"),
      });
      setRows(toArray(response));
    } catch (error) {
      messageApi.error(getApiErrorMessage(error, "Không tải được ngày công"));
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period?.id_ky_cong, dateRange]);

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((item) =>
      [item.ten_nhan_vien, item.cccd_nv, item.ten_phong_ban].some((value) =>
        String(value || "").toLowerCase().includes(q),
      ),
    );
  }, [rows, keyword]);

  const openEdit = (record: any) => {
    setEditing(record);
    form.setFieldsValue({
      trang_thai: record.trang_thai,
      gio_vao: record.gio_vao_dau_tien,
      gio_ra: record.gio_ra_cuoi_cung,
      so_gio: record.so_gio_thuc_te,
      cong: record.gia_tri_ngay_cong,
      di_muon: record.so_phut_di_muon || 0,
      ve_som: record.so_phut_ve_som || 0,
      ot: record.so_gio_ot_thuc_te || 0,
    });
  };

  const submitEdit = async (values: any) => {
    if (!editing) return;
    setSaving(true);
    try {
      await AttendanceAPI.adjustNgayCong(editing.id_ngay_cong, {
        trang_thai: values.trang_thai,
        gio_vao_dau_tien: values.gio_vao,
        gio_ra_cuoi_cung: values.gio_ra,
        so_gio_thuc_te: values.so_gio,
        gia_tri_ngay_cong: values.cong,
        so_phut_di_muon: values.di_muon,
        so_phut_ve_som: values.ve_som,
        so_gio_ot_thuc_te: values.ot,
        ly_do: values.ly_do,
      });
      messageApi.success("Đã lưu điều chỉnh ngày công");
      setEditing(null);
      form.resetFields();
      await load();
    } catch (error) {
      messageApi.error(getApiErrorMessage(error, "Không lưu được điều chỉnh"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      {contextHolder}
      <Space direction="vertical" size={14} style={{ width: "100%" }}>
        <Row gutter={[12, 12]}>
          <Col xs={24} md={8}>
            <Input
              allowClear
              prefix={<SearchOutlined />}
              placeholder="Tìm theo tên/CCCD/phòng ban"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </Col>
          <Col xs={24} md={10}>
            <DatePicker.RangePicker
              style={{ width: "100%" }}
              format="DD/MM/YYYY"
              value={dateRange as any}
              onChange={(values) => setDateRange(values as any)}
            />
          </Col>
          <Col xs={24} md={6}>
            <Button icon={<ReloadOutlined />} onClick={load} loading={loading}>
              Tải lại
            </Button>
          </Col>
        </Row>

        <Table
          rowKey="id_ngay_cong"
          loading={loading}
          dataSource={filtered}
          scroll={{ x: 1300 }}
          pagination={{ pageSize: 15, showSizeChanger: true, showTotal: (t) => `Tổng ${t} bản ghi` }}
          locale={{ emptyText: <Empty description="Không có bản ghi ngày công phù hợp" /> }}
          columns={[
            { title: "Nhân viên", dataIndex: "ten_nhan_vien", width: 200, render: (v, r: any) => v || r.cccd_nv },
            { title: "Phòng ban", dataIndex: "ten_phong_ban", width: 140, render: (v) => v || "--" },
            { title: "Ngày", dataIndex: "ngay", width: 120, render: dateText },
            { title: "Ca", dataIndex: "ma_ca", width: 90, render: (v) => v || "--" },
            { title: "Giờ vào", dataIndex: "gio_vao_dau_tien", width: 100, render: (v) => v || "--" },
            { title: "Giờ ra", dataIndex: "gio_ra_cuoi_cung", width: 100, render: (v) => v || "--" },
            { title: "Giờ làm", dataIndex: "so_gio_thuc_te", width: 90, align: "center" },
            { title: "Công", dataIndex: "gia_tri_ngay_cong", width: 90, align: "center" },
            { title: "Muộn (phút)", dataIndex: "so_phut_di_muon", width: 100, align: "center" },
            { title: "Sớm (phút)", dataIndex: "so_phut_ve_som", width: 100, align: "center" },
            { title: "OT", dataIndex: "so_gio_ot_thuc_te", width: 80, align: "center" },
            {
              title: "Trạng thái",
              dataIndex: "trang_thai",
              width: 160,
              render: (v) => <AttendanceStatusBadge kind="ngay-cong" value={v} />,
            },
            {
              title: "Thao tác",
              fixed: "right",
              width: 90,
              render: (_, record: any) => (
                <Button size="small" icon={<EditOutlined />} disabled={isClosed} onClick={() => openEdit(record)}>
                  Sửa
                </Button>
              ),
            },
          ]}
        />
      </Space>

      <Modal
        title="Điều chỉnh ngày công"
        open={Boolean(editing)}
        onCancel={() => setEditing(null)}
        footer={null}
        width={640}
      >
        <Form form={form} layout="vertical" onFinish={submitEdit}>
          <Alert type="warning" showIcon message="Mọi điều chỉnh phải có lý do để hệ thống lưu audit trail." style={{ marginBottom: 16 }} />
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="trang_thai" label="Trạng thái">
                <Select options={Object.entries(NGAY_CONG_LABEL).map(([value, label]) => ({ value, label }))} showSearch />
              </Form.Item>
            </Col>
            <Col span={6}><Form.Item name="gio_vao" label="Giờ vào"><Input placeholder="08:00" /></Form.Item></Col>
            <Col span={6}><Form.Item name="gio_ra" label="Giờ ra"><Input placeholder="17:00" /></Form.Item></Col>
            <Col span={6}><Form.Item name="so_gio" label="Giờ làm"><InputNumber min={0} step={0.5} style={{ width: "100%" }} /></Form.Item></Col>
            <Col span={6}><Form.Item name="cong" label="Ngày công"><InputNumber min={0} max={1} step={0.5} style={{ width: "100%" }} /></Form.Item></Col>
            <Col span={6}><Form.Item name="di_muon" label="Phút muộn"><InputNumber min={0} style={{ width: "100%" }} /></Form.Item></Col>
            <Col span={6}><Form.Item name="ve_som" label="Phút sớm"><InputNumber min={0} style={{ width: "100%" }} /></Form.Item></Col>
            <Col span={24}><Form.Item name="ly_do" label="Lý do điều chỉnh" rules={[{ required: true, message: "Nhập lý do điều chỉnh" }]}><TextArea rows={3} /></Form.Item></Col>
          </Row>
          <Space style={{ width: "100%", justifyContent: "flex-end" }}>
            <Button onClick={() => setEditing(null)}>Hủy</Button>
            <Button type="primary" htmlType="submit" loading={saving}>Lưu điều chỉnh</Button>
          </Space>
        </Form>
      </Modal>
    </div>
  );
}

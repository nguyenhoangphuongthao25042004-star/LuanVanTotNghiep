import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  Empty,
  Form,
  Input,
  InputNumber,
  Modal,
  Row,
  Select,
  Space,
  Table,
  Tabs,
  Typography,
  message,
} from "antd";
import { CheckOutlined, CloseOutlined, EditOutlined, ReloadOutlined, SearchOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { AttendanceAPI } from "../../../services/api.chamcong";
import { toArray } from "../../../utils/apiNormalize";
import { getApiErrorMessage } from "../../../utils/apiError";
import { AttendanceStatusBadge, NGAY_CONG_LABEL } from "../../../components/attendance/statusMaps";
import type { KyCong } from "./AttendanceManagementPage";

const { Title, Text } = Typography;
const fmtDate = (value?: string) => (value ? dayjs(value).format("DD/MM/YYYY") : "--");
const fmtDateTime = (value?: string) => (value ? dayjs(value).format("DD/MM/YYYY HH:mm") : "--");
const periodLabel = (period?: KyCong) => (period ? `tháng ${period.thang}/${period.nam}` : "tháng --/----");
const hoursBetween = (start?: string, end?: string) => {
  if (!start || !end) return undefined;
  const [startHour, startMinute] = start.split(":").map(Number);
  const [endHour, endMinute] = end.split(":").map(Number);
  return Math.max(0, (endHour * 60 + endMinute - startHour * 60 - startMinute) / 60);
};

interface Props {
  period?: KyCong;
}

function RequestsPanel({ period }: Props) {
  const [messageApi, contextHolder] = message.useMessage();
  const [items, setItems] = useState<any[]>([]);
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState<string>();
  const [deciding, setDeciding] = useState<{ record: any; decision: "RESOLVED" | "REJECTED" } | null>(null);
  const [decisionForm] = Form.useForm();
  const [adjusting, setAdjusting] = useState<any>();
  const [adjustForm] = Form.useForm();

  const filteredItems = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) =>
      [item.id_don_bo_sung_cong, item.cccd_nv, item.nhan_vien?.ho_ten, item.loai_loi, item.ly_do, item.trang_thai].some(
        (v) => String(v || "").toLowerCase().includes(q),
      ),
    );
  }, [items, keyword]);

  const stats = useMemo(
    () => ({
      pending: items.filter((item) => item.trang_thai === "PENDING").length,
      approved: items.filter((item) => item.trang_thai === "APPROVED").length,
      rejected: items.filter((item) => item.trang_thai === "REJECTED").length,
      applied: items.filter((item) => item.trang_thai === "HR_ADJUSTED").length,
    }),
    [items],
  );

  const loadItems = async () => {
    if (!period?.id_ky_cong) {
      setItems([]);
      return;
    }
    setLoading(true);
    try {
      const res = await AttendanceAPI.getHrDonBoSungCong({ id_ky_cong: period.id_ky_cong });
      setItems(toArray(res));
    } catch (error) {
      messageApi.error(getApiErrorMessage(error, "Không tải được đơn bổ sung công"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadItems();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period?.id_ky_cong]);

  const openDecision = (record: any, decision: "RESOLVED" | "REJECTED") => {
    decisionForm.resetFields();
    setDeciding({ record, decision });
  };

  const submitDecision = async (values: any) => {
    if (!deciding) return;
    setSavingId(deciding.record.id_don_bo_sung_cong);
    try {
      await AttendanceAPI.resolveNgoaiLe(deciding.record.id_don_bo_sung_cong, {
        trang_thai: deciding.decision,
        phan_hoi: values.phan_hoi,
      });
      messageApi.success(deciding.decision === "RESOLVED" ? "Đã duyệt yêu cầu" : "Đã từ chối yêu cầu");
      setDeciding(null);
      await loadItems();
    } catch (error) {
      messageApi.error(getApiErrorMessage(error, "Không xử lý được yêu cầu"));
    } finally {
      setSavingId(undefined);
    }
  };

  const openAdjustment = async (record: any) => {
    setSavingId(record.id_don_bo_sung_cong);
    try {
      const date = String(record.ngay).slice(0, 10);
      const res = await AttendanceAPI.getHrNgayCong({
        id_ky_cong: record.id_ky_cong || period?.id_ky_cong,
        cccd_nv: record.cccd_nv,
        tu_ngay: date,
        den_ngay: date,
      });
      const workday = toArray(res)[0];
      if (!workday) {
        messageApi.error("Chưa có dòng ngày công tương ứng để HR điều chỉnh");
        return;
      }
      const proposedCheckIn = record.gio_vao_de_xuat || workday.gio_vao_dau_tien;
      const proposedCheckOut = record.gio_ra_de_xuat || workday.gio_ra_cuoi_cung;
      setAdjusting({ ...record, id_ngay_cong: workday.id_ngay_cong, workday });
      adjustForm.setFieldsValue({
        trang_thai: record.trang_thai_de_xuat || (record.loai_loi === "CONG_TAC_NGOAI" ? "CONG_TAC" : workday.trang_thai),
        gio_vao_dau_tien: proposedCheckIn,
        gio_ra_cuoi_cung: proposedCheckOut,
        so_gio_thuc_te: hoursBetween(proposedCheckIn, proposedCheckOut) ?? Number(workday.so_gio_thuc_te || 0),
        gia_tri_ngay_cong:
          record.gia_tri_ngay_cong_de_xuat !== null && record.gia_tri_ngay_cong_de_xuat !== undefined
            ? Number(record.gia_tri_ngay_cong_de_xuat)
            : Number(workday.gia_tri_ngay_cong || 0),
        so_gio_ot_thuc_te:
          record.so_gio_ot_de_xuat !== null && record.so_gio_ot_de_xuat !== undefined
            ? Number(record.so_gio_ot_de_xuat)
            : Number(workday.so_gio_ot_thuc_te || 0),
        ghi_chu: workday.ghi_chu,
        phan_hoi_hr: `HR áp dụng đơn ${record.id_don_bo_sung_cong}: ${record.ly_do}`,
      });
    } catch (error) {
      messageApi.error(getApiErrorMessage(error, "Không tải được ngày công cần điều chỉnh"));
    } finally {
      setSavingId(undefined);
    }
  };

  const saveAdjustment = async () => {
    const values = await adjustForm.validateFields();
    setSavingId(adjusting.id_don_bo_sung_cong);
    try {
      await AttendanceAPI.adjustNgayCong(adjusting.id_ngay_cong, {
        trang_thai: values.trang_thai,
        gio_vao_dau_tien: values.gio_vao_dau_tien,
        gio_ra_cuoi_cung: values.gio_ra_cuoi_cung,
        so_gio_thuc_te: values.so_gio_thuc_te,
        gia_tri_ngay_cong: values.gia_tri_ngay_cong,
        so_gio_ot_thuc_te: values.so_gio_ot_thuc_te,
        ghi_chu: values.ghi_chu,
        id_don_bo_sung_cong: adjusting.id_don_bo_sung_cong,
        phan_hoi_hr: values.phan_hoi_hr,
        ly_do: values.phan_hoi_hr,
        loai_dieu_chinh: `HR_${adjusting.loai_loi}`,
      });
      messageApi.success("Đã áp dụng điều chỉnh và tính lại bảng công tháng");
      setAdjusting(undefined);
      adjustForm.resetFields();
      await loadItems();
    } catch (error) {
      messageApi.error(getApiErrorMessage(error, "Không áp dụng được điều chỉnh công"));
    } finally {
      setSavingId(undefined);
    }
  };

  return (
    <div>
      {contextHolder}
      <Space direction="vertical" size={16} style={{ width: "100%" }}>
        <Row gutter={[16, 16]} align="middle" justify="space-between">
          <Col>
            <Title level={5} style={{ margin: 0 }}>
              Yêu cầu bổ sung công {periodLabel(period)}
            </Title>
            <Text type="secondary">HR duyệt/từ chối trực tiếp, hoặc đối chiếu minh chứng rồi áp dụng vào ngày công.</Text>
          </Col>
          <Col>
            <Space wrap>
              <Input prefix={<SearchOutlined />} placeholder="Tìm nhân viên/yêu cầu" value={keyword} onChange={(e) => setKeyword(e.target.value)} />
              <Button icon={<ReloadOutlined />} onClick={loadItems} loading={loading}>Tải lại</Button>
            </Space>
          </Col>
        </Row>

        <Row gutter={[16, 16]}>
          <Col xs={12} md={6}><Card size="small"><Title level={4} style={{ margin: 0 }}>{stats.pending}</Title><Text type="secondary">Chờ duyệt</Text></Card></Col>
          <Col xs={12} md={6}><Card size="small"><Title level={4} style={{ margin: 0 }}>{stats.approved}</Title><Text type="secondary">Đã duyệt - chờ áp dụng</Text></Card></Col>
          <Col xs={12} md={6}><Card size="small"><Title level={4} style={{ margin: 0 }}>{stats.applied}</Title><Text type="secondary">Đã áp dụng</Text></Card></Col>
          <Col xs={12} md={6}><Card size="small"><Title level={4} style={{ margin: 0 }}>{stats.rejected}</Title><Text type="secondary">Từ chối</Text></Card></Col>
        </Row>

        <Table
          rowKey="id_don_bo_sung_cong"
          loading={loading}
          dataSource={filteredItems}
          scroll={{ x: 1300 }}
          locale={{ emptyText: <Empty description="Không có yêu cầu bổ sung công trong tháng này" /> }}
          columns={[
            { title: "Mã yêu cầu", dataIndex: "id_don_bo_sung_cong", fixed: "left", width: 150 },
            {
              title: "Nhân viên",
              width: 200,
              render: (_, r: any) => (
                <Space direction="vertical" size={0}>
                  <Text strong>{r.nhan_vien?.ho_ten || r.cccd_nv}</Text>
                  <Text type="secondary">{r.cccd_nv}</Text>
                </Space>
              ),
            },
            { title: "Ngày thiếu log", dataIndex: "ngay", width: 130, render: fmtDate },
            { title: "Loại lỗi", dataIndex: "loai_loi", width: 150 },
            { title: "Giờ đề xuất", width: 150, render: (_, r: any) => [r.gio_vao_de_xuat, r.gio_ra_de_xuat].filter(Boolean).join(" - ") || "--" },
            { title: "Lý do", dataIndex: "ly_do", ellipsis: true },
            { title: "Trạng thái", dataIndex: "trang_thai", width: 170, render: (v) => <AttendanceStatusBadge kind="don-bo-sung" value={v} /> },
            { title: "Phản hồi", dataIndex: "phan_hoi", ellipsis: true },
            {
              title: "Thao tác",
              fixed: "right",
              width: 260,
              render: (_, r: any) =>
                r.trang_thai === "PENDING" ? (
                  <Space>
                    <Button size="small" type="primary" icon={<CheckOutlined />} loading={savingId === r.id_don_bo_sung_cong} onClick={() => openDecision(r, "RESOLVED")}>
                      Duyệt
                    </Button>
                    <Button size="small" danger icon={<CloseOutlined />} loading={savingId === r.id_don_bo_sung_cong} onClick={() => openDecision(r, "REJECTED")}>
                      Từ chối
                    </Button>
                  </Space>
                ) : r.trang_thai === "APPROVED" ? (
                  <Button size="small" icon={<EditOutlined />} loading={savingId === r.id_don_bo_sung_cong} onClick={() => openAdjustment(r)}>
                    Xem và áp dụng
                  </Button>
                ) : (
                  <Text type="secondary">--</Text>
                ),
            },
          ]}
        />
      </Space>

      <Modal
        title={deciding?.decision === "RESOLVED" ? "Duyệt yêu cầu bổ sung công" : "Từ chối yêu cầu bổ sung công"}
        open={Boolean(deciding)}
        onCancel={() => setDeciding(null)}
        onOk={() => decisionForm.submit()}
        okText={deciding?.decision === "RESOLVED" ? "Duyệt" : "Từ chối"}
        okButtonProps={{ danger: deciding?.decision === "REJECTED" }}
        confirmLoading={Boolean(savingId)}
      >
        <Form form={decisionForm} layout="vertical" onFinish={submitDecision}>
          <Form.Item name="phan_hoi" label="Phản hồi" rules={[{ required: true, message: "Nhập phản hồi cho nhân viên" }]}>
            <Input.TextArea rows={3} placeholder="Giải thích quyết định" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="HR xem và áp dụng điều chỉnh công"
        open={Boolean(adjusting)}
        onCancel={() => setAdjusting(undefined)}
        onOk={saveAdjustment}
        okText="Áp dụng và tính lại công"
        confirmLoading={savingId === adjusting?.id_don_bo_sung_cong}
        width={720}
      >
        <Alert
          showIcon
          type="info"
          message={`${adjusting?.nhan_vien?.ho_ten || adjusting?.cccd_nv || ""} - ${fmtDate(adjusting?.ngay)} - ${adjusting?.loai_loi || ""}`}
          description={`Đề xuất: ${adjusting?.gio_vao_de_xuat || "--"} - ${adjusting?.gio_ra_de_xuat || "--"}, ${adjusting?.gia_tri_ngay_cong_de_xuat ?? "--"} công, ${adjusting?.so_gio_ot_de_xuat ?? "--"} giờ OT.`}
          style={{ marginBottom: 16 }}
        />
        <Form form={adjustForm} layout="vertical">
          <Row gutter={12}>
            <Col xs={24} md={12}>
              <Form.Item name="trang_thai" label="Trạng thái ngày công" rules={[{ required: true, message: "Chọn trạng thái" }]}>
                <Select
                  options={["DI_LAM", "DI_MUON", "VE_SOM", "CONG_TAC", "WFH", "NGHI_HUONG_LUONG", "NGHI_KHONG_LUONG", "KHONG_TINH_CONG"].map(
                    (value) => ({ value, label: NGAY_CONG_LABEL[value] || value }),
                  )}
                />
              </Form.Item>
            </Col>
            <Col xs={12} md={6}><Form.Item name="gio_vao_dau_tien" label="Giờ vào"><Input placeholder="08:00" /></Form.Item></Col>
            <Col xs={12} md={6}><Form.Item name="gio_ra_cuoi_cung" label="Giờ ra"><Input placeholder="17:00" /></Form.Item></Col>
            <Col xs={24} md={8}><Form.Item name="so_gio_thuc_te" label="Giờ thực tế" rules={[{ required: true, message: "Nhập số giờ thực tế" }]}><InputNumber min={0} max={24} step={0.5} style={{ width: "100%" }} /></Form.Item></Col>
            <Col xs={24} md={8}><Form.Item name="gia_tri_ngay_cong" label="Số công" rules={[{ required: true, message: "Nhập số công" }]}><InputNumber min={0} max={1} step={0.5} style={{ width: "100%" }} /></Form.Item></Col>
            <Col xs={24} md={8}><Form.Item name="so_gio_ot_thuc_te" label="Giờ OT thực tế" rules={[{ required: true, message: "Nhập số giờ OT" }]}><InputNumber min={0} max={24} step={0.5} style={{ width: "100%" }} /></Form.Item></Col>
            <Col span={24}><Form.Item name="ghi_chu" label="Ghi chú ngày công"><Input.TextArea rows={2} /></Form.Item></Col>
          </Row>
          <Form.Item name="phan_hoi_hr" label="Ghi chú HR" rules={[{ required: true, message: "Nhập ghi chú xử lý" }]}>
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

function HistoryPanel({ period }: { period?: KyCong }) {
  const [messageApi, contextHolder] = message.useMessage();
  const [keyword, setKeyword] = useState("");
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await AttendanceAPI.getAdjustmentHistory({ cccd_nv: keyword.trim() || undefined });
      const data = toArray(res);
      setRows(
        period
          ? data.filter((item: any) => item.ngay_cong?.id_ky_cong === period.id_ky_cong || !item.ngay_cong)
          : data,
      );
    } catch (error) {
      messageApi.error(getApiErrorMessage(error, "Không tải được lịch sử điều chỉnh"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period?.id_ky_cong]);

  return (
    <div>
      {contextHolder}
      <Space direction="vertical" size={14} style={{ width: "100%" }}>
        <Space>
          <Input allowClear prefix={<SearchOutlined />} placeholder="Lọc theo CCCD nhân viên" value={keyword} onChange={(e) => setKeyword(e.target.value)} onPressEnter={load} />
          <Button icon={<ReloadOutlined />} onClick={load} loading={loading}>Tải lại</Button>
        </Space>
        <Table
          rowKey="id_lich_su"
          loading={loading}
          dataSource={rows}
          scroll={{ x: 1000 }}
          pagination={{ pageSize: 10 }}
          locale={{ emptyText: <Empty description="Chưa có lịch sử điều chỉnh" /> }}
          columns={[
            { title: "Nhân viên", dataIndex: "cccd_nv", width: 140, render: (v, r: any) => r.nhan_vien?.ho_ten || v },
            { title: "Loại điều chỉnh", dataIndex: "loai_dieu_chinh", width: 160 },
            { title: "Người điều chỉnh", dataIndex: "cccd_nguoi_dieu_chinh", width: 150, render: (v, r: any) => r.nguoi_dieu_chinh?.ho_ten || v || "--" },
            { title: "Lý do", dataIndex: "ly_do", ellipsis: true },
            { title: "Thời gian", dataIndex: "thoi_gian_dieu_chinh", width: 170, render: fmtDateTime },
          ]}
        />
      </Space>
    </div>
  );
}

export default function AttendanceAdjustmentTab({ period }: Props) {
  return (
    <Tabs
      items={[
        { key: "requests", label: "Yêu cầu bổ sung công", children: <RequestsPanel period={period} /> },
        { key: "history", label: "Lịch sử điều chỉnh", children: <HistoryPanel period={period} /> },
      ]}
    />
  );
}

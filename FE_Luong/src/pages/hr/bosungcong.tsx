import { EditOutlined, ReloadOutlined, SearchOutlined } from "@ant-design/icons";
import { Alert, Button, Card, Col, Empty, Form, Input, InputNumber, Modal, Row, Select, Space, Table, Tag, Typography, message } from "antd";
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import { useTheme } from "../../context/giaodiencontext";
import { AttendanceAPI } from "../../services/api.chamcong";

const { Title, Text } = Typography;

const statusColor: Record<string, string> = {
  PENDING: "gold",
  APPROVED: "green",
  HR_ADJUSTED: "purple",
  REJECTED: "red",
};

const fmtDate = (value?: string) => value ? dayjs(value).format("DD/MM/YYYY") : "--";
const periodLabel = (period?: any) => period ? `tháng ${period.thang}/${period.nam}` : "tháng --/----";
const hoursBetween = (start?: string, end?: string) => {
  if (!start || !end) return undefined;
  const [startHour, startMinute] = start.split(":").map(Number);
  const [endHour, endMinute] = end.split(":").map(Number);
  return Math.max(0, (endHour * 60 + endMinute - startHour * 60 - startMinute) / 60);
};

export default function HRBoSungCongPage() {
  const { isDark } = useTheme();
  const [periods, setPeriods] = useState<any[]>([]);
  const [items, setItems] = useState<any[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState<string>();
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState<string>();
  const [adjusting, setAdjusting] = useState<any>();
  const [adjustForm] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#111827" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
    text: isDark ? "#f8fafc" : "#0f172a",
    sub: isDark ? "#94a3b8" : "#64748b",
  };

  const currentPeriod = periods.find((item) => item.id_ky_cong === selectedPeriod);
  const filteredItems = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) =>
      [item.id_don_bo_sung_cong, item.cccd_nv, item.nhan_vien?.ho_ten, item.loai_loi, item.ly_do, item.trang_thai]
        .some((v) => String(v || "").toLowerCase().includes(q)),
    );
  }, [items, keyword]);

  const stats = useMemo(() => ({
    waitingManager: items.filter((item) => item.trang_thai === "PENDING").length,
    waitingHr: items.filter((item) => item.trang_thai === "APPROVED").length,
    rejected: items.filter((item) => item.trang_thai === "REJECTED").length,
  }), [items]);

  const loadPeriods = async () => {
    try {
      const res = await AttendanceAPI.listKyCong();
      const data = res.data?.data || [];
      setPeriods(data);
      setSelectedPeriod((current) => current || data.find((item: any) => item.trang_thai === "OPEN")?.id_ky_cong || data[0]?.id_ky_cong);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tải được kỳ công");
    }
  };

  const loadItems = async () => {
    if (!selectedPeriod) return;
    setLoading(true);
    try {
      const res = await AttendanceAPI.getHrDonBoSungCong({ id_ky_cong: selectedPeriod });
      setItems(res.data?.data || []);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tải được đơn bổ sung công");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadPeriods();
  }, []);

  useEffect(() => {
    void loadItems();
  }, [selectedPeriod]);

  const openAdjustment = async (record: any) => {
    setSavingId(record.id_don_bo_sung_cong);
    try {
      const date = String(record.ngay).slice(0, 10);
      const res = await AttendanceAPI.getHrNgayCong({
        id_ky_cong: record.id_ky_cong || selectedPeriod,
        cccd_nv: record.cccd_nv,
        tu_ngay: date,
        den_ngay: date,
      });
      const workday = (res.data?.data || [])[0];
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
        gia_tri_ngay_cong: record.gia_tri_ngay_cong_de_xuat !== null && record.gia_tri_ngay_cong_de_xuat !== undefined
          ? Number(record.gia_tri_ngay_cong_de_xuat)
          : Number(workday.gia_tri_ngay_cong || 0),
        so_gio_ot_thuc_te: record.so_gio_ot_de_xuat !== null && record.so_gio_ot_de_xuat !== undefined
          ? Number(record.so_gio_ot_de_xuat)
          : Number(workday.so_gio_ot_thuc_te || 0),
        ghi_chu: workday.ghi_chu,
        phan_hoi_hr: `HR áp dụng đơn ${record.id_don_bo_sung_cong}: ${record.ly_do}`,
      });
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tải được ngày công cần điều chỉnh");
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
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không áp dụng được điều chỉnh công");
    } finally {
      setSavingId(undefined);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      {contextHolder}
      <Space direction="vertical" size={16} style={{ width: "100%" }}>
        <Card style={{ borderRadius: 8, borderColor: colors.border, background: colors.card }}>
          <Row gutter={[16, 16]} align="middle" justify="space-between">
            <Col>
              <Title level={3} style={{ margin: 0, color: colors.text }}>Yêu cầu bổ sung công {periodLabel(currentPeriod)}</Title>
              <Text style={{ color: colors.sub }}>Trưởng phòng duyệt trước. HR đối chiếu giờ, số công, OT và minh chứng rồi áp dụng trực tiếp vào ngày công.</Text>
            </Col>
            <Col>
              <Space wrap>
                <Select
                  style={{ width: 230 }}
                  value={selectedPeriod}
                  placeholder="Chọn tháng"
                  onChange={setSelectedPeriod}
                  options={periods.map((item) => ({ value: item.id_ky_cong, label: `Tháng ${item.thang}/${item.nam} - ${item.trang_thai}` }))}
                />
                <Input prefix={<SearchOutlined />} placeholder="Tìm nhân viên/yêu cầu" value={keyword} onChange={(e) => setKeyword(e.target.value)} />
                <Button icon={<ReloadOutlined />} onClick={loadItems}>Tải lại</Button>
              </Space>
            </Col>
          </Row>
        </Card>

        <Alert
          showIcon
          type={stats.waitingManager ? "warning" : "info"}
          message={stats.waitingManager ? "Còn yêu cầu chờ trưởng phòng xử lý" : "HR có thể xem xét yêu cầu đã được trưởng phòng duyệt"}
          description={`${stats.waitingManager} yêu cầu PENDING · ${stats.waitingHr} yêu cầu đã APPROVED cần tính lại bảng công · ${stats.rejected} yêu cầu bị từ chối.`}
        />

        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}><Card style={{ borderRadius: 8 }}><Title level={3}>{stats.waitingManager}</Title><Text>Chờ trưởng phòng</Text></Card></Col>
          <Col xs={24} md={8}><Card style={{ borderRadius: 8 }}><Title level={3}>{stats.waitingHr}</Title><Text>HR xem lại</Text></Card></Col>
          <Col xs={24} md={8}><Card style={{ borderRadius: 8 }}><Title level={3}>{stats.rejected}</Title><Text>Từ chối</Text></Card></Col>
        </Row>

        <Card title={`Danh sách yêu cầu bổ sung công ${periodLabel(currentPeriod)}`} style={{ borderRadius: 8, background: colors.card, borderColor: colors.border }}>
          <Table
            rowKey="id_don_bo_sung_cong"
            loading={loading}
            dataSource={filteredItems}
            scroll={{ x: 1100 }}
            locale={{ emptyText: <Empty description="Không có yêu cầu bổ sung công trong tháng này" /> }}
            columns={[
              { title: "Mã yêu cầu", dataIndex: "id_don_bo_sung_cong", fixed: "left", width: 150 },
              { title: "Nhân viên", width: 220, render: (_, r) => <Space direction="vertical" size={0}><Text strong>{r.nhan_vien?.ho_ten || r.cccd_nv}</Text><Text type="secondary">{r.cccd_nv}</Text></Space> },
              { title: "Ngày thiếu log", dataIndex: "ngay", width: 130, render: fmtDate },
              { title: "Loại lỗi", dataIndex: "loai_loi", width: 150, render: (v) => <Tag color="red">{v}</Tag> },
              { title: "Giờ đề xuất", width: 150, render: (_, r) => [r.gio_vao_de_xuat, r.gio_ra_de_xuat].filter(Boolean).join(" - ") || r.gio_de_xuat || "--" },
              { title: "Công đề xuất", dataIndex: "gia_tri_ngay_cong_de_xuat", width: 110, render: (v) => v ?? "--" },
              { title: "OT đề xuất", dataIndex: "so_gio_ot_de_xuat", width: 110, render: (v) => v ? `${v} giờ` : "--" },
              { title: "Lý do", dataIndex: "ly_do", ellipsis: true },
              { title: "Trạng thái", dataIndex: "trang_thai", width: 140, render: (v) => <Tag color={statusColor[v]}>{v === "PENDING" ? "Chờ trưởng phòng" : v}</Tag> },
              { title: "Phản hồi", dataIndex: "phan_hoi", ellipsis: true },
              { title: "Phản hồi HR", dataIndex: "phan_hoi_hr", ellipsis: true },
              {
                title: "HR",
                fixed: "right",
                width: 190,
                render: (_, r) => (
                  <Button
                    icon={<EditOutlined />}
                    disabled={r.trang_thai !== "APPROVED" || currentPeriod?.trang_thai !== "OPEN"}
                    loading={savingId === r.id_don_bo_sung_cong}
                    onClick={() => openAdjustment(r)}
                  >
                    Xem và áp dụng
                  </Button>
                ),
              },
            ]}
          />
        </Card>
      </Space>
      <Modal
        title="HR xem và áp dụng điều chỉnh công"
        open={Boolean(adjusting)}
        onCancel={() => setAdjusting(undefined)}
        onOk={saveAdjustment}
        okText="Áp dụng và tính lại công"
        confirmLoading={savingId === adjusting?.id_don_bo_sung_cong}
      >
        <Alert
          showIcon
          type="info"
          message={`${adjusting?.nhan_vien?.ho_ten || adjusting?.cccd_nv || ""} - ${fmtDate(adjusting?.ngay)} - ${adjusting?.loai_loi || ""}`}
          description={`Đề xuất: ${adjusting?.gio_vao_de_xuat || "--"} - ${adjusting?.gio_ra_de_xuat || "--"}, ${adjusting?.gia_tri_ngay_cong_de_xuat ?? "--"} công, ${adjusting?.so_gio_ot_de_xuat ?? "--"} giờ OT. HR kiểm tra minh chứng trước khi áp dụng.`}
          style={{ marginBottom: 16 }}
        />
        <Row gutter={12} style={{ marginBottom: 16 }}>
          <Col xs={24} md={12}>
            <Card size="small" title="Ngày công hiện tại">
              <Text>Giờ: {adjusting?.workday?.gio_vao_dau_tien || "--"} - {adjusting?.workday?.gio_ra_cuoi_cung || "--"}</Text><br />
              <Text>Công: {adjusting?.workday?.gia_tri_ngay_cong ?? "--"} · OT: {adjusting?.workday?.so_gio_ot_thuc_te ?? 0}h</Text>
            </Card>
          </Col>
          <Col xs={24} md={12}>
            <Card size="small" title="Nhân viên đề xuất">
              <Text>Giờ: {adjusting?.gio_vao_de_xuat || "--"} - {adjusting?.gio_ra_de_xuat || "--"}</Text><br />
              <Text>Công: {adjusting?.gia_tri_ngay_cong_de_xuat ?? "--"} · OT: {adjusting?.so_gio_ot_de_xuat ?? "--"}h</Text><br />
              {adjusting?.tep_dinh_kem && <a href={adjusting.tep_dinh_kem} target="_blank" rel="noreferrer">Mở minh chứng</a>}
            </Card>
          </Col>
        </Row>
        <Form form={adjustForm} layout="vertical">
          <Row gutter={12}>
            <Col xs={24} md={12}>
              <Form.Item name="trang_thai" label="Trạng thái ngày công" rules={[{ required: true, message: "Chọn trạng thái" }]}>
                <Select options={["DI_LAM", "DI_MUON", "VE_SOM", "CONG_TAC", "NGHI_HUONG_LUONG", "NGHI_KHONG_LUONG", "KHONG_TINH_CONG"].map((value) => ({ value, label: value }))} />
              </Form.Item>
            </Col>
            <Col xs={12} md={6}><Form.Item name="gio_vao_dau_tien" label="Giờ vào"><Input placeholder="08:00" /></Form.Item></Col>
            <Col xs={12} md={6}><Form.Item name="gio_ra_cuoi_cung" label="Giờ ra"><Input placeholder="17:00" /></Form.Item></Col>
            <Col xs={24} md={8}><Form.Item name="so_gio_thuc_te" label="Giờ thực tế" rules={[{ required: true, message: "Nhập số giờ thực tế" }]}><InputNumber min={0} max={24} step={0.5} addonAfter="giờ" style={{ width: "100%" }} /></Form.Item></Col>
            <Col xs={24} md={8}><Form.Item name="gia_tri_ngay_cong" label="Số công" rules={[{ required: true, message: "Nhập số công" }]}><InputNumber min={0} max={1} step={0.5} addonAfter="công" style={{ width: "100%" }} /></Form.Item></Col>
            <Col xs={24} md={8}>
          <Form.Item name="so_gio_ot_thuc_te" label="Số giờ OT thực tế" rules={[{ required: true, message: "Nhập số giờ OT thực tế" }]}>
            <InputNumber min={0} max={24} step={0.5} addonAfter="giờ" style={{ width: "100%" }} />
          </Form.Item>
            </Col>
            <Col span={24}><Form.Item name="ghi_chu" label="Ghi chú ngày công"><Input.TextArea rows={2} /></Form.Item></Col>
          </Row>
          <Form.Item name="phan_hoi_hr" label="Ghi chú HR" rules={[{ required: true, message: "Nhập ghi chú xử lý" }]}>
            <Input.TextArea rows={4} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

import {
  Alert,
  Button,
  Card,
  Col,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Row,
  Select,
  Space,
  Table,
  Tabs,
  Tag,
  TimePicker,
  Typography,
  notification,
} from "antd";
import { ClockCircleOutlined, FormOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import { useTheme } from "../../context/giaodiencontext";
import { AttendanceAPI } from "../../services/api.chamcong";

const { Title, Text } = Typography;

const amendmentTypes = [
  ["THIEU_CHECK_IN", "Thiếu check-in"],
  ["THIEU_CHECK_OUT", "Thiếu check-out"],
  ["SAI_GIO", "Sai giờ vào/ra"],
  ["SAI_SO_CONG", "Sai số công"],
  ["SAI_OT", "Bổ sung giờ OT thực tế"],
  ["CONG_TAC_NGOAI", "Công tác ngoài"],
  ["LOI_THIET_BI", "Lỗi thiết bị chấm công"],
  ["DIEU_CHINH_CONG", "Điều chỉnh công khác"],
];

const otLabels: Record<string, string> = {
  NGAY_THUONG: "Ngày thường",
  NGAY_NGHI: "Ngày nghỉ",
  NGAY_LE: "Ngày lễ",
  BAN_DEM: "Ban đêm",
};
const otStatus: Record<string, { label: string; color: string }> = {
  PENDING: { label: "Chờ duyệt", color: "gold" },
  APPROVED: { label: "Đã duyệt", color: "green" },
  REJECTED: { label: "Từ chối", color: "red" },
};
const closingDateLabel = (period?: any) => {
  if (!period?.ngay_chot_cong || !period?.thang || !period?.nam) return "--";
  return dayjs(`${period.nam}-${String(period.thang).padStart(2, "0")}-${String(period.ngay_chot_cong).padStart(2, "0")}`).format("DD/MM/YYYY");
};

export default function EmployeeAttendanceRequestPage() {
  const { isDark } = useTheme();
  const [otForm] = Form.useForm();
  const [amendmentForm] = Form.useForm();
  const [saving, setSaving] = useState(false);
  const [otConfigs, setOtConfigs] = useState<any[]>([]);
  const [periods, setPeriods] = useState<any[]>([]);
  const [myOtItems, setMyOtItems] = useState<any[]>([]);
  const [loadingOt, setLoadingOt] = useState(false);
  const [notificationApi, contextHolder] = notification.useNotification();
  const selectedType = Form.useWatch("loai_loi", amendmentForm);

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#111827" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
    text: isDark ? "#f8fafc" : "#0f172a",
    sub: isDark ? "#94a3b8" : "#64748b",
  };

  const fetchMyOt = async () => {
    setLoadingOt(true);
    try {
      const res = await AttendanceAPI.getMyDonOt();
      setMyOtItems(res.data?.data || []);
    } catch (error: any) {
      notificationApi.error({ message: "Không tải được danh sách OT", description: error.response?.data?.message });
    } finally {
      setLoadingOt(false);
    }
  };

  useEffect(() => {
    Promise.all([AttendanceAPI.getOtConfigs(), AttendanceAPI.listKyCong(), AttendanceAPI.getMyDonOt()])
      .then(([configRes, periodRes, myOtRes]) => {
        setOtConfigs((configRes.data?.data || []).filter((item: any) => item.trang_thai !== "NGUNG_AP_DUNG"));
        setPeriods(periodRes.data?.data || []);
        setMyOtItems(myOtRes.data?.data || []);
      })
      .catch(() => {
        setOtConfigs([]);
        setPeriods([]);
      });
  }, []);

  const openPeriod = periods.find((item) => item.trang_thai === "OPEN");
  const disableNonOpenPeriod = (date: any) =>
    !openPeriod || date.month() + 1 !== Number(openPeriod.thang) || date.year() !== Number(openPeriod.nam);
  const disableOtDate = (date: any) =>
    !date || !openPeriod || !date.isAfter(dayjs(), "day") || date.month() + 1 !== Number(openPeriod.thang) || date.year() !== Number(openPeriod.nam);

  const otOptions = useMemo(() => {
    const configured = otConfigs.map((item) => ({
      value: item.loai_ot,
      label: `${otLabels[item.loai_ot] || item.ten_cau_hinh} - hệ số ${item.he_so}`,
    }));
    return configured.length ? configured : Object.entries(otLabels).map(([value, label]) => ({ value, label }));
  }, [otConfigs]);

  const submitOt = async (values: any) => {
    if (!openPeriod) {
      notificationApi.warning({ message: "Không thể gửi đăng ký OT", description: "Chỉ gửi OT khi có kỳ công đang OPEN. Kỳ đã CLOSED/LOCKED không nhận OT hoặc bổ sung công nữa." });
      return;
    }
    setSaving(true);
    try {
      await AttendanceAPI.createOt({
        ngay: values.ngay.format("YYYY-MM-DD"),
        loai_ot: values.loai_ot,
        gio_bat_dau: values.khung_gio[0].format("HH:mm"),
        gio_ket_thuc: values.khung_gio[1].format("HH:mm"),
        ly_do: values.ly_do,
      });
      notificationApi.success({
        message: "Đã gửi đăng ký OT",
        description: "Khi đơn được duyệt, hệ thống sẽ tự đối chiếu log chấm công trong khung giờ đăng ký và cập nhật giờ OT thực tế.",
      });
      otForm.resetFields();
      otForm.setFieldValue("ngay", dayjs().add(1, "day"));
      await fetchMyOt();
    } catch (error: any) {
      notificationApi.error({ message: "Không gửi được đơn OT", description: error.response?.data?.message });
    } finally {
      setSaving(false);
    }
  };

  const submitAmendment = async (values: any) => {
    if (!openPeriod) {
      notificationApi.warning({ message: "Không thể gửi yêu cầu bổ sung công", description: "Chỉ gửi bổ sung công khi có kỳ công đang OPEN. Sau khi CLOSED/LOCKED, bảng công chỉ còn xem." });
      return;
    }
    setSaving(true);
    try {
      await AttendanceAPI.createNgoaiLe({
        ngay: values.ngay.format("YYYY-MM-DD"),
        loai_loi: values.loai_loi,
        gio_vao_de_xuat: values.gio_vao_de_xuat?.format("HH:mm"),
        gio_ra_de_xuat: values.gio_ra_de_xuat?.format("HH:mm"),
        gia_tri_ngay_cong_de_xuat: values.gia_tri_ngay_cong_de_xuat,
        so_gio_ot_de_xuat: values.so_gio_ot_de_xuat,
        trang_thai_de_xuat: values.loai_loi === "CONG_TAC_NGOAI" ? "CONG_TAC" : values.trang_thai_de_xuat,
        tep_dinh_kem: values.tep_dinh_kem,
        ly_do: values.ly_do,
      });
      notificationApi.success({
        message: "Đã gửi yêu cầu bổ sung công",
        description: values.loai_loi === "SAI_OT" ? "HR sẽ đối chiếu và nhập số giờ OT thực tế trước khi tính công, tính lương." : "Yêu cầu đã được chuyển đến người xử lý.",
      });
      amendmentForm.resetFields();
    } catch (error: any) {
      notificationApi.error({ message: "Không gửi được yêu cầu", description: error.response?.data?.message });
    } finally {
      setSaving(false);
    }
  };

  const formCardStyle = { borderRadius: 12, borderColor: colors.border, background: colors.card };
  const needsCheckIn = ["THIEU_CHECK_IN", "SAI_GIO", "CONG_TAC_NGOAI", "LOI_THIET_BI", "DIEU_CHINH_CONG"].includes(selectedType);
  const needsCheckOut = ["THIEU_CHECK_OUT", "SAI_GIO", "CONG_TAC_NGOAI", "LOI_THIET_BI", "DIEU_CHINH_CONG"].includes(selectedType);
  const needsWorkValue = ["SAI_SO_CONG", "CONG_TAC_NGOAI", "DIEU_CHINH_CONG"].includes(selectedType);

  return (
    <div style={{ minHeight: "100vh", padding: 24, background: colors.page }}>
      {contextHolder}
      <Space direction="vertical" size={16} style={{ width: "100%" }}>
        <Card style={formCardStyle}>
          <Title level={3} style={{ margin: 0, color: colors.text }}>Đơn OT và bổ sung công của tôi</Title>
          <Text style={{ color: colors.sub }}>Đăng ký trước khi OT; sau khi duyệt, hệ thống tự đối chiếu log và cập nhật giờ OT thực tế vào bảng công.</Text>
        </Card>

        <Alert
          showIcon
          type="info"
          message="Giờ OT thực tế được cập nhật tự động từ log chấm công"
          description="Chỉ gửi bổ sung công loại SAI_OT khi log vào/ra bị thiếu, sai hoặc số giờ OT tự động chưa đúng."
        />

        {!openPeriod && (
          <Alert showIcon type="warning" message="Không có kỳ công đang mở" description="OT và bổ sung công đều bị khóa khi không có kỳ công OPEN hoặc kỳ công đã CLOSED/LOCKED." />
        )}

        {openPeriod && (
          <Alert
            showIcon
            type="info"
            message={`Kỳ công đang mở, hạn chốt ${closingDateLabel(openPeriod)}`}
            description="Chỉ gửi OT/bổ sung công trong tháng của kỳ đang mở. Tới ngày chốt, HR hoặc scheduler BE có thể khóa bảng công, các yêu cầu mới sẽ không còn được nhận."
          />
        )}

        <Card style={formCardStyle}>
          <Tabs
            items={[
              {
                key: "register",
                label: <Space><ClockCircleOutlined />Đăng ký OT</Space>,
                children: (
                  <Form
                    form={otForm}
                    layout="vertical"
                    onFinish={submitOt}
                    initialValues={{ loai_ot: "NGAY_THUONG", ngay: dayjs().add(1, "day") }}
                  >
                    <Alert
                      showIcon
                      type="info"
                      message="Đăng ký OT trước ngày thực hiện"
                      description={`Hôm nay ${dayjs().format("DD/MM/YYYY")} nên ngày OT sớm nhất có thể đăng ký là ${dayjs().add(1, "day").format("DD/MM/YYYY")}.`}
                      style={{ marginBottom: 16 }}
                    />
                    <Row gutter={16}>
                      <Col xs={24} md={8}><Form.Item name="ngay" label="Ngày OT" rules={[{ required: true, message: "Chọn ngày OT" }]}><DatePicker format="DD/MM/YYYY" disabledDate={disableOtDate} style={{ width: "100%" }} /></Form.Item></Col>
                      <Col xs={24} md={8}><Form.Item name="loai_ot" label="Loại OT" rules={[{ required: true, message: "Chọn loại OT" }]}><Select options={otOptions} /></Form.Item></Col>
                      <Col xs={24} md={8}><Form.Item name="khung_gio" label="Khung giờ đăng ký" rules={[{ required: true, message: "Chọn giờ bắt đầu và kết thúc" }]}><TimePicker.RangePicker format="HH:mm" minuteStep={5} style={{ width: "100%" }} /></Form.Item></Col>
                      <Col span={24}><Form.Item name="ly_do" label="Lý do OT" rules={[{ required: true, message: "Nhập lý do OT" }]}><Input.TextArea rows={4} placeholder="Mô tả công việc cần hoàn thành ngoài giờ" /></Form.Item></Col>
                    </Row>
                    <Button type="primary" htmlType="submit" loading={saving} disabled={!openPeriod}>Gửi đăng ký OT</Button>
                  </Form>
                ),
              },
              {
                key: "amendment",
                label: <Space><FormOutlined />Bổ sung / điều chỉnh công</Space>,
                children: (
                  <Form
                    form={amendmentForm}
                    layout="vertical"
                    onFinish={submitAmendment}
                    initialValues={{ loai_loi: "THIEU_CHECK_OUT" }}
                    onValuesChange={(changed) => {
                      if (!changed.loai_loi) return;
                      const type = changed.loai_loi;
                      amendmentForm.setFieldsValue({
                        gio_vao_de_xuat: ["THIEU_CHECK_IN", "SAI_GIO", "CONG_TAC_NGOAI", "LOI_THIET_BI", "DIEU_CHINH_CONG"].includes(type)
                          ? amendmentForm.getFieldValue("gio_vao_de_xuat")
                          : undefined,
                        gio_ra_de_xuat: ["THIEU_CHECK_OUT", "SAI_GIO", "CONG_TAC_NGOAI", "LOI_THIET_BI", "DIEU_CHINH_CONG"].includes(type)
                          ? amendmentForm.getFieldValue("gio_ra_de_xuat")
                          : undefined,
                        gia_tri_ngay_cong_de_xuat: ["SAI_SO_CONG", "CONG_TAC_NGOAI", "DIEU_CHINH_CONG"].includes(type)
                          ? (type === "CONG_TAC_NGOAI" ? 1 : amendmentForm.getFieldValue("gia_tri_ngay_cong_de_xuat"))
                          : undefined,
                        so_gio_ot_de_xuat: type === "SAI_OT" ? amendmentForm.getFieldValue("so_gio_ot_de_xuat") : undefined,
                      });
                    }}
                  >
                    <Row gutter={16}>
                      <Col xs={24} md={12}><Form.Item name="ngay" label="Ngày cần bổ sung" rules={[{ required: true, message: "Chọn ngày" }]}><DatePicker format="DD/MM/YYYY" disabledDate={disableNonOpenPeriod} style={{ width: "100%" }} /></Form.Item></Col>
                      <Col xs={24} md={12}><Form.Item name="loai_loi" label="Loại yêu cầu" rules={[{ required: true }]}><Select options={amendmentTypes.map(([value, label]) => ({ value, label }))} /></Form.Item></Col>
                      {needsCheckIn && (
                        <Col xs={24} md={8}><Form.Item name="gio_vao_de_xuat" label="Giờ vào đề xuất" rules={[{ required: true, message: "Nhập giờ vào đề xuất" }]}><TimePicker format="HH:mm" minuteStep={5} style={{ width: "100%" }} /></Form.Item></Col>
                      )}
                      {needsCheckOut && (
                        <Col xs={24} md={8}><Form.Item name="gio_ra_de_xuat" label="Giờ ra đề xuất" rules={[{ required: true, message: "Nhập giờ ra đề xuất" }]}><TimePicker format="HH:mm" minuteStep={5} style={{ width: "100%" }} /></Form.Item></Col>
                      )}
                      {needsWorkValue && (
                        <Col xs={24} md={8}><Form.Item name="gia_tri_ngay_cong_de_xuat" label="Số công đề xuất" initialValue={selectedType === "CONG_TAC_NGOAI" ? 1 : undefined} rules={[{ required: true, message: "Nhập số công đề xuất" }]}><InputNumber min={0} max={1} step={0.5} addonAfter="công" style={{ width: "100%" }} /></Form.Item></Col>
                      )}
                      {selectedType === "SAI_OT" && <>
                        <Col xs={24} md={8}><Form.Item name="so_gio_ot_de_xuat" label="Số giờ OT đề xuất" rules={[{ required: true, message: "Nhập số giờ OT" }]}><InputNumber min={0.5} max={24} step={0.5} addonAfter="giờ" style={{ width: "100%" }} /></Form.Item></Col>
                      </>}
                      {selectedType === "CONG_TAC_NGOAI" && (
                        <Col span={24}><Alert showIcon type="info" message="Công tác ngoài" description="Nhập đầy đủ giờ bắt đầu, giờ kết thúc và số công đề xuất. Sau khi trưởng phòng duyệt, HR sẽ đối chiếu minh chứng rồi áp dụng vào ngày công." /></Col>
                      )}
                      <Col span={24}><Form.Item name="tep_dinh_kem" label="Tệp minh chứng (đường dẫn nếu có)"><Input placeholder="Link tệp, biên bản hoặc ảnh minh chứng" /></Form.Item></Col>
                      <Col span={24}><Form.Item name="ly_do" label="Lý do / nội dung giải trình" rules={[{ required: true, message: "Nhập lý do" }]}><Input.TextArea rows={4} /></Form.Item></Col>
                    </Row>
                    <Button type="primary" htmlType="submit" loading={saving} disabled={!openPeriod}>Gửi yêu cầu bổ sung công</Button>
                  </Form>
                ),
              },
            ]}
          />
        </Card>

        <Card
          title="Danh sách OT của tôi"
          extra={<Button onClick={fetchMyOt} loading={loadingOt}>Tải lại</Button>}
          style={formCardStyle}
        >
          <Table
            rowKey="id_don_ot"
            loading={loadingOt}
            dataSource={myOtItems}
            pagination={{ pageSize: 8 }}
            scroll={{ x: 1050 }}
            columns={[
              { title: "Mã đơn", dataIndex: "id_don_ot", width: 150 },
              { title: "Ngày OT", dataIndex: "ngay", width: 110, render: (value) => dayjs(value).format("DD/MM/YYYY") },
              { title: "Khung giờ", width: 130, render: (_, record) => `${record.gio_bat_dau} - ${record.gio_ket_thuc}` },
              { title: "Giờ đăng ký", dataIndex: "so_gio_dang_ky", width: 110, render: (value) => `${value || 0}h` },
              { title: "Giờ thực tế", dataIndex: "so_gio_thuc_te", width: 100, render: (value) => `${value || 0}h` },
              { title: "Lý do", dataIndex: "ly_do", ellipsis: true },
              {
                title: "Trạng thái",
                dataIndex: "trang_thai",
                width: 120,
                render: (value) => <Tag color={otStatus[value]?.color}>{otStatus[value]?.label || value}</Tag>,
              },
              { title: "Người duyệt", width: 170, render: (_, record) => record.nguoi_duyet?.ho_ten || "Chưa phân công" },
              { title: "Phản hồi", dataIndex: "phan_hoi", ellipsis: true },
            ]}
          />
        </Card>
      </Space>
    </div>
  );
}

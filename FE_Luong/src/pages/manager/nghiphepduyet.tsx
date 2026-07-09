import { Button, Card, Col, Input, Row, Select, Space, Steps, Table, Typography, message } from "antd";
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  FieldTimeOutlined,
  HourglassOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../context/xacthuccontext";
import { useTheme } from "../../context/giaodiencontext";
import { LeaveAPI } from "../../services/api.nghiphep";
import { LeaveStatusBadge } from "../../components/leave/statusMaps";
import { getLeaveErrorMessage } from "../../utils/leaveErrorMap";
import PageHeader from "../../components/common/PageHeader";
import StatTile from "../../components/common/StatTile";
import EmptyState from "../../components/common/EmptyState";
import FormModalLayout from "../../components/common/bocucmodalbieumau";

const { Text } = Typography;

const formatDate = (value?: string) => {
  if (!value) return "--";
  if (value.includes("/")) return value;
  return new Date(value).toLocaleDateString("vi-VN");
};

const stageIndexOf = (trangThai: string) => (trangThai === "CHO_DUYET" ? 0 : trangThai === "CHO_HR_DUYET" ? 1 : 2);

export default function ManagerLeaveApprovalPage() {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const [items, setItems] = useState<any[]>([]);
  const [status, setStatus] = useState<string>("CHO_DUYET");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [decision, setDecision] = useState<{ record: any; action: "approve" | "reject" } | null>(null);
  const [note, setNote] = useState("");
  const [messageApi, contextHolder] = message.useMessage();

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
  };

  const stats = useMemo(
    () => ({
      pending: items.filter((item) => item.trang_thai === "CHO_DUYET").length,
      waitingHr: items.filter((item) => item.trang_thai === "CHO_HR_DUYET").length,
      approved: items.filter((item) => item.trang_thai === "DA_DUYET").length,
      rejected: items.filter((item) => item.trang_thai === "TU_CHOI").length,
    }),
    [items],
  );

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await LeaveAPI.listLeaveRequests(status ? { trang_thai: status as any } : undefined);
      setItems(res.data?.data || []);
    } catch (error) {
      messageApi.error(getLeaveErrorMessage(error, "Không tải được danh sách đơn nghỉ phép"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const openDecision = (record: any, action: "approve" | "reject") => {
    setNote("");
    setDecision({ record, action });
  };

  const submitDecision = async () => {
    if (!decision) return;
    setSaving(true);
    try {
      const payload = { nguoi_duyet: user?.cccd, ghi_chu_duyet: note || undefined };
      if (decision.action === "approve") {
        await LeaveAPI.approveLeaveRequest(decision.record.id_don_nghi, payload);
        messageApi.success("Đã duyệt đơn nghỉ phép");
      } else {
        await LeaveAPI.rejectLeaveRequest(decision.record.id_don_nghi, payload);
        messageApi.success("Đã từ chối đơn nghỉ phép");
      }
      setDecision(null);
      await fetchData();
    } catch (error) {
      messageApi.error(getLeaveErrorMessage(error, "Không cập nhật được đơn"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      {contextHolder}
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <PageHeader
          isDark={isDark}
          icon={<FieldTimeOutlined />}
          title="Duyệt nghỉ phép"
          subtitle="Xem đơn chờ duyệt, duyệt hoặc từ chối kèm ghi chú cho nhân viên. Sau khi quyết định, không thể sửa lại."
          extra={
            <Space wrap>
              <Select
                value={status}
                onChange={setStatus}
                style={{ width: 180 }}
                options={[
                  { value: "CHO_DUYET", label: "Chờ duyệt (bước 1)" },
                  { value: "CHO_HR_DUYET", label: "Chờ HR duyệt (bước 2)" },
                  { value: "DA_DUYET", label: "Đã duyệt" },
                  { value: "TU_CHOI", label: "Từ chối" },
                  { value: "", label: "Tất cả" },
                ]}
              />
              <Button icon={<ReloadOutlined />} onClick={fetchData} style={{ borderRadius: 12 }}>Tải lại</Button>
            </Space>
          }
        />

        <Row gutter={[16, 16]}>
          <Col xs={24} md={6}><StatTile isDark={isDark} color="#2563eb" icon={<HourglassOutlined />} title="Chờ duyệt (bước 1)" value={stats.pending} /></Col>
          <Col xs={24} md={6}><StatTile isDark={isDark} color="#0d9488" icon={<FieldTimeOutlined />} title="Chờ HR duyệt (bước 2)" value={stats.waitingHr} /></Col>
          <Col xs={24} md={6}><StatTile isDark={isDark} color="#16a34a" icon={<CheckCircleOutlined />} title="Đã duyệt" value={stats.approved} /></Col>
          <Col xs={24} md={6}><StatTile isDark={isDark} color="#dc2626" icon={<CloseCircleOutlined />} title="Từ chối" value={stats.rejected} /></Col>
        </Row>

        <Card style={{ borderRadius: 22, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Table
            rowKey="id_don_nghi"
            loading={loading}
            dataSource={items}
            locale={{ emptyText: <EmptyState message="Không có đơn nghỉ phép" /> }}
            scroll={{ x: 1300 }}
            columns={[
              { title: "Mã đơn", dataIndex: "id_don_nghi" },
              { title: "Nhân viên", render: (_, r) => r.nhan_vien?.ho_ten || "--" },
              { title: "CCCD", render: (_, r) => r.nhan_vien?.cccd || "--" },
              { title: "Loại nghỉ", render: (_, r) => r.loai_nghi_phep?.ten_loai || "--" },
              { title: "Từ ngày", dataIndex: "tu_ngay", render: formatDate },
              { title: "Đến ngày", dataIndex: "den_ngay", render: formatDate },
              { title: "Số ngày", dataIndex: "so_ngay_yeu_cau" },
              { title: "Lý do", dataIndex: "ly_do", ellipsis: true },
              {
                title: "Tiến trình duyệt",
                width: 200,
                render: (_, r) => (
                  <Steps
                    size="small"
                    current={stageIndexOf(r.trang_thai)}
                    status={r.trang_thai === "TU_CHOI" ? "error" : undefined}
                    items={[{ title: "Trưởng phòng" }, { title: "HR" }, { title: "Hoàn tất" }]}
                  />
                ),
              },
              {
                title: "Trạng thái",
                dataIndex: "trang_thai",
                render: (value: string) => <LeaveStatusBadge kind="request" value={value} />,
              },
              {
                title: "Thao tác",
                fixed: "right",
                render: (_, record) =>
                  record.trang_thai === "CHO_DUYET" ? (
                    <Space>
                      <Button type="primary" icon={<CheckCircleOutlined />} onClick={() => openDecision(record, "approve")} style={{ borderRadius: 10 }}>Duyệt</Button>
                      <Button danger icon={<CloseCircleOutlined />} onClick={() => openDecision(record, "reject")} style={{ borderRadius: 10 }}>Từ chối</Button>
                    </Space>
                  ) : record.trang_thai === "CHO_HR_DUYET" ? (
                    <Text type="secondary" style={{ fontSize: 12.5 }}>Đang chờ HR duyệt bước cuối</Text>
                  ) : null,
              },
            ]}
          />
        </Card>
      </Space>

      <FormModalLayout
        open={Boolean(decision)}
        setOpen={(v) => !v && setDecision(null)}
        isDark={isDark}
        title={decision?.action === "approve" ? "Duyệt đơn nghỉ phép" : "Từ chối đơn nghỉ phép"}
        subtitle={decision ? `Đơn ${decision.record.id_don_nghi} · ${decision.record.nhan_vien?.ho_ten || ""}` : undefined}
        submitText={decision?.action === "approve" ? "Duyệt" : "Từ chối"}
        loading={saving}
        width={520}
        onSubmit={submitDecision}
      >
        <Input.TextArea
          rows={4}
          placeholder="Ghi chú (tuỳ chọn)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </FormModalLayout>
    </div>
  );
}

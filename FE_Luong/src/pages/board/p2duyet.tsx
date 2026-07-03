import {
  Button,
  Card,
  Col,
  Descriptions,
  Empty,
  Modal,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import {
  AuditOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  EyeOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../context/xacthuccontext";
import { useTheme } from "../../context/giaodiencontext";
import { P2API } from "../../services/api.p2";
import FormModalLayout from "../../components/common/bocucmodalbieumau";

const { Title, Text } = Typography;

const statusColor: Record<string, string> = {
  DRAFT: "default",
  SUBMITTED: "gold",
  APPROVED: "green",
  REJECTED: "red",
};

const statusText: Record<string, string> = {
  DRAFT: "Bản nháp",
  SUBMITTED: "Chờ duyệt",
  APPROVED: "Đã duyệt",
  REJECTED: "Từ chối",
};

const formatMoney = (value?: number) =>
  new Intl.NumberFormat("vi-VN").format(Number(value || 0));

type P2AmountSource = {
  luong_p2_toi_da_snapshot?: unknown;
  luong_p2_toi_da?: unknown;
  chuc_vu?: { luong_p2_toi_da?: unknown };
};

const getP2MaxAmount = (source?: P2AmountSource) =>
  Number(
    source?.luong_p2_toi_da_snapshot ??
      source?.luong_p2_toi_da ??
      source?.chuc_vu?.luong_p2_toi_da ??
      0,
  );

export default function BoardP2ApprovalPage() {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const [items, setItems] = useState<any[]>([]);
  const [periods, setPeriods] = useState<any[]>([]);
  const [filters, setFilters] = useState<any>({});
  const [detail, setDetail] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
    text: isDark ? "#f8fafc" : "#0f172a",
    sub: isDark ? "#94a3b8" : "#64748b",
  };
  const isHr = user?.role?.toLowerCase() === "hr";

  const visibleItems = useMemo(
    () =>
      items.filter((item) => {
        if (filters.phong_ban && item.nhan_vien_phong_ban !== filters.phong_ban) return false;
        if (filters.chuc_vu && item.nhan_vien_chuc_vu !== filters.chuc_vu) return false;
        return true;
      }),
    [items, filters],
  );

  const pendingItems = useMemo(
    () => visibleItems.filter((item) => item.trang_thai === "SUBMITTED"),
    [visibleItems],
  );

  const stats = useMemo(
    () => ({
      submitted: visibleItems.filter((item) => item.trang_thai === "SUBMITTED").length,
      approved: visibleItems.filter((item) => item.trang_thai === "APPROVED").length,
      totalSalary: visibleItems
        .filter((item) => item.trang_thai === "APPROVED")
        .reduce((sum, item) => sum + Number(item.luong_p2_thuc_nhan || 0), 0),
    }),
    [visibleItems],
  );

  const fetchData = async () => {
    setLoading(true);
    try {
      const [formRes, periodRes] = await Promise.all([
        P2API.listP2Forms(filters),
        isHr ? P2API.listEvaluationPeriods() : Promise.resolve({ data: { data: [] } }),
      ]);
      setItems(formRes.data?.data || []);
      setPeriods(periodRes.data?.data || []);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tải được phiếu P2");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, [filters.ky_danh_gia, filters.trang_thai, isHr]);

  const departmentOptions = useMemo(
    () =>
      Array.from(new Set(items.map((item) => item.nhan_vien_phong_ban).filter(Boolean))).map(
        (value) => ({ value, label: value }),
      ),
    [items],
  );

  const positionOptions = useMemo(
    () =>
      Array.from(new Set(items.map((item) => item.nhan_vien_chuc_vu).filter(Boolean))).map(
        (value) => ({ value, label: value }),
      ),
    [items],
  );

  const openDetail = async (record: any) => {
    setDetail(record);
    try {
      const res = await P2API.getP2FormDetail(record.id);
      setDetail(res.data?.data || record);
    } catch {
      messageApi.error("Không tải được chi tiết phiếu");
    }
  };

  const decide = async (nextAction: "approve" | "reject", record = detail) => {
    if (!record) return;
    setSaving(true);
    try {
      if (nextAction === "approve") {
        await P2API.approveP2Form(record.id);
        messageApi.success("Đã duyệt phiếu P2");
      } else {
        await P2API.rejectP2Form(record.id);
        messageApi.success("Đã từ chối phiếu P2");
      }
      setDetail(null);
      await fetchData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không cập nhật được phiếu");
    } finally {
      setSaving(false);
    }
  };

  const approveAll = () => {
    if (!pendingItems.length) {
      messageApi.info("Không có phiếu nào đang chờ duyệt trong bộ lọc hiện tại");
      return;
    }

    Modal.confirm({
      title: "Duyệt hết phiếu P2 đang chờ?",
      content: `Sẽ duyệt ${pendingItems.length} phiếu P2 đang chờ trong danh sách hiện tại.`,
      okText: "Duyệt hết",
      cancelText: "Hủy",
      zIndex: 9991001,
      onOk: async () => {
        setSaving(true);
        try {
          await Promise.all(pendingItems.map((item) => P2API.approveP2Form(item.id)));
          messageApi.success(`Đã duyệt ${pendingItems.length} phiếu P2`);
          await fetchData();
        } catch (error: any) {
          messageApi.error(error.response?.data?.message || "Có phiếu chưa duyệt được, vui lòng tải lại kiểm tra");
        } finally {
          setSaving(false);
        }
      },
    });
  };

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      {contextHolder}
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Row justify="space-between" align="middle" gutter={[16, 16]}>
            <Col>
              <Space size={14}>
                <div style={{ width: 54, height: 54, borderRadius: 14, display: "grid", placeItems: "center", background: "#7c3aed", color: "#fff", fontSize: 22 }}>
                  <AuditOutlined />
                </div>
                <Space direction="vertical" size={2}>
                  <Title level={3} style={{ margin: 0, color: colors.text }}>{isHr ? "HR duyệt P2" : "Duyệt phiếu P2"}</Title>
                  <Text style={{ color: colors.sub }}>Lọc phiếu theo kỳ, phòng ban, chức vụ rồi duyệt từng phiếu hoặc duyệt hết các phiếu đang chờ.</Text>
                </Space>
              </Space>
            </Col>
            <Col>
              <Space wrap>
                {isHr && (
                  <Button type="primary" icon={<CheckCircleOutlined />} loading={saving} onClick={approveAll}>
                    Duyệt hết ({pendingItems.length})
                  </Button>
                )}
                <Button icon={<ReloadOutlined />} onClick={fetchData}>Tải lại</Button>
              </Space>
            </Col>
          </Row>
        </Card>

        <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Row gutter={[12, 12]} align="middle">
            <Col xs={24} md={6}>
              <Text style={{ color: colors.sub }}>Kỳ đánh giá</Text>
              <Select
                allowClear
                placeholder="Chọn kỳ"
                style={{ width: "100%" }}
                value={filters.ky_danh_gia}
                onChange={(value) => setFilters((prev: any) => ({ ...prev, ky_danh_gia: value }))}
                options={periods.map((item) => ({ value: item.id, label: `${item.ten_ky} (${item.trang_thai})` }))}
              />
            </Col>
            <Col xs={24} md={6}>
              <Text style={{ color: colors.sub }}>Trạng thái phiếu</Text>
              <Select
                allowClear
                placeholder="Tất cả"
                style={{ width: "100%" }}
                value={filters.trang_thai}
                onChange={(value) => setFilters((prev: any) => ({ ...prev, trang_thai: value }))}
                options={[
                  { value: "SUBMITTED", label: "Chờ duyệt" },
                  { value: "APPROVED", label: "Đã duyệt" },
                  { value: "REJECTED", label: "Từ chối" },
                ]}
              />
            </Col>
            <Col xs={24} md={6}>
              <Text style={{ color: colors.sub }}>Phòng ban</Text>
              <Select
                allowClear
                placeholder="Tất cả phòng ban"
                style={{ width: "100%" }}
                value={filters.phong_ban}
                onChange={(value) => setFilters((prev: any) => ({ ...prev, phong_ban: value }))}
                options={departmentOptions}
              />
            </Col>
            <Col xs={24} md={6}>
              <Text style={{ color: colors.sub }}>Chức vụ</Text>
              <Select
                allowClear
                placeholder="Tất cả chức vụ"
                style={{ width: "100%" }}
                value={filters.chuc_vu}
                onChange={(value) => setFilters((prev: any) => ({ ...prev, chuc_vu: value }))}
                options={positionOptions}
              />
            </Col>
          </Row>
        </Card>

        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="Chờ duyệt" value={stats.submitted} /></Card></Col>
          <Col xs={24} md={8}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="Đã duyệt" value={stats.approved} /></Card></Col>
          <Col xs={24} md={8}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="Tổng P2 đã duyệt" value={formatMoney(stats.totalSalary)} suffix="VND" /></Card></Col>
        </Row>

        <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Table
            rowKey="id"
            loading={loading}
            dataSource={visibleItems}
            locale={{ emptyText: <Empty description="Chưa có phiếu P2" /> }}
            scroll={{ x: 1120 }}
            columns={[
              { title: "Mã phiếu", dataIndex: "id" },
              { title: "Nhân viên", dataIndex: "ten_nhan_vien" },
              { title: "Phòng ban", dataIndex: "nhan_vien_phong_ban", render: (v) => v || "--" },
              { title: "Chức vụ", dataIndex: "nhan_vien_chuc_vu", render: (v) => v || "--" },
              { title: "Quản lý", dataIndex: "ten_manager" },
              { title: "Kỳ đánh giá", dataIndex: "ky_danh_gia" },
              { title: "Điểm", dataIndex: "tong_diem_nang_luc" },
              { title: "Tỷ lệ", dataIndex: "ty_le_nang_luc", render: (v) => `${Math.round(Number(v || 0) * 100)}%` },
              { title: "P2 tối đa", render: (_, record) => `${formatMoney(getP2MaxAmount(record))} VND` },
              { title: "P2 thực nhận", dataIndex: "luong_p2_thuc_nhan", render: (v) => `${formatMoney(v)} VND` },
              { title: "Trạng thái", dataIndex: "trang_thai", render: (v) => <Tag color={statusColor[v]}>{statusText[v] || v}</Tag> },
              {
                title: "Thao tác",
                fixed: "right",
                render: (_, record) => (
                  <Space>
                    <Button icon={<EyeOutlined />} onClick={() => openDetail(record)}>Xem</Button>
                  </Space>
                ),
              },
            ]}
          />
        </Card>
      </Space>

      <FormModalLayout
        open={Boolean(detail)}
        setOpen={(next) => !next && setDetail(null)}
        isDark={isDark}
        title="Chi tiết phiếu P2"
        width={980}
        submitText="Đóng"
        onSubmit={() => setDetail(null)}
        extraFooter={
          detail?.trang_thai === "SUBMITTED" ? (
            <>
              <Button danger icon={<CloseCircleOutlined />} loading={saving} onClick={() => decide("reject")}>Từ chối</Button>
              <Button type="primary" icon={<CheckCircleOutlined />} loading={saving} onClick={() => decide("approve")}>Duyệt</Button>
            </>
          ) : null
        }
      >
        {detail && (
          <Space direction="vertical" size={14} style={{ width: "100%" }}>
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="Nhân viên">{detail.ten_nhan_vien}</Descriptions.Item>
              <Descriptions.Item label="Phòng ban">{detail.nhan_vien_phong_ban || "--"}</Descriptions.Item>
              <Descriptions.Item label="Chức vụ">{detail.nhan_vien_chuc_vu || "--"}</Descriptions.Item>
              <Descriptions.Item label="Quản lý">{detail.ten_manager}</Descriptions.Item>
              <Descriptions.Item label="Kỳ đánh giá">{detail.ky_danh_gia}</Descriptions.Item>
              <Descriptions.Item label="Trạng thái"><Tag color={statusColor[detail.trang_thai]}>{statusText[detail.trang_thai] || detail.trang_thai}</Tag></Descriptions.Item>
              <Descriptions.Item label="Điểm năng lực">{detail.tong_diem_nang_luc}</Descriptions.Item>
              <Descriptions.Item label="Tỷ lệ năng lực">{Math.round(Number(detail.ty_le_nang_luc || 0) * 100)}%</Descriptions.Item>
              <Descriptions.Item label="Lương P1">{formatMoney(detail.luong_p1_snapshot)} VND</Descriptions.Item>
              <Descriptions.Item label="P2 tối đa">{formatMoney(getP2MaxAmount(detail))} VND</Descriptions.Item>
              <Descriptions.Item label="P2 thực nhận">{formatMoney(detail.luong_p2_thuc_nhan)} VND</Descriptions.Item>
            </Descriptions>
            <Table
              rowKey="id"
              size="small"
              pagination={false}
              dataSource={detail.chi_tiet || []}
              columns={[
                { title: "Tiêu chí", dataIndex: "ten_tieu_chi_snapshot" },
                { title: "Trọng số", dataIndex: "trong_so_snapshot" },
                { title: "Điểm tối đa", dataIndex: "diem_toi_da_snapshot" },
                { title: "Điểm đạt", dataIndex: "diem_dat" },
              ]}
            />
          </Space>
        )}
      </FormModalLayout>
    </div>
  );
}

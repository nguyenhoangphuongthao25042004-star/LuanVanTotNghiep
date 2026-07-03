import {
  Button,
  Card,
  Col,
  Descriptions,
  Empty,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import { EyeOutlined, ReloadOutlined } from "@ant-design/icons";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../context/xacthuccontext";
import { useTheme } from "../../context/giaodiencontext";
import FormModalLayout from "../../components/common/bocucmodalbieumau";
import { P2API } from "../../services/api.p2";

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

export default function ManagerP2ViewPage() {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const [items, setItems] = useState<any[]>([]);
  const [filters, setFilters] = useState<any>({});
  const [detail, setDetail] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
    text: isDark ? "#f8fafc" : "#0f172a",
    sub: isDark ? "#94a3b8" : "#64748b",
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await P2API.listP2Forms({
        ...(user?.cccd ? { cccd_manager: user.cccd } : {}),
        ...filters,
      });
      setItems(res.data?.data || []);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tải được phiếu P2");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, [user?.cccd, filters.ky_danh_gia, filters.trang_thai]);

  const periodOptions = useMemo(
    () =>
      Array.from(new Set(items.map((item) => item.ky_danh_gia).filter(Boolean))).map(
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

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      {contextHolder}
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Row justify="space-between" align="middle" gutter={[16, 16]}>
            <Col>
              <Title level={3} style={{ margin: 0, color: colors.text }}>Xem đánh giá P2</Title>
              <Text style={{ color: colors.sub }}>Theo dõi các phiếu P2 đã lưu, đã nộp và đã duyệt của nhân viên trong phòng.</Text>
            </Col>
            <Col>
              <Button icon={<ReloadOutlined />} onClick={fetchData}>Tải lại</Button>
            </Col>
          </Row>
        </Card>

        <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Row gutter={[12, 12]}>
            <Col xs={24} md={8}>
              <Text style={{ color: colors.sub }}>Kỳ đánh giá</Text>
              <Select
                allowClear
                placeholder="Tất cả kỳ"
                style={{ width: "100%" }}
                value={filters.ky_danh_gia}
                onChange={(value) => setFilters((prev: any) => ({ ...prev, ky_danh_gia: value }))}
                options={periodOptions}
              />
            </Col>
            <Col xs={24} md={8}>
              <Text style={{ color: colors.sub }}>Trạng thái</Text>
              <Select
                allowClear
                placeholder="Tất cả trạng thái"
                style={{ width: "100%" }}
                value={filters.trang_thai}
                onChange={(value) => setFilters((prev: any) => ({ ...prev, trang_thai: value }))}
                options={[
                  { value: "DRAFT", label: "Bản nháp" },
                  { value: "SUBMITTED", label: "Chờ duyệt" },
                  { value: "APPROVED", label: "Đã duyệt" },
                  { value: "REJECTED", label: "Từ chối" },
                ]}
              />
            </Col>
          </Row>
        </Card>

        <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Table
            rowKey="id"
            loading={loading}
            dataSource={items}
            locale={{ emptyText: <Empty description="Chưa có phiếu P2" /> }}
            scroll={{ x: 980 }}
            columns={[
              { title: "Mã phiếu", dataIndex: "id" },
              { title: "Nhân viên", dataIndex: "ten_nhan_vien" },
              { title: "Chức vụ", dataIndex: "nhan_vien_chuc_vu", render: (v) => v || "--" },
              { title: "Kỳ", dataIndex: "ky_danh_gia" },
              { title: "Điểm", dataIndex: "tong_diem_nang_luc" },
              { title: "Tỷ lệ", dataIndex: "ty_le_nang_luc", render: (v) => `${Math.round(Number(v || 0) * 100)}%` },
              { title: "P2 tối đa", render: (_, record) => `${formatMoney(getP2MaxAmount(record))} VND` },
              { title: "P2 thực nhận", dataIndex: "luong_p2_thuc_nhan", render: (v) => `${formatMoney(v)} VND` },
              { title: "Trạng thái", dataIndex: "trang_thai", render: (v) => <Tag color={statusColor[v]}>{statusText[v] || v}</Tag> },
              { title: "Thao tác", fixed: "right", render: (_, record) => <Button icon={<EyeOutlined />} onClick={() => openDetail(record)}>Xem</Button> },
            ]}
          />
        </Card>
      </Space>

      <FormModalLayout
        open={Boolean(detail)}
        setOpen={(next) => !next && setDetail(null)}
        isDark={isDark}
        title="Chi tiết phiếu P2"
        width={900}
        submitText="Đóng"
        onSubmit={() => setDetail(null)}
      >
        {detail && (
          <Space direction="vertical" size={14} style={{ width: "100%" }}>
            <Descriptions bordered size="small" column={2}>
              <Descriptions.Item label="Nhân viên">{detail.ten_nhan_vien}</Descriptions.Item>
              <Descriptions.Item label="Phòng ban">{detail.nhan_vien_phong_ban || "--"}</Descriptions.Item>
              <Descriptions.Item label="Chức vụ">{detail.nhan_vien_chuc_vu || "--"}</Descriptions.Item>
              <Descriptions.Item label="Kỳ đánh giá">{detail.ky_danh_gia}</Descriptions.Item>
              <Descriptions.Item label="Điểm">{detail.tong_diem_nang_luc}</Descriptions.Item>
              <Descriptions.Item label="Tỷ lệ năng lực">{Math.round(Number(detail.ty_le_nang_luc || 0) * 100)}%</Descriptions.Item>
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

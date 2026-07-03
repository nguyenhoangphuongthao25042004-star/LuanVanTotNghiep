import {
  Button,
  Card,
  Col,
  Descriptions,
  Empty,
  Input,
  List,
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
import { EyeOutlined, SyncOutlined } from "@ant-design/icons";
import { useEffect, useMemo, useState } from "react";
import { useTheme } from "../../context/giaodiencontext";
import { DanhGiaAPI } from "../../services/api.danhgia";

const { Title, Text } = Typography;

const formatMoney = (value: number) =>
  new Intl.NumberFormat("vi-VN").format(Number(value || 0));

const formatDate = (value?: string) =>
  value ? new Date(value).toLocaleDateString("vi-VN") : "--";

const HRXemDanhGiaViTri = () => {
  const { isDark } = useTheme();
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<any[]>([]);
  const [selectedPositionId, setSelectedPositionId] = useState<string>();
  const [detail, setDetail] = useState<any>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
    text: isDark ? "#f8fafc" : "#111827",
    sub: isDark ? "#94a3b8" : "#64748b",
    soft: isDark ? "#111827" : "#f8fafc",
    active: isDark ? "#1d4ed8" : "#eff6ff",
  };

  const kpiCardStyle = {
    borderRadius: 12,
    border: `1px solid ${colors.border}`,
    background: colors.card,
    padding: 18,
  };

  const compactListButton = (isSelected: boolean) => ({
    width: "100%",
    textAlign: "left",
    cursor: "pointer",
    border: `1px solid ${isSelected ? "#2563eb" : colors.border}`,
    borderRadius: 12,
    padding: "10px",
    background: isSelected ? colors.active : colors.soft,
    color: colors.text,
    fontSize: 14,
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await DanhGiaAPI.getDanhGiaChucVu();
      setItems(res.data.data || []);
    } catch {
      message.error("Không tải được danh sách đánh giá vị trí");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const positionGroups = useMemo(() => {
    const map = new Map<string, any>();

    for (const item of items) {
      const key = item.id_chuc_vu;
      if (!map.has(key)) {
        map.set(key, {
          id_chuc_vu: item.id_chuc_vu,
          ten_chuc_vu: item.ten_chuc_vu,
          evaluations: [],
        });
      }
      map.get(key).evaluations.push(item);
    }

    return Array.from(map.values()).map((group) => ({
      ...group,
      evaluations: group.evaluations.sort(
        (a: any, b: any) =>
          new Date(b.ngay_danh_gia || 0).getTime() -
          new Date(a.ngay_danh_gia || 0).getTime(),
      ),
    }));
  }, [items]);

  useEffect(() => {
    if (!selectedPositionId && positionGroups.length > 0) {
      setSelectedPositionId(positionGroups[0].id_chuc_vu);
    }
  }, [positionGroups, selectedPositionId]);

  const selectedGroup =
    positionGroups.find((group) => group.id_chuc_vu === selectedPositionId) ||
    positionGroups[0];

  const latestEvaluation = selectedGroup?.evaluations?.[0];
  const activeCount = items.filter(
    (item) => item.trang_thai === "AP_DUNG",
  ).length;

  const openDetail = async (record: any) => {
    setDetail(record);
    setDetailOpen(true);
    try {
      const res = await DanhGiaAPI.getChiTietDanhGiaChucVu(
        record.id_cvu_danhgia,
      );
      setDetail(res.data.data || record);
    } catch {
      message.error("Không tải được chi tiết đánh giá");
    }
  };

  const [positionQuery, setPositionQuery] = useState<string>("");

  const filteredPositionGroups = useMemo(() => {
    const q = (positionQuery || "").trim().toLowerCase();
    if (!q) return positionGroups;
    return positionGroups.filter((g) =>
      String(g.ten_chuc_vu || "")
        .toLowerCase()
        .includes(q),
    );
  }, [positionGroups, positionQuery]);

  const recalculate = async (record: any) => {
    setLoading(true);
    try {
      await DanhGiaAPI.recalculateDanhGiaChucVu(record.id_cvu_danhgia);
      message.success("Đã tính lại đánh giá vị trí");
      await fetchData();
    } catch (error: any) {
      message.error(
        error?.response?.data?.message || "Không tính lại được đánh giá",
      );
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <Card
          style={{
            borderRadius: 22,
            border: `1px solid ${colors.border}`,
            background: colors.card,
          }}
        >
          <Row gutter={[16, 16]} justify="space-between" align="middle">
            <Col>
              <Title level={3} style={{ margin: 0, color: colors.text }}>
                Xem đánh giá vị trí
              </Title>
              <Text style={{ color: colors.sub }}>
                Chọn một chức vụ để xem từng đợt đánh giá, hệ số và lương chuẩn
                tương ứng.
              </Text>
            </Col>
          </Row>
        </Card>

        {/* KPI strip: larger, lightweight KPI cards to emphasize overview */}
        <Row gutter={[12, 12]}>
          <Col xs={24} md={8}>
            <Card style={kpiCardStyle}>
              <Statistic
                title="Chức vụ đã đánh giá"
                value={positionGroups.length}
                valueStyle={{ fontSize: 22, fontWeight: 700 }}
              />
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card style={kpiCardStyle}>
              <Statistic
                title="Tổng đợt đánh giá"
                value={items.length}
                valueStyle={{ fontSize: 22, fontWeight: 700 }}
              />
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card style={kpiCardStyle}>
              <Statistic
                title="Đợt đang áp dụng"
                value={activeCount}
                valueStyle={{ fontSize: 22, fontWeight: 700 }}
              />
            </Card>
          </Col>
        </Row>

        {positionGroups.length === 0 && !loading ? (
          <Card style={{ borderRadius: 22, background: colors.card }}>
            <Empty description="Chưa có vị trí nào được đánh giá" />
          </Card>
        ) : (
          <Row gutter={[18, 18]} align="top">
            <Col span={24}>
              <Card
                title="Chức vụ"
                loading={loading}
                style={{
                  borderRadius: 12,
                  border: `1px solid ${colors.border}`,
                  background: colors.card,
                  padding: 8,
                }}
              >
                <div style={{ display: "flex", gap: 12, flexDirection: "column" }}>
                  <Row align="middle" gutter={[8, 8]} style={{ marginBottom: 8 }}>
                    <Col>
                      <Select
                        showSearch
                        allowClear
                        placeholder="Tìm hoặc chọn chức vụ"
                        onChange={(v: any) => setSelectedPositionId(v)}
                        style={{ width: 360 }}
                        options={positionGroups.map((g) => ({
                          value: g.id_chuc_vu,
                          label: g.ten_chuc_vu,
                        }))}
                        filterOption={(input, option) =>
                          String(option?.label || "").toLowerCase().includes(input.toLowerCase())
                        }
                      />
                    </Col>
                    <Col>
                      <Input.Search
                        placeholder="Lọc strip chức vụ"
                        allowClear
                        onSearch={(v) => setPositionQuery(v)}
                        onChange={(e) => setPositionQuery(e.target.value)}
                        style={{ width: 320 }}
                      />
                    </Col>
                  </Row>

                  <div
                    style={{
                      display: "flex",
                      gap: 12,
                      overflowX: "auto",
                      padding: "6px 4px",
                      WebkitOverflowScrolling: "touch",
                    }}
                  >
                    {filteredPositionGroups.map((group) => {
                    const isSelected =
                      group.id_chuc_vu === selectedGroup?.id_chuc_vu;
                    const activeEvaluations = group.evaluations.filter(
                      (item: any) => item.trang_thai === "AP_DUNG",
                    ).length;
                    return (
                      <div
                        key={group.id_chuc_vu}
                        onClick={() => setSelectedPositionId(group.id_chuc_vu)}
                        style={{
                          minWidth: 220,
                          flex: "0 0 auto",
                          border: `1px solid ${isSelected ? "#2563eb" : colors.border}`,
                          borderRadius: 12,
                          padding: 12,
                          background: isSelected ? colors.active : colors.card,
                          cursor: "pointer",
                        }}
                      >
                        <Text
                          strong
                          style={{ color: colors.text, display: "block" }}
                        >
                          {group.ten_chuc_vu}
                        </Text>
                        <Space size={6} style={{ marginTop: 8 }}>
                          <Tag color="blue">{group.evaluations.length} đợt</Tag>
                          <Tag color="green">{activeEvaluations} áp dụng</Tag>
                        </Space>
                        {group.evaluations[0] && (
                          <div
                            style={{
                              marginTop: 10,
                              color: colors.sub,
                              fontSize: 12,
                            }}
                          >
                            Mới nhất:{" "}
                            {formatDate(group.evaluations[0].ngay_danh_gia)}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                </div>
              </Card>
            </Col>

            <Col xs={24}>
              <Space direction="vertical" size={16} style={{ width: "100%" }}>
                <Card
                  style={{
                    borderRadius: 12,
                    border: `1px solid ${colors.border}`,
                    background: colors.card,
                    padding: 12,
                  }}
                >
                  <Row gutter={[16, 16]} justify="space-between" align="middle">
                    <Col>
                      <Title
                        level={4}
                        style={{ margin: 0, color: colors.text }}
                      >
                        {selectedGroup?.ten_chuc_vu || "Chưa chọn chức vụ"}
                      </Title>
                      <Text style={{ color: colors.sub }}>
                        {selectedGroup?.evaluations?.length || 0} đợt đánh giá
                        đã lưu
                      </Text>
                    </Col>
                    {latestEvaluation && (
                      <Col>
                        <Space wrap>
                          <Tag color="blue">
                            Mới nhất:{" "}
                            {formatDate(latestEvaluation.ngay_danh_gia)}
                          </Tag>
                          <Tag color="purple">
                            Hệ số {latestEvaluation.he_so || "--"}
                          </Tag>
                          <Tag color="green">
                            {formatMoney(latestEvaluation.luong_chuan)} VND
                          </Tag>
                        </Space>
                      </Col>
                    )}
                  </Row>
                </Card>

                <Card
                  title="Các đợt đánh giá"
                  loading={loading}
                  style={{
                    borderRadius: 12,
                    border: `1px solid ${colors.border}`,
                    background: colors.card,
                    padding: 12,
                  }}
                >
                  <Table
                    rowKey="id_cvu_danhgia"
                    pagination={{ pageSize: 6 }}
                    dataSource={selectedGroup?.evaluations || []}
                    columns={[
                      {
                        title: "Đợt đánh giá",
                        dataIndex: "id_cvu_danhgia",
                        key: "id_cvu_danhgia",
                      },
                      {
                        title: "Ngày đánh giá",
                        dataIndex: "ngay_danh_gia",
                        key: "ngay_danh_gia",
                        render: formatDate,
                      },
                      { title: "Hệ số", dataIndex: "he_so", key: "he_so" },
                      {
                        title: "Lương chuẩn",
                        dataIndex: "luong_chuan",
                        key: "luong_chuan",
                        render: (value: number) => `${formatMoney(value)} VND`,
                      },
                      {
                        title: "Trạng thái",
                        dataIndex: "trang_thai",
                        key: "trang_thai",
                        render: (value: string) => (
                          <Tag
                            color={value === "AP_DUNG" ? "green" : "default"}
                          >
                            {value === "AP_DUNG" ? "Áp dụng" : "Ngưng áp dụng"}
                          </Tag>
                        ),
                      },
                      {
                        title: "Thao tác",
                        key: "action",
                        render: (_: any, record: any) => (
                          <Space wrap>
                            <Button
                              icon={<EyeOutlined />}
                              onClick={() => openDetail(record)}
                              style={{ borderRadius: 10 }}
                            >
                              Xem form
                            </Button>
                            <Button
                              icon={<SyncOutlined />}
                              onClick={() => recalculate(record)}
                              style={{ borderRadius: 10 }}
                            >
                              Tính lại
                            </Button>
                          </Space>
                        ),
                      },
                    ]}
                  />
                </Card>
              </Space>
            </Col>
          </Row>
        )}
      </Space>

      <Modal
        open={detailOpen}
        onCancel={() => setDetailOpen(false)}
        footer={null}
        width={1080}
        title="Form đánh giá đã chấm"
        centered
        zIndex={9998}
        styles={{
          mask: {
            backdropFilter: "blur(10px)",
            background: isDark ? "rgba(2,6,23,0.7)" : "rgba(15,23,42,0.35)",
          },
        }}
      >
        {detail && (
          <Space direction="vertical" size={16} style={{ width: "100%" }}>
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="Vị trí">
                {detail.ten_chuc_vu}
              </Descriptions.Item>
              <Descriptions.Item label="Ngày đánh giá">
                {formatDate(detail.ngay_danh_gia)}
              </Descriptions.Item>
              <Descriptions.Item label="Mã đợt">
                {detail.id_cvu_danhgia}
              </Descriptions.Item>
              <Descriptions.Item label="Tổng điểm">
                {detail.tong_diem}
              </Descriptions.Item>
              <Descriptions.Item label="Hệ số">
                {detail.he_so}
              </Descriptions.Item>
              <Descriptions.Item label="Lương chuẩn">
                {formatMoney(detail.luong_chuan)} VND
              </Descriptions.Item>
              <Descriptions.Item label="Trạng thái">
                <Tag
                  color={detail.trang_thai === "AP_DUNG" ? "green" : "default"}
                >
                  {detail.trang_thai === "AP_DUNG"
                    ? "Áp dụng"
                    : "Ngưng áp dụng"}
                </Tag>
              </Descriptions.Item>
            </Descriptions>

            {(detail.nhom_danh_gia || []).map((group: any) => (
              <Card
                key={group.id_nhom || group.id}
                size="small"
                title={
                  <Space wrap>
                    <span>{group.ten_nhom || "Nhóm đánh giá"}</span>
                    <Tag color="purple">{group.trong_so}%</Tag>
                    <Tag color="blue">{group.diem_quy_doi} điểm quy đổi</Tag>
                  </Space>
                }
                style={{ borderRadius: 16, background: colors.soft }}
              >
                <Table
                  rowKey="id_tieu_chi_danh_gia"
                  pagination={false}
                  size="small"
                  dataSource={group.tieu_chi || []}
                  columns={[
                    {
                      title: "Mã tiêu chí",
                      dataIndex: "ma_tieu_chi",
                      key: "ma_tieu_chi",
                    },
                    {
                      title: "Nội dung",
                      dataIndex: "noi_dung",
                      key: "noi_dung",
                    },
                    {
                      title: "Cấp độ đã chọn",
                      dataIndex: "cap_do_duoc_chon",
                      key: "cap_do_duoc_chon",
                      render: (value: number) => (
                        <Tag color="blue">Cấp {value}</Tag>
                      ),
                    },
                    {
                      title: "Điểm",
                      dataIndex: "diem_dat_duoc",
                      key: "diem_dat_duoc",
                    },
                  ]}
                />
              </Card>
            ))}
          </Space>
        )}
      </Modal>
    </div>
  );
};

export default HRXemDanhGiaViTri;

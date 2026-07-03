import {
  Alert,
  Button,
  Card,
  Col,
  DatePicker,
  Empty,
  Input,
  Modal,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tabs,
  Tag,
  Typography,
  message,
} from "antd";
import { EyeOutlined } from "@ant-design/icons";
import { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import { useTheme } from "../../context/giaodiencontext";
import { DanhGiaAPI } from "../../services/api.danhgia";
import { PersonnelDecisionAPI } from "../../services/api.quyetdinhnhansu";

const { Title, Text } = Typography;

const formatMoney = (value: number) =>
  new Intl.NumberFormat("vi-VN").format(Number(value || 0));

const formatDate = (value?: string) => (value ? dayjs(value).format("DD/MM/YYYY") : "--");

const getStatusTag = (status: string) => {
  if (status === "AP_DUNG") return <Tag color="green">Áp dụng</Tag>;
  if (status === "KHONG_AP_DUNG") return <Tag color="orange">Không áp dụng</Tag>;
  return <Tag>Ngừng áp dụng</Tag>;
};

const getP1Id = (item: any) => item.id_cau_hinh_p1 || item.id_cvu_danhgia;
const firstDayOfNextMonth = () => dayjs().add(1, "month").startOf("month");
const parseStoredValue = (value: any) => {
  if (!value) return null;
  if (typeof value === "object") return value;
  try {
    return JSON.parse(value);
  } catch {
    return { noi_dung: String(value) };
  }
};
const valueSummary = (value: any) => {
  const data = parseStoredValue(value);
  if (!data) return "--";
  const parts = [
    data.bac ? `Bậc ${data.bac}` : null,
    data.luong ? `Lương ${formatMoney(data.luong)} VND` : null,
    data.ten_chuc_vu ? `Chức vụ ${data.ten_chuc_vu}` : null,
    data.id_bang_luong_cv ? `Mã bậc ${data.id_bang_luong_cv}` : null,
  ].filter(Boolean);
  return parts.length ? parts.join(" | ") : JSON.stringify(data);
};

const HRXemBacLuongP1 = () => {
  const { isDark } = useTheme();
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<any[]>([]);
  const [selectedPositionId, setSelectedPositionId] = useState<string>();
  const [positionQuery, setPositionQuery] = useState("");
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const [applyOpen, setApplyOpen] = useState(false);
  const [applyScope, setApplyScope] = useState<"position" | "all">("all");
  const [applyDate, setApplyDate] = useState(firstDayOfNextMonth());
  const [applyReason, setApplyReason] = useState("HR áp dụng bảng P1 mới cho kỳ lương tiếp theo");

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
    text: isDark ? "#f8fafc" : "#111827",
    sub: isDark ? "#94a3b8" : "#64748b",
    soft: isDark ? "#111827" : "#f8fafc",
    active: isDark ? "#1d4ed8" : "#eff6ff",
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [res, historyRes] = await Promise.all([
        DanhGiaAPI.getDanhGiaChucVu(),
        PersonnelDecisionAPI.getHistory(),
      ]);
      setItems(res.data.data || []);
      setHistory(historyRes.data.data || []);
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Không tải được bảng bậc P1");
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
      if (!map.has(item.id_chuc_vu)) {
        map.set(item.id_chuc_vu, {
          id_chuc_vu: item.id_chuc_vu,
          ten_chuc_vu: item.ten_chuc_vu,
          salaryTables: [],
        });
      }
      map.get(item.id_chuc_vu).salaryTables.push(item);
    }

    return Array.from(map.values()).map((group) => ({
      ...group,
      salaryTables: group.salaryTables.sort(
        (a: any, b: any) =>
          new Date(b.ngay_tao || b.ngay_danh_gia || 0).getTime() -
          new Date(a.ngay_tao || a.ngay_danh_gia || 0).getTime(),
      ),
    }));
  }, [items]);

  useEffect(() => {
    if (!selectedPositionId && positionGroups.length > 0) {
      setSelectedPositionId(positionGroups[0].id_chuc_vu);
    }
  }, [positionGroups, selectedPositionId]);

  const filteredGroups = useMemo(() => {
    const query = positionQuery.trim().toLowerCase();
    if (!query) return positionGroups;
    return positionGroups.filter((group) =>
      String(group.ten_chuc_vu || "").toLowerCase().includes(query) ||
      String(group.id_chuc_vu || "").toLowerCase().includes(query),
    );
  }, [positionGroups, positionQuery]);

  const selectedGroup =
    positionGroups.find((group) => group.id_chuc_vu === selectedPositionId) ||
    positionGroups[0];

  const activeCount = items.filter((item) => item.trang_thai === "AP_DUNG").length;
  const pendingCount = items.filter((item) => item.trang_thai === "KHONG_AP_DUNG").length;
  const pendingIds = useMemo(
    () => items.filter((item) => item.trang_thai === "KHONG_AP_DUNG").map(getP1Id).filter(Boolean),
    [items],
  );
  const selectedPendingIds = useMemo(
    () => (selectedGroup?.salaryTables || []).filter((item: any) => item.trang_thai === "KHONG_AP_DUNG").map(getP1Id).filter(Boolean),
    [selectedGroup],
  );
  const salaryHistory = useMemo(
    () => history.filter((item) => ["AP_DUNG_P1_MOI", "NANG_BAC_LUONG", "HA_BAC_LUONG"].includes(item.loai_thay_doi)),
    [history],
  );

  const applyDrafts = async (scope: "position" | "all") => {
    const ids = scope === "position" ? selectedPendingIds : pendingIds;
    if (!ids.length) {
      message.warning("Không có bảng P1 chưa áp dụng để xử lý");
      return;
    }
    setLoading(true);
    try {
      const res = await DanhGiaAPI.applyP1SalaryDraft({
        ids,
        ngay_ap_dung: applyDate.format("YYYY-MM-DD"),
        ly_do: applyReason,
      });
      const result = res.data.data;
      message.success(`Đã áp dụng ${result?.so_chuc_vu_ap_dung || ids.length} bảng P1 từ ${formatDate(result?.ngay_ap_dung)}`);
      setApplyOpen(false);
      await fetchData();
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Không áp dụng được bảng P1 mới");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <Card style={{ borderRadius: 8, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Row gutter={[16, 16]} justify="space-between" align="middle">
            <Col>
              <Title level={3} style={{ margin: 0, color: colors.text }}>Xem bảng bậc vị trí P1</Title>
              <Text style={{ color: colors.sub }}>
                Chọn chức vụ để xem bảng P1 đang áp dụng, bảng chưa áp dụng và chi tiết từng bậc lương.
              </Text>
            </Col>
            <Col>
              <Button
                type="primary"
                danger
                disabled={!pendingIds.length}
                onClick={() => {
                  setApplyScope("all");
                  setApplyDate(firstDayOfNextMonth());
                  setApplyOpen(true);
                }}
              >
                Áp dụng bảng P1 mới
              </Button>
            </Col>
          </Row>
        </Card>

        <Alert
          type="info"
          showIcon
          message="Điều chỉnh mức lương bậc/chức danh được xử lý tại thang bảng lương P1"
          description="Khi áp dụng bảng P1 mới, hệ thống dùng cho kỳ lương tháng tiếp theo, tạo lịch sử lương/P1 và không cần tạo quyết định nhân sự riêng nếu nhân viên không đổi bậc."
        />

        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}><Card style={{ borderRadius: 8, background: colors.card }}><Statistic title="Chức vụ có bảng P1" value={positionGroups.length} /></Card></Col>
          <Col xs={24} md={8}><Card style={{ borderRadius: 8, background: colors.card }}><Statistic title="Bảng đang áp dụng" value={activeCount} /></Card></Col>
          <Col xs={24} md={8}><Card style={{ borderRadius: 8, background: colors.card }}><Statistic title="Bảng chưa áp dụng" value={pendingCount} /></Card></Col>
        </Row>

        {positionGroups.length === 0 && !loading ? (
          <Card style={{ borderRadius: 8, background: colors.card }}>
            <Empty description="Chưa có bảng bậc lương P1" />
          </Card>
        ) : (
          <Row gutter={[16, 16]} align="top">
            <Col xs={24} lg={8}>
              <Card
                title="Chức vụ"
                loading={loading}
                style={{ borderRadius: 8, border: `1px solid ${colors.border}`, background: colors.card }}
              >
                <Space direction="vertical" size={12} style={{ width: "100%" }}>
                  <Select
                    showSearch
                    allowClear
                    placeholder="Chọn chức vụ"
                    style={{ width: "100%" }}
                    value={selectedPositionId}
                    onChange={setSelectedPositionId}
                    options={positionGroups.map((group) => ({
                      value: group.id_chuc_vu,
                      label: `${group.ten_chuc_vu} (${group.id_chuc_vu})`,
                    }))}
                    filterOption={(input, option) =>
                      String(option?.label || "").toLowerCase().includes(input.toLowerCase())
                    }
                  />
                  <Input.Search
                    allowClear
                    placeholder="Lọc danh sách chức vụ"
                    value={positionQuery}
                    onChange={(event) => setPositionQuery(event.target.value)}
                  />
                  <Space direction="vertical" size={8} style={{ width: "100%", maxHeight: 520, overflowY: "auto" }}>
                    {filteredGroups.map((group) => {
                      const isSelected = group.id_chuc_vu === selectedGroup?.id_chuc_vu;
                      const activeTables = group.salaryTables.filter((item: any) => item.trang_thai === "AP_DUNG").length;
                      return (
                        <button
                          key={group.id_chuc_vu}
                          type="button"
                          onClick={() => setSelectedPositionId(group.id_chuc_vu)}
                          style={{
                            width: "100%",
                            textAlign: "left",
                            border: `1px solid ${isSelected ? "#2563eb" : colors.border}`,
                            borderRadius: 8,
                            padding: 12,
                            background: isSelected ? colors.active : colors.soft,
                            color: colors.text,
                            cursor: "pointer",
                          }}
                        >
                          <Text strong style={{ color: colors.text }}>{group.ten_chuc_vu}</Text>
                          <div style={{ marginTop: 8 }}>
                            <Tag>{group.salaryTables.length} bảng</Tag>
                            <Tag color="green">{activeTables} áp dụng</Tag>
                          </div>
                        </button>
                      );
                    })}
                  </Space>
                </Space>
              </Card>
            </Col>

            <Col xs={24} lg={16}>
              <Card
                title={selectedGroup?.ten_chuc_vu || "Bảng bậc P1"}
                loading={loading}
                style={{ borderRadius: 8, border: `1px solid ${colors.border}`, background: colors.card }}
                extra={
                  <Button
                    disabled={!selectedPendingIds.length}
                    onClick={() => {
                      setApplyScope("position");
                      setApplyDate(firstDayOfNextMonth());
                      setApplyOpen(true);
                    }}
                  >
                    Áp dụng chức vụ này
                  </Button>
                }
              >
                <Tabs
                  items={[
                    {
                      key: "tables",
                      label: "Bảng bậc",
                      children: (
                        <Table
                          rowKey={(record) => getP1Id(record)}
                          dataSource={selectedGroup?.salaryTables || []}
                          pagination={{ pageSize: 8 }}
                          columns={[
                            { title: "Mã bảng P1", render: (_: any, record: any) => getP1Id(record) },
                            { title: "Ngày tạo", dataIndex: "ngay_tao", render: (value, record: any) => formatDate(value || record.ngay_danh_gia) },
                            { title: "Lương mức giữa", dataIndex: "luong_muc_giua", align: "right", render: (value, record: any) => `${formatMoney(value ?? record.luong_chuan)} VND` },
                            { title: "Số bậc", render: (_: any, record: any) => record.bang_luong_chuc_vu?.length || 0 },
                            { title: "Trạng thái", dataIndex: "trang_thai", render: getStatusTag },
                            {
                              title: "Chi tiết",
                              render: (_: any, record: any) => (
                                <Button
                                  icon={<EyeOutlined />}
                                  onClick={() => {
                                    setSelectedRecord(record);
                                    setDetailOpen(true);
                                  }}
                                >
                                  Xem bậc
                                </Button>
                              ),
                            },
                          ]}
                        />
                      ),
                    }
                  ]}
                />
              </Card>
            </Col>
          </Row>
        )}
      </Space>

      <Modal
        title="Chi tiết bậc lương P1"
        open={detailOpen}
        onCancel={() => setDetailOpen(false)}
        footer={null}
        width={860}
      >
        {selectedRecord && (
          <Space direction="vertical" style={{ width: "100%" }} size={12}>
            <Alert
              type="info"
              showIcon
              message={`${selectedRecord.ten_chuc_vu} - ${getP1Id(selectedRecord)}`}
              description={`Lương mức giữa: ${formatMoney(selectedRecord.luong_muc_giua ?? selectedRecord.luong_chuan)} VND`}
            />
            <Table
              rowKey="id_bang_luong_cv"
              pagination={false}
              dataSource={selectedRecord.bang_luong_chuc_vu || []}
              columns={[
                { title: "Bậc", dataIndex: "bac" },
                { title: "Tỷ lệ", dataIndex: "ty_le", render: (value) => `${value}%` },
                { title: "Lương", dataIndex: "luong", align: "right", render: (value) => `${formatMoney(value)} VND` },
                { title: "Ngày áp dụng", dataIndex: "ngay_ap_dung", render: formatDate },
                { title: "Trạng thái", dataIndex: "trang_thai", render: getStatusTag },
              ]}
            />
          </Space>
        )}
      </Modal>

      <Modal
        title="Áp dụng bảng P1 mới"
        open={applyOpen}
        onCancel={() => setApplyOpen(false)}
        okText="Áp dụng"
        onOk={() => applyDrafts(applyScope)}
        confirmLoading={loading}
      >
        <Space direction="vertical" style={{ width: "100%" }} size={12}>
          <Alert
            type="warning"
            showIcon
            message={`${applyScope === "position" ? selectedPendingIds.length : pendingIds.length} bảng P1 chưa áp dụng sẽ được xử lý`}
            description="Hệ thống áp dụng từ ngày hiệu lực, chuyển bảng cũ sang ngừng áp dụng, tạo lịch sử lương/P1 và dùng cho kỳ lương tiếp theo."
          />
          <div>
            <Text strong>Ngày hiệu lực</Text>
            <DatePicker
              style={{ width: "100%", marginTop: 6 }}
              value={applyDate}
              format="DD/MM/YYYY"
              onChange={(value) => setApplyDate(value || firstDayOfNextMonth())}
            />
          </div>
          <div>
            <Text strong>Lý do</Text>
            <Input.TextArea
              rows={3}
              style={{ marginTop: 6 }}
              value={applyReason}
              onChange={(event) => setApplyReason(event.target.value)}
            />
          </div>
        </Space>
      </Modal>
    </div>
  );
};

export default HRXemBacLuongP1;

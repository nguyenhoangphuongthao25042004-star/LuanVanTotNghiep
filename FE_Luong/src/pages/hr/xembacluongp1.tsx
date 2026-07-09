import {
  Alert,
  Button,
  Card,
  Col,
  DatePicker,
  Input,
  Modal,
  Row,
  Select,
  Space,
  Table,
  Tabs,
  Typography,
  message,
} from "antd";
import { ApartmentOutlined, CheckCircleOutlined, ClockCircleOutlined, EyeOutlined, SwapOutlined } from "@ant-design/icons";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import dayjs, { type Dayjs } from "dayjs";
import { useTheme } from "../../context/giaodiencontext";
import { DanhGiaAPI } from "../../services/api.danhgia";
import { p1Keys } from "../../services/p1/p1QueryKeys";
import { getApiErrorMessage } from "../../utils/apiError";
import PageHeader from "../../components/common/PageHeader";
import StatTile from "../../components/common/StatTile";
import StatusBadge from "../../components/common/StatusBadge";
import EmptyState from "../../components/common/EmptyState";
import { p1StatusColorMap, p1StatusLabelMap } from "../../components/hr/p1/p1StatusMap";
import type { CvuDanhGiaResponse, P1ApplyResponse } from "../../types/p1";

const { Text } = Typography;

const formatMoney = (value?: number | null) =>
  new Intl.NumberFormat("vi-VN").format(Number(value || 0));

const formatDate = (value?: string) => (value ? dayjs(value).format("DD/MM/YYYY") : "--");

const getP1Id = (item: CvuDanhGiaResponse) => item.id_cau_hinh_p1 || item.id_cvu_danhgia;
const firstDayOfNextMonth = () => dayjs().add(1, "month").startOf("month");

type PositionGroup = {
  id_chuc_vu: string;
  ten_chuc_vu: string;
  salaryTables: CvuDanhGiaResponse[];
};

const HRXemBacLuongP1 = () => {
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [messageApi, contextHolder] = message.useMessage();

  const [selectedPositionId, setSelectedPositionId] = useState<string>();
  const [positionQuery, setPositionQuery] = useState("");
  const [selectedRecord, setSelectedRecord] = useState<CvuDanhGiaResponse | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [applyOpen, setApplyOpen] = useState(false);
  const [applyScope, setApplyScope] = useState<"position" | "all">("all");
  const [applyDate, setApplyDate] = useState<Dayjs>(firstDayOfNextMonth());
  const [applyReason, setApplyReason] = useState("HR áp dụng bảng P1 mới cho kỳ lương tiếp theo");

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
    text: isDark ? "#f8fafc" : "#111827",
    sub: isDark ? "#94a3b8" : "#64748b",
    active: isDark ? "#1d4ed8" : "#eff6ff",
  };

  const itemsQuery = useQuery({
    queryKey: p1Keys.danhGiaChucVu(),
    queryFn: async () => (await DanhGiaAPI.getDanhGiaChucVu()).data.data as CvuDanhGiaResponse[],
  });

  const items = itemsQuery.data || [];
  const loading = itemsQuery.isLoading;

  const positionGroups = useMemo<PositionGroup[]>(() => {
    const map = new Map<string, PositionGroup>();
    for (const item of items) {
      if (!map.has(item.id_chuc_vu)) {
        map.set(item.id_chuc_vu, { id_chuc_vu: item.id_chuc_vu, ten_chuc_vu: item.ten_chuc_vu, salaryTables: [] });
      }
      map.get(item.id_chuc_vu)!.salaryTables.push(item);
    }
    return Array.from(map.values()).map((group) => ({
      ...group,
      salaryTables: group.salaryTables.sort(
        (a, b) => new Date(b.ngay_tao || b.ngay_danh_gia || 0).getTime() - new Date(a.ngay_tao || a.ngay_danh_gia || 0).getTime(),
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
    return positionGroups.filter(
      (group) => group.ten_chuc_vu?.toLowerCase().includes(query) || group.id_chuc_vu?.toLowerCase().includes(query),
    );
  }, [positionGroups, positionQuery]);

  const selectedGroup = positionGroups.find((group) => group.id_chuc_vu === selectedPositionId) || positionGroups[0];

  const activeCount = items.filter((item) => item.trang_thai === "AP_DUNG").length;
  const pendingCount = items.filter((item) => item.trang_thai === "KHONG_AP_DUNG").length;

  // Áp dụng ngay chỉ an toàn khi số bậc bảng chờ áp dụng bằng số bậc bảng đang áp dụng
  // (hoặc vị trí chưa có bảng nào) — khác số bậc bắt buộc phải mapping qua wizard.
  const bandCount = (item: CvuDanhGiaResponse) => item.bang_luong_chuc_vu?.length || 0;
  const groupNeedsMapping = (group: PositionGroup) => {
    const active = group.salaryTables.find((item) => item.trang_thai === "AP_DUNG");
    const activeBandCount = active ? bandCount(active) : 0;
    return group.salaryTables
      .filter((item) => item.trang_thai === "KHONG_AP_DUNG")
      .some((item) => activeBandCount > 0 && bandCount(item) !== activeBandCount);
  };

  const safePendingIds = useMemo(
    () =>
      positionGroups
        .filter((group) => !groupNeedsMapping(group))
        .flatMap((group) => group.salaryTables.filter((item) => item.trang_thai === "KHONG_AP_DUNG").map(getP1Id))
        .filter(Boolean),
    [positionGroups],
  );
  const unsafeGroups = useMemo(() => positionGroups.filter((group) => groupNeedsMapping(group)), [positionGroups]);

  const selectedGroupNeedsMapping = selectedGroup ? groupNeedsMapping(selectedGroup) : false;
  const selectedPendingIds = useMemo(
    () => (selectedGroup?.salaryTables || []).filter((item) => item.trang_thai === "KHONG_AP_DUNG").map(getP1Id).filter(Boolean),
    [selectedGroup],
  );

  const applyMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      const res = await DanhGiaAPI.applyP1SalaryDraft({
        ids,
        ngay_ap_dung: applyDate.format("YYYY-MM-DD"),
        ly_do: applyReason,
      });
      return res.data.data as P1ApplyResponse;
    },
    onSuccess: (result) => {
      messageApi.success(`Đã áp dụng ${result.so_chuc_vu_ap_dung} bảng P1 từ ${formatDate(result.ngay_ap_dung)}`);
      if (result.so_nhan_vien_bo_qua > 0) {
        messageApi.warning(`${result.so_nhan_vien_bo_qua} nhân viên bị bỏ qua do không xác định được bậc mới tương ứng`);
      }
      setApplyOpen(false);
      queryClient.invalidateQueries({ queryKey: p1Keys.danhGiaChucVu() });
    },
    onError: (err) => messageApi.error(getApiErrorMessage(err, "Không áp dụng được bảng P1 mới")),
  });

  const openApply = (scope: "position" | "all") => {
    const ids = scope === "position" ? selectedPendingIds : safePendingIds;
    if (!ids.length) {
      messageApi.warning("Không có bảng P1 chưa áp dụng nào có thể áp dụng ngay (số bậc không đổi)");
      return;
    }
    setApplyScope(scope);
    setApplyDate(firstDayOfNextMonth());
    setApplyOpen(true);
  };

  const goToMappingWizard = (idChucVu: string) => {
    navigate(`/dashboard/hr/position-salary-bands?id_chuc_vu=${idChucVu}`);
  };

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      {contextHolder}
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <PageHeader
          isDark={isDark}
          icon={<ApartmentOutlined />}
          title="Xem bảng bậc vị trí P1"
          subtitle="Chọn chức vụ để xem bảng P1 đang áp dụng, bảng chưa áp dụng và chi tiết từng bậc lương."
          extra={
            <Button type="primary" danger disabled={!safePendingIds.length} onClick={() => openApply("all")}>
              Áp dụng bảng P1 mới
            </Button>
          }
        />

        <Alert
          type="info"
          showIcon
          message="Chỉ áp dụng ngay khi số bậc không đổi"
          description="Nếu bảng chờ áp dụng có số bậc khác bảng đang áp dụng, hệ thống yêu cầu mapping bậc cũ sang bậc mới tại màn hình Nhập bậc lương vị trí trước khi áp dụng."
        />

        {unsafeGroups.length > 0 && (
          <Alert
            type="warning"
            showIcon
            message={`${unsafeGroups.length} chức vụ cần mapping bậc trước khi áp dụng`}
            description={
              <Space wrap>
                {unsafeGroups.map((group) => (
                  <Button key={group.id_chuc_vu} size="small" icon={<SwapOutlined />} onClick={() => goToMappingWizard(group.id_chuc_vu)}>
                    {group.ten_chuc_vu}
                  </Button>
                ))}
              </Space>
            }
          />
        )}

        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}><StatTile isDark={isDark} color="#2563eb" icon={<ApartmentOutlined />} title="Chức vụ có bảng P1" value={positionGroups.length} /></Col>
          <Col xs={24} md={8}><StatTile isDark={isDark} color="#16a34a" icon={<CheckCircleOutlined />} title="Bảng đang áp dụng" value={activeCount} /></Col>
          <Col xs={24} md={8}><StatTile isDark={isDark} color="#d97706" icon={<ClockCircleOutlined />} title="Bảng chưa áp dụng" value={pendingCount} /></Col>
        </Row>

        {positionGroups.length === 0 && !loading ? (
          <Card style={{ borderRadius: 18, background: colors.card }}>
            <EmptyState message="Chưa có bảng bậc lương P1" />
          </Card>
        ) : (
          <Row gutter={[16, 16]} align="top">
            <Col xs={24} lg={8}>
              <Card
                title="Chức vụ"
                loading={loading}
                style={{ borderRadius: 18, border: `1px solid ${colors.border}`, background: colors.card }}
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
                    filterOption={(input, option) => String(option?.label || "").toLowerCase().includes(input.toLowerCase())}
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
                      const activeTables = group.salaryTables.filter((item) => item.trang_thai === "AP_DUNG").length;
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
                            background: isSelected ? colors.active : colors.page,
                            color: colors.text,
                            cursor: "pointer",
                          }}
                        >
                          <Text strong style={{ color: colors.text }}>{group.ten_chuc_vu}</Text>
                          <div style={{ marginTop: 8 }}>
                            <StatusBadge value="AP_DUNG" labelMap={{ AP_DUNG: `${group.salaryTables.length} bảng` }} colorMap={{ AP_DUNG: "default" }} />
                            <StatusBadge value="AP_DUNG" labelMap={{ AP_DUNG: `${activeTables} áp dụng` }} colorMap={p1StatusColorMap} />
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
                style={{ borderRadius: 18, border: `1px solid ${colors.border}`, background: colors.card }}
                extra={
                  selectedGroupNeedsMapping ? (
                    <Button icon={<SwapOutlined />} onClick={() => selectedGroup && goToMappingWizard(selectedGroup.id_chuc_vu)}>
                      Mapping & áp dụng
                    </Button>
                  ) : (
                    <Button disabled={!selectedPendingIds.length} onClick={() => openApply("position")}>
                      Áp dụng chức vụ này
                    </Button>
                  )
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
                          locale={{ emptyText: <EmptyState message="Chưa có bảng bậc P1 cho chức vụ này" /> }}
                          columns={[
                            { title: "Mã bảng P1", render: (_: unknown, record: CvuDanhGiaResponse) => getP1Id(record) },
                            { title: "Ngày tạo", dataIndex: "ngay_tao", render: (value, record: CvuDanhGiaResponse) => formatDate(value || record.ngay_danh_gia) },
                            { title: "Lương mức giữa", dataIndex: "luong_muc_giua", align: "right", render: (value, record: CvuDanhGiaResponse) => `${formatMoney(value ?? record.luong_chuan)} VND` },
                            { title: "Số bậc", render: (_: unknown, record: CvuDanhGiaResponse) => record.bang_luong_chuc_vu?.length || 0 },
                            {
                              title: "Trạng thái",
                              dataIndex: "trang_thai",
                              render: (value: string) => <StatusBadge value={value} labelMap={p1StatusLabelMap} colorMap={p1StatusColorMap} />,
                            },
                            {
                              title: "Chi tiết",
                              render: (_: unknown, record: CvuDanhGiaResponse) => (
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
                    },
                  ]}
                />
              </Card>
            </Col>
          </Row>
        )}
      </Space>

      <Modal title="Chi tiết bậc lương P1" open={detailOpen} onCancel={() => setDetailOpen(false)} footer={null} width={860}>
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
                { title: "Tỷ lệ", dataIndex: "ty_le", render: (value: number) => `${value}%` },
                { title: "Lương", dataIndex: "luong", align: "right", render: (value: number) => `${formatMoney(value)} VND` },
                { title: "Ngày áp dụng", dataIndex: "ngay_ap_dung", render: formatDate },
                {
                  title: "Trạng thái",
                  dataIndex: "trang_thai",
                  render: (value: string) => <StatusBadge value={value} labelMap={p1StatusLabelMap} colorMap={p1StatusColorMap} />,
                },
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
        onOk={() => applyMutation.mutate(applyScope === "position" ? selectedPendingIds : safePendingIds)}
        confirmLoading={applyMutation.isPending}
      >
        <Space direction="vertical" style={{ width: "100%" }} size={12}>
          <Alert
            type="warning"
            showIcon
            message={`${applyScope === "position" ? selectedPendingIds.length : safePendingIds.length} bảng P1 chưa áp dụng sẽ được xử lý`}
            description="Hệ thống áp dụng từ ngày hiệu lực, chuyển bảng cũ sang ngừng áp dụng, tạo lịch sử lương/P1 và dùng cho kỳ lương tiếp theo."
          />
          <div>
            <Text strong>Ngày hiệu lực</Text>
            <DatePicker style={{ width: "100%", marginTop: 6 }} value={applyDate} format="DD/MM/YYYY" onChange={(value) => setApplyDate(value || firstDayOfNextMonth())} />
          </div>
          <div>
            <Text strong>Lý do</Text>
            <Input.TextArea rows={3} style={{ marginTop: 6 }} value={applyReason} onChange={(event) => setApplyReason(event.target.value)} />
          </div>
        </Space>
      </Modal>
    </div>
  );
};

export default HRXemBacLuongP1;

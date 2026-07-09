import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, Button, Card, Col, Input, InputNumber, Row, Select, Space, Table, Tabs, Typography, message } from "antd";
import type { ColumnsType } from "antd/es/table";
import { CheckCircleOutlined, CheckSquareOutlined, ReloadOutlined } from "@ant-design/icons";
import { useTheme } from "../../context/giaodiencontext";
import { P3API } from "../../services/api.p3";
import { p3Keys } from "../../services/p3/p3QueryKeys";
import PageHeader from "../../components/common/PageHeader";
import StatTile from "../../components/common/StatTile";
import StatusBadge from "../../components/common/StatusBadge";
import EmptyState from "../../components/common/EmptyState";
import FormModalLayout from "../../components/common/bocucmodalbieumau";
import { getApiErrorMessage } from "../../utils/apiError";
import { getP3StatusKey, p3StatusColorMap, p3StatusLabelMap } from "../../types/p3";
import type { GanKpiListItem } from "../../types/p3";

const { Text } = Typography;
const money = (v?: number | null) => new Intl.NumberFormat("vi-VN").format(Number(v || 0));
const now = new Date();
const MONTH_OPTIONS = Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: `Tháng ${i + 1}` }));

export default function BoardP3ApprovalPage() {
  const { isDark } = useTheme();
  const queryClient = useQueryClient();
  const [messageApi, contextHolder] = message.useMessage();

  const [thang, setThang] = useState<number>(now.getMonth() + 1);
  const [nam, setNam] = useState<number>(now.getFullYear());
  const [tab, setTab] = useState<"pending" | "history">("pending");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectScope, setRejectScope] = useState<string[]>([]);

  const colors = {
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
  };

  const filters = { thang, nam };
  const listQuery = useQuery({
    queryKey: p3Keys.ganKpiList(filters),
    queryFn: async () => (await P3API.listGanKpi(filters)).data.data as GanKpiListItem[],
  });

  const items = listQuery.data || [];
  const pending = items.filter((item) => item.trang_thai === "SUBMITTED");
  const history = items.filter((item) => ["APPROVED", "LOCKED"].includes(item.trang_thai));

  const stats = useMemo(
    () => ({
      pending: pending.length,
      approved: items.filter((i) => i.trang_thai === "APPROVED").length,
      locked: items.filter((i) => i.trang_thai === "LOCKED").length,
    }),
    [items, pending.length],
  );

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["p3", "gan-kpi"] });

  const approveMutation = useMutation({
    mutationFn: (ids: string[]) => P3API.approveGanKpiBatch({ ids }),
    onSuccess: (_, ids) => {
      messageApi.success(`Đã duyệt ${ids.length} KPI`);
      setSelectedIds([]);
      invalidate();
    },
    onError: (err) => messageApi.error(getApiErrorMessage(err, "Không duyệt được KPI")),
  });

  const rejectMutation = useMutation({
    mutationFn: () => P3API.rejectGanKpiBatch({ ids: rejectScope, phan_hoi_giam_doc: rejectReason }),
    onSuccess: () => {
      messageApi.success(`Đã yêu cầu chỉnh sửa ${rejectScope.length} KPI`);
      setRejectOpen(false);
      setRejectReason("");
      setSelectedIds([]);
      invalidate();
    },
    onError: (err) => messageApi.error(getApiErrorMessage(err, "Không gửi được yêu cầu chỉnh sửa")),
  });

  const openReject = (ids: string[]) => {
    setRejectScope(ids);
    setRejectReason("");
    setRejectOpen(true);
  };

  const pendingColumns: ColumnsType<GanKpiListItem> = [
    { title: "Nhân viên", dataIndex: "ten_nhan_vien" },
    { title: "Phòng ban", dataIndex: "nhan_vien_phong_ban", render: (v) => v || "--" },
    { title: "Chức vụ", dataIndex: "nhan_vien_chuc_vu", render: (v) => v || "--" },
    { title: "Trưởng phòng", dataIndex: "ten_truong_phong", render: (v) => v || "--" },
    {
      title: "Trạng thái",
      render: (_, record) => <StatusBadge value={getP3StatusKey(record)} labelMap={p3StatusLabelMap} colorMap={p3StatusColorMap} />,
    },
    {
      title: "Thao tác",
      render: (_, record) => (
        <Space>
          <Button size="small" type="primary" icon={<CheckCircleOutlined />} onClick={() => approveMutation.mutate([record.id])}>
            Duyệt
          </Button>
          <Button size="small" danger onClick={() => openReject([record.id])}>
            Yêu cầu chỉnh sửa
          </Button>
        </Space>
      ),
    },
  ];

  const historyColumns: ColumnsType<GanKpiListItem> = [
    { title: "Nhân viên", dataIndex: "ten_nhan_vien" },
    { title: "Phòng ban", dataIndex: "nhan_vien_phong_ban", render: (v) => v || "--" },
    {
      title: "Trạng thái",
      render: (_, record) => <StatusBadge value={getP3StatusKey(record)} labelMap={p3StatusLabelMap} colorMap={p3StatusColorMap} />,
    },
    { title: "Điểm KPI", dataIndex: "tong_diem", align: "right", render: (v) => (v === null ? "--" : v) },
    { title: "Lương P3 thực nhận", dataIndex: "luong_p3_thuc_nhan", align: "right", render: (v) => (v === null ? "--" : `${money(v)} VND`) },
  ];

  return (
    <div style={{ minHeight: "100vh" }}>
      {contextHolder}
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <PageHeader
          isDark={isDark}
          icon={<CheckSquareOutlined />}
          title="Duyệt KPI (P3)"
          subtitle="Đúng 2 hành động: Duyệt hoặc Yêu cầu chỉnh sửa. Không có hành động nào khác."
          extra={
            <Button icon={<ReloadOutlined />} loading={listQuery.isFetching} onClick={() => listQuery.refetch()}>
              Tải lại
            </Button>
          }
        />

        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}><StatTile isDark={isDark} color="#d97706" icon={<CheckSquareOutlined />} title="Chờ duyệt" value={stats.pending} /></Col>
          <Col xs={24} md={8}><StatTile isDark={isDark} color="#2563eb" icon={<CheckCircleOutlined />} title="Đã duyệt" value={stats.approved} /></Col>
          <Col xs={24} md={8}><StatTile isDark={isDark} color="#16a34a" icon={<CheckCircleOutlined />} title="Đã hoàn thành" value={stats.locked} /></Col>
        </Row>

        <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Row gutter={[12, 12]} align="middle" style={{ marginBottom: 14 }}>
            <Col xs={12} md={5}>
              <Select style={{ width: "100%" }} value={thang} onChange={setThang} options={MONTH_OPTIONS} />
            </Col>
            <Col xs={12} md={5}>
              <InputNumber style={{ width: "100%" }} value={nam} onChange={(v) => setNam(Number(v))} min={2000} max={2200} />
            </Col>
          </Row>

          <Tabs
            activeKey={tab}
            onChange={(key) => setTab(key as typeof tab)}
            items={[
              {
                key: "pending",
                label: `Chờ duyệt (${pending.length})`,
                children: (
                  <Space direction="vertical" size={12} style={{ width: "100%" }}>
                    {selectedIds.length > 0 && (
                      <Alert
                        type="info"
                        showIcon
                        message={`Đã chọn ${selectedIds.length} KPI`}
                        action={
                          <Space>
                            <Button size="small" type="primary" onClick={() => approveMutation.mutate(selectedIds)}>
                              Duyệt tất cả
                            </Button>
                            <Button size="small" danger onClick={() => openReject(selectedIds)}>
                              Yêu cầu chỉnh sửa tất cả
                            </Button>
                          </Space>
                        }
                      />
                    )}
                    <Table<GanKpiListItem>
                      rowKey="id"
                      loading={listQuery.isLoading}
                      dataSource={pending}
                      rowSelection={{ selectedRowKeys: selectedIds, onChange: (keys) => setSelectedIds(keys as string[]) }}
                      pagination={{ pageSize: 10 }}
                      locale={{ emptyText: <EmptyState message="Không có KPI nào chờ duyệt" /> }}
                      columns={pendingColumns}
                    />
                  </Space>
                ),
              },
              {
                key: "history",
                label: `Đã xử lý (${history.length})`,
                children: (
                  <Table<GanKpiListItem>
                    rowKey="id"
                    loading={listQuery.isLoading}
                    dataSource={history}
                    pagination={{ pageSize: 10 }}
                    locale={{ emptyText: <EmptyState message="Chưa có KPI đã duyệt/hoàn thành" /> }}
                    columns={historyColumns}
                  />
                ),
              },
            ]}
          />
        </Card>
      </Space>

      <FormModalLayout
        open={rejectOpen}
        setOpen={setRejectOpen}
        isDark={isDark}
        title="Yêu cầu chỉnh sửa"
        subtitle={`${rejectScope.length} KPI sẽ được trả về Nháp cho HR chỉnh sửa`}
        width={560}
        loading={rejectMutation.isPending}
        submitText="Gửi yêu cầu"
        onSubmit={() => {
          if (!rejectReason.trim()) {
            messageApi.warning("Nhập lý do yêu cầu chỉnh sửa");
            return;
          }
          rejectMutation.mutate();
        }}
      >
        <Text strong>Lý do *</Text>
        <Input.TextArea
          rows={4}
          style={{ marginTop: 6 }}
          maxLength={2000}
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          placeholder="Giải thích lý do cần chỉnh sửa để HR biết cần sửa gì"
        />
      </FormModalLayout>
    </div>
  );
}

import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, Button, Card, Col, InputNumber, Row, Select, Space, Table, Typography, message } from "antd";
import type { ColumnsType } from "antd/es/table";
import { CalendarOutlined, PlusOutlined, ReloadOutlined, SendOutlined } from "@ant-design/icons";
import { useTheme } from "../../../context/giaodiencontext";
import { P3API } from "../../../services/api.p3";
import { p3Keys } from "../../../services/p3/p3QueryKeys";
import PageHeader from "../../../components/common/PageHeader";
import StatusBadge from "../../../components/common/StatusBadge";
import EmptyState from "../../../components/common/EmptyState";
import FormModalLayout from "../../../components/common/bocucmodalbieumau";
import { getApiErrorMessage } from "../../../utils/apiError";
import { getP3StatusKey, p3StatusColorMap, p3StatusLabelMap } from "../../../types/p3";
import type { GanKpiListItem, KpiTargetInput } from "../../../types/p3";

const { Text } = Typography;
const money = (v?: number | null) => new Intl.NumberFormat("vi-VN").format(Number(v || 0));

const now = new Date();
const MONTH_OPTIONS = Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: `Tháng ${i + 1}` }));

export default function P3ListPage() {
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [messageApi, contextHolder] = message.useMessage();

  const [thang, setThang] = useState<number>(now.getMonth() + 1);
  const [nam, setNam] = useState<number>(now.getFullYear());
  const [statusFilter, setStatusFilter] = useState<string>();
  const [reviseTarget, setReviseTarget] = useState<GanKpiListItem | null>(null);
  const [reviseRows, setReviseRows] = useState<(KpiTargetInput & { id?: string })[]>([]);
  const [reviseOpen, setReviseOpen] = useState(false);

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
  const filtered = statusFilter ? items.filter((item) => getP3StatusKey(item) === statusFilter) : items;

  const stats = useMemo(
    () => ({
      total: items.length,
      needsRevision: items.filter((item) => getP3StatusKey(item) === "NEEDS_REVISION").length,
      submitted: items.filter((item) => item.trang_thai === "SUBMITTED").length,
      locked: items.filter((item) => item.trang_thai === "LOCKED").length,
    }),
    [items],
  );

  const detailQuery = useQuery({
    queryKey: p3Keys.ganKpiDetail(reviseTarget?.id || ""),
    queryFn: async () => (await P3API.getGanKpiDetail(reviseTarget!.id)).data.data,
    enabled: !!reviseTarget,
  });

  const openRevise = (record: GanKpiListItem) => {
    setReviseTarget(record);
    setReviseOpen(true);
  };

  useEffect(() => {
    if (detailQuery.data) {
      setReviseRows(
        (detailQuery.data.chi_tiet || []).map((row: any) => ({
          id: row.id,
          id_kpi: row.id_kpi,
          ten_kpi_snapshot: row.ten_kpi_snapshot,
          don_vi_tinh_snapshot: row.don_vi_tinh_snapshot,
          trong_so: row.trong_so_snapshot,
          diem_target: row.diem_target,
          ghi_chu: row.ghi_chu,
        })),
      );
    }
  }, [detailQuery.data]);

  const reviseMutation = useMutation({
    mutationFn: async () => {
      if (!reviseTarget) throw new Error("Thiếu dữ liệu");
      await P3API.updateGanKpi(reviseTarget.id, {
        cccd_nv: reviseTarget.cccd_nv,
        cccd_truong_phong: reviseTarget.cccd_truong_phong,
        thang: reviseTarget.thang,
        nam: reviseTarget.nam,
        tieu_chi: reviseRows,
      });
      return P3API.submitGanKpi(reviseTarget.id);
    },
    onSuccess: () => {
      messageApi.success("Đã sửa và gửi lại cho Giám đốc duyệt");
      setReviseOpen(false);
      queryClient.invalidateQueries({ queryKey: ["p3", "gan-kpi"] });
    },
    onError: (err) => messageApi.error(getApiErrorMessage(err, "Không gửi lại được KPI")),
  });

  const totalWeight = reviseRows.reduce((sum, item) => sum + Number(item.trong_so || 0), 0);

  const columns: ColumnsType<GanKpiListItem> = [
    { title: "Nhân viên", dataIndex: "ten_nhan_vien" },
    { title: "Phòng ban", dataIndex: "nhan_vien_phong_ban", render: (v) => v || "--" },
    { title: "Chức vụ", dataIndex: "nhan_vien_chuc_vu", render: (v) => v || "--" },
    { title: "Trưởng phòng", dataIndex: "ten_truong_phong", render: (v) => v || "--" },
    {
      title: "Trạng thái",
      render: (_, record) => (
        <StatusBadge value={getP3StatusKey(record)} labelMap={p3StatusLabelMap} colorMap={p3StatusColorMap} />
      ),
    },
    {
      title: "Lý do Giám đốc",
      dataIndex: "phan_hoi_giam_doc",
      ellipsis: true,
      render: (v) => v || "--",
    },
    { title: "Lương P3 thực nhận", dataIndex: "luong_p3_thuc_nhan", align: "right", render: (v) => (v === null ? "--" : `${money(v)} VND`) },
    {
      title: "Thao tác",
      render: (_, record) =>
        getP3StatusKey(record) === "NEEDS_REVISION" ? (
          <Button size="small" icon={<SendOutlined />} onClick={() => openRevise(record)}>
            Sửa & gửi lại
          </Button>
        ) : (
          "--"
        ),
    },
  ];

  return (
    <div style={{ minHeight: "100vh" }}>
      {contextHolder}
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <PageHeader
          isDark={isDark}
          icon={<CalendarOutlined />}
          title="Quản lý KPI (P3)"
          subtitle="Theo dõi KPI đã nhập theo tháng, sửa & gửi lại khi Giám đốc yêu cầu chỉnh sửa."
          extra={
            <Space wrap>
              <Button icon={<ReloadOutlined />} loading={listQuery.isFetching} onClick={() => listQuery.refetch()}>
                Tải lại
              </Button>
              <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate("/dashboard/manager/p3-kpi-manage/new")}>
                Tạo KPI mới
              </Button>
            </Space>
          }
        />

        <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Space direction="vertical" size={14} style={{ width: "100%" }}>
            <Row gutter={[12, 12]} align="middle">
              <Col xs={12} md={5}>
                <Select style={{ width: "100%" }} value={thang} onChange={setThang} options={MONTH_OPTIONS} />
              </Col>
              <Col xs={12} md={5}>
                <InputNumber style={{ width: "100%" }} value={nam} onChange={(v) => setNam(Number(v))} min={2000} max={2200} />
              </Col>
              <Col xs={24} md={8}>
                <Select
                  allowClear
                  style={{ width: "100%" }}
                  placeholder="Tất cả trạng thái"
                  value={statusFilter}
                  onChange={setStatusFilter}
                  options={Object.entries(p3StatusLabelMap).map(([value, label]) => ({ value, label }))}
                />
              </Col>
              <Col xs={24} md={6}>
                <Text type="secondary">
                  {stats.total} KPI · {stats.needsRevision} cần sửa · {stats.submitted} chờ duyệt · {stats.locked} hoàn thành
                </Text>
              </Col>
            </Row>

            <Table<GanKpiListItem>
              rowKey="id"
              loading={listQuery.isLoading}
              dataSource={filtered}
              scroll={{ x: 1100 }}
              pagination={{ pageSize: 10 }}
              locale={{
                emptyText: (
                  <EmptyState
                    message="Chưa có KPI nào cho kỳ này"
                    description="Bấm Tạo KPI mới để bắt đầu nhập KPI đầu tháng cho một phòng ban."
                    actionText="Tạo KPI mới"
                    onAction={() => navigate("/dashboard/manager/p3-kpi-manage/new")}
                  />
                ),
              }}
              columns={columns}
            />
          </Space>
        </Card>
      </Space>

      <FormModalLayout
        open={reviseOpen}
        setOpen={setReviseOpen}
        isDark={isDark}
        title={`Sửa KPI — ${reviseTarget?.ten_nhan_vien || ""}`}
        subtitle="Điều chỉnh chỉ tiêu theo phản hồi của Giám đốc rồi gửi lại."
        width={860}
        loading={reviseMutation.isPending}
        submitText="Lưu & gửi lại"
        onSubmit={() => {
          if (Math.abs(totalWeight - 100) > 0.001) {
            messageApi.warning("Tổng trọng số phải bằng 100");
            return;
          }
          reviseMutation.mutate();
        }}
      >
        {reviseTarget?.phan_hoi_giam_doc && (
          <Alert
            type="warning"
            showIcon
            style={{ marginBottom: 16 }}
            message="Lý do Giám đốc yêu cầu chỉnh sửa"
            description={reviseTarget.phan_hoi_giam_doc}
          />
        )}
        <Table
          rowKey={(r) => r.id || r.ten_kpi_snapshot || ""}
          dataSource={reviseRows}
          pagination={false}
          loading={detailQuery.isLoading}
          columns={[
            { title: "KPI", dataIndex: "ten_kpi_snapshot" },
            {
              title: "Trọng số (%)",
              dataIndex: "trong_so",
              width: 140,
              render: (v, record) => (
                <InputNumber
                  min={0}
                  max={100}
                  value={v}
                  style={{ width: "100%" }}
                  onChange={(value) =>
                    setReviseRows((rows) =>
                      rows.map((row) => (row === record ? { ...row, trong_so: Number(value || 0) } : row)),
                    )
                  }
                />
              ),
            },
            {
              title: "Chỉ tiêu",
              dataIndex: "diem_target",
              width: 140,
              render: (v, record) => (
                <InputNumber
                  min={0}
                  value={v}
                  style={{ width: "100%" }}
                  onChange={(value) =>
                    setReviseRows((rows) =>
                      rows.map((row) => (row === record ? { ...row, diem_target: Number(value || 0) } : row)),
                    )
                  }
                />
              ),
            },
          ]}
        />
        <Text type={Math.abs(totalWeight - 100) <= 0.001 ? "success" : "danger"} style={{ display: "block", marginTop: 12 }}>
          Tổng trọng số: {totalWeight}%
        </Text>
      </FormModalLayout>
    </div>
  );
}

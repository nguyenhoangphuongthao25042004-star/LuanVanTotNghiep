import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button, Card, Col, Input, Row, Select, Space, Table, Tabs, Typography, message } from "antd";
import type { ColumnsType } from "antd/es/table";
import { CheckCircleOutlined, ReloadOutlined, SendOutlined } from "@ant-design/icons";
import FormModalLayout from "../../components/common/bocucmodalbieumau";
import ConfirmationDialog from "../../components/common/ConfirmationDialog";
import PageHeader from "../../components/common/PageHeader";
import StatTile from "../../components/common/StatTile";
import StatusBadge from "../../components/common/StatusBadge";
import EmptyState from "../../components/common/EmptyState";
import { useTheme } from "../../context/giaodiencontext";
import { P3API } from "../../services/api.p3";
import { p3Keys } from "../../services/p3/p3QueryKeys";
import { getApiErrorMessage } from "../../utils/apiError";
import { getP3StatusKey, p3StatusColorMap, p3StatusLabelMap } from "../../types/p3";
import type { EvaluateScoreInput, GanKpiListItem, GanKpiResponse } from "../../types/p3";

const { Text } = Typography;
const money = (v?: number | null) => new Intl.NumberFormat("vi-VN").format(Number(v || 0));
const now = new Date();
const MONTH_OPTIONS = Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: `Tháng ${i + 1}` }));

export default function ManagerP3EvaluationPage() {
  const { isDark } = useTheme();
  const queryClient = useQueryClient();
  const [messageApi, contextHolder] = message.useMessage();

  const [thang, setThang] = useState<number | undefined>(now.getMonth() + 1);
  const [nam, setNam] = useState<number>(now.getFullYear());
  const [tab, setTab] = useState<"todo" | "history">("todo");
  const [evaluateTarget, setEvaluateTarget] = useState<GanKpiListItem | null>(null);
  const [evaluateOpen, setEvaluateOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [scores, setScores] = useState<Record<string, { diem_dat?: number; ghi_chu?: string }>>({});
  const [resolveTarget, setResolveTarget] = useState<{ ganKpiId: string; idPhanHoi: string } | null>(null);
  const [resolveOpen, setResolveOpen] = useState(false);
  const [resolveNote, setResolveNote] = useState("");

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
  const todo = items.filter((item) => item.trang_thai === "APPROVED");
  const history = items.filter((item) => item.trang_thai === "LOCKED");
  const openFeedbackCount = history.reduce(
    (sum, item) => sum + ((item as any).phan_hoi || []).filter((f: any) => f.trang_thai === "OPEN").length,
    0,
  );

  const detailQuery = useQuery({
    queryKey: p3Keys.ganKpiDetail(evaluateTarget?.id || ""),
    queryFn: async () => (await P3API.getGanKpiDetail(evaluateTarget!.id)).data.data as GanKpiResponse,
    enabled: !!evaluateTarget,
  });

  const openEvaluate = (record: GanKpiListItem) => {
    setEvaluateTarget(record);
    setScores({});
    setEvaluateOpen(true);
  };

  const evaluateMutation = useMutation({
    mutationFn: () => {
      const tieu_chi: EvaluateScoreInput[] = (detailQuery.data?.chi_tiet || []).map((row) => ({
        id: row.id,
        diem_dat: Number(scores[row.id]?.diem_dat || 0),
        ghi_chu: scores[row.id]?.ghi_chu,
      }));
      return P3API.evaluateGanKpi(evaluateTarget!.id, { tieu_chi });
    },
    onSuccess: () => {
      messageApi.success("Đã gửi đánh giá — không thể sửa lại");
      setConfirmOpen(false);
      setEvaluateOpen(false);
      queryClient.invalidateQueries({ queryKey: ["p3", "gan-kpi"] });
    },
    onError: (err) => {
      setConfirmOpen(false);
      messageApi.error(getApiErrorMessage(err, "Không gửi được đánh giá"));
    },
  });

  const chiTiet = detailQuery.data?.chi_tiet || [];
  const allScored = chiTiet.length > 0 && chiTiet.every((row) => Number(scores[row.id]?.diem_dat) >= 0 && scores[row.id]?.diem_dat !== undefined);

  const openResolve = (ganKpiId: string, idPhanHoi: string) => {
    setResolveTarget({ ganKpiId, idPhanHoi });
    setResolveNote("");
    setResolveOpen(true);
  };

  const resolveMutation = useMutation({
    mutationFn: (status: "RESOLVED" | "REJECTED") =>
      P3API.resolveFeedback(resolveTarget!.idPhanHoi, { trang_thai: status, phan_hoi_quan_ly: resolveNote }),
    onSuccess: () => {
      messageApi.success("Đã xử lý phản hồi nhân viên");
      setResolveOpen(false);
      queryClient.invalidateQueries({ queryKey: ["p3", "gan-kpi"] });
    },
    onError: (err) => messageApi.error(getApiErrorMessage(err, "Không xử lý được phản hồi")),
  });

  const todoColumns: ColumnsType<GanKpiListItem> = [
    { title: "Nhân viên", dataIndex: "ten_nhan_vien" },
    { title: "Chức vụ", dataIndex: "nhan_vien_chuc_vu", render: (v) => v || "--" },
    {
      title: "Trạng thái",
      render: (_, record) => <StatusBadge value={getP3StatusKey(record)} labelMap={p3StatusLabelMap} colorMap={p3StatusColorMap} />,
    },
    {
      title: "Thao tác",
      render: (_, record) => (
        <Button size="small" type="primary" icon={<SendOutlined />} onClick={() => openEvaluate(record)}>
          Đánh giá
        </Button>
      ),
    },
  ];

  const historyColumns: ColumnsType<GanKpiListItem> = [
    { title: "Nhân viên", dataIndex: "ten_nhan_vien" },
    { title: "Điểm KPI", dataIndex: "tong_diem", align: "right" },
    { title: "Lương P3 thực nhận", dataIndex: "luong_p3_thuc_nhan", align: "right", render: (v) => (v === null ? "--" : `${money(v)} VND`) },
    {
      title: "Phản hồi nhân viên",
      render: (_, record: any) => {
        const openFeedback = (record.phan_hoi || []).find((f: any) => f.trang_thai === "OPEN");
        if (!openFeedback) return "--";
        return (
          <Button size="small" onClick={() => openResolve(record.id, openFeedback.id_phan_hoi)}>
            Xử lý phản hồi
          </Button>
        );
      },
    },
  ];

  return (
    <div style={{ minHeight: "100vh" }}>
      {contextHolder}
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <PageHeader
          isDark={isDark}
          icon={<CheckCircleOutlined />}
          title="Đánh giá KPI (P3)"
          subtitle="Chỉ được: Đánh giá → Nhập kết quả → Gửi. Không sửa lại sau khi gửi."
          extra={
            <Button icon={<ReloadOutlined />} loading={listQuery.isFetching} onClick={() => listQuery.refetch()}>
              Tải lại
            </Button>
          }
        />

        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}><StatTile isDark={isDark} color="#d97706" icon={<SendOutlined />} title="Chờ đánh giá" value={todo.length} /></Col>
          <Col xs={24} md={8}><StatTile isDark={isDark} color="#16a34a" icon={<CheckCircleOutlined />} title="Đã hoàn thành" value={history.length} /></Col>
          <Col xs={24} md={8}><StatTile isDark={isDark} color="#dc2626" icon={<CheckCircleOutlined />} title="Phản hồi chờ xử lý" value={openFeedbackCount} /></Col>
        </Row>

        <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Row gutter={[12, 12]} align="middle" style={{ marginBottom: 14 }}>
            <Col xs={12} md={5}>
              <Select allowClear style={{ width: "100%" }} placeholder="Tất cả tháng" value={thang} onChange={setThang} options={MONTH_OPTIONS} />
            </Col>
            <Col xs={12} md={5}>
              <Select style={{ width: "100%" }} value={nam} onChange={setNam} options={[nam - 1, nam, nam + 1].map((y) => ({ value: y, label: String(y) }))} />
            </Col>
          </Row>

          <Tabs
            activeKey={tab}
            onChange={(key) => setTab(key as typeof tab)}
            items={[
              {
                key: "todo",
                label: `Chờ đánh giá (${todo.length})`,
                children: (
                  <Table<GanKpiListItem>
                    rowKey="id"
                    loading={listQuery.isLoading}
                    dataSource={todo}
                    pagination={{ pageSize: 10 }}
                    locale={{ emptyText: <EmptyState message="Không có KPI nào cần đánh giá" /> }}
                    columns={todoColumns}
                  />
                ),
              },
              {
                key: "history",
                label: `Đã hoàn thành (${history.length})`,
                children: (
                  <Table<GanKpiListItem>
                    rowKey="id"
                    loading={listQuery.isLoading}
                    dataSource={history}
                    pagination={{ pageSize: 10 }}
                    locale={{ emptyText: <EmptyState message="Chưa có KPI nào hoàn thành" /> }}
                    columns={historyColumns}
                  />
                ),
              },
            ]}
          />
        </Card>
      </Space>

      <FormModalLayout
        open={evaluateOpen}
        setOpen={setEvaluateOpen}
        isDark={isDark}
        title={`Đánh giá KPI — ${evaluateTarget?.ten_nhan_vien || ""}`}
        subtitle="Nhập điểm đạt cho từng tiêu chí. Sau khi gửi sẽ không sửa lại được."
        width={860}
        loading={detailQuery.isLoading}
        submitText="Gửi đánh giá"
        onSubmit={() => {
          if (!allScored) {
            messageApi.warning("Nhập điểm đạt cho tất cả tiêu chí");
            return;
          }
          setConfirmOpen(true);
        }}
      >
        <Table
          rowKey="id"
          dataSource={chiTiet}
          pagination={false}
          columns={[
            { title: "KPI", dataIndex: "ten_kpi_snapshot" },
            { title: "Trọng số", dataIndex: "trong_so_snapshot", width: 90, render: (v) => `${v}%` },
            { title: "Chỉ tiêu", dataIndex: "diem_target", width: 110 },
            {
              title: "Điểm đạt *",
              width: 140,
              render: (_, record) => (
                <input
                  type="number"
                  min={0}
                  style={{ width: "100%", padding: 6, borderRadius: 8, border: "1px solid #d9d9d9" }}
                  value={scores[record.id]?.diem_dat ?? ""}
                  onChange={(e) =>
                    setScores((prev) => ({ ...prev, [record.id]: { ...prev[record.id], diem_dat: Number(e.target.value) } }))
                  }
                />
              ),
            },
            {
              title: "Ghi chú",
              render: (_, record) => (
                <Input
                  value={scores[record.id]?.ghi_chu || ""}
                  onChange={(e) => setScores((prev) => ({ ...prev, [record.id]: { ...prev[record.id], ghi_chu: e.target.value } }))}
                />
              ),
            },
          ]}
        />
      </FormModalLayout>

      <ConfirmationDialog
        open={confirmOpen}
        setOpen={setConfirmOpen}
        isDark={isDark}
        title="Xác nhận gửi đánh giá"
        message="Sau khi gửi, kết quả sẽ được khóa và bạn không thể sửa lại. Tiếp tục?"
        confirmText="Gửi đánh giá"
        loading={evaluateMutation.isPending}
        onConfirm={() => evaluateMutation.mutate()}
      />

      <FormModalLayout
        open={resolveOpen}
        setOpen={setResolveOpen}
        isDark={isDark}
        title="Xử lý phản hồi nhân viên"
        width={520}
        loading={resolveMutation.isPending}
        submitText="Đã xử lý"
        onSubmit={() => resolveMutation.mutate("RESOLVED")}
        extraFooter={
          <Button danger onClick={() => resolveMutation.mutate("REJECTED")} loading={resolveMutation.isPending}>
            Từ chối phản hồi
          </Button>
        }
      >
        <Text strong>Ghi chú xử lý</Text>
        <Input.TextArea rows={4} style={{ marginTop: 6 }} value={resolveNote} onChange={(e) => setResolveNote(e.target.value)} />
      </FormModalLayout>
    </div>
  );
}

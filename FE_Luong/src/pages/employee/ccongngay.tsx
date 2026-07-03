import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Badge,
  Button,
  Card,
  Col,
  DatePicker,
  Drawer,
  Empty,
  Row,
  Space,
  Statistic,
  Table,
  Tag,
  Timeline,
  Typography,
  message,
} from "antd";
import {
  CalendarOutlined,
  ClockCircleOutlined,
  EyeOutlined,
  FileTextOutlined,
  ReloadOutlined,
  ScanOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { AttendanceAPI } from "../../services/api.chamcong";

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

const unwrap = (response: any) => response?.data?.data ?? response?.data ?? response;
const toArray = (response: any, keys: string[] = []) => {
  const data = unwrap(response);
  if (Array.isArray(data)) return data;
  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.rows)) return data.rows;
  return [];
};

const dateOnly = (value: any) => dayjs(value).format("DD/MM/YYYY");
const timeOnly = (value: any) => (value ? dayjs(value).format("HH:mm:ss") : "--");

export default function AttendanceHistoryPage({ isDark = false }: { isDark?: boolean }) {
  const [range, setRange] = useState<[dayjs.Dayjs, dayjs.Dayjs]>([dayjs().startOf("month"), dayjs()]);
  const [logs, setLogs] = useState<any[]>([]);
  const [otRequests, setOtRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedDay, setSelectedDay] = useState<any>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const grouped = useMemo(() => {
    const map = new Map<string, any>();
    logs.forEach((log) => {
      const rawTime = log.thoi_gian || log.thoi_gian_nhan_dien || log.created_at || log.ngay_log;
      const key = dayjs(rawTime || log.ngay_log).format("YYYY-MM-DD");
      const current = map.get(key) || { key, ngay: key, logs: [] };
      current.logs.push(log);
      map.set(key, current);
    });
    return Array.from(map.values())
      .map((item) => {
        const sorted = item.logs.sort((a: any, b: any) =>
          dayjs(a.thoi_gian || a.thoi_gian_nhan_dien || a.created_at).valueOf() -
          dayjs(b.thoi_gian || b.thoi_gian_nhan_dien || b.created_at).valueOf()
        );
        return {
          ...item,
          first: sorted[0],
          last: sorted[sorted.length - 1],
          count: sorted.length,
        };
      })
      .sort((a, b) => dayjs(b.ngay).valueOf() - dayjs(a.ngay).valueOf());
  }, [logs]);

  const stats = useMemo(() => ({
    days: grouped.length,
    logs: logs.length,
    face: logs.filter((item) => (item.nguon_cham_cong || item.loai_log || "").includes("FACE")).length,
    otPending: otRequests.filter((item) => ["CHO_PHE_DUYET", "PENDING"].includes(item.trang_thai || item.status)).length,
  }), [grouped.length, logs, otRequests]);

  const loadData = async () => {
    setLoading(true);
    try {
      const params = {
        tu_ngay: range[0].format("YYYY-MM-DD"),
        den_ngay: range[1].format("YYYY-MM-DD"),
      };
      const [logResponse, otResponse] = await Promise.all([
        AttendanceAPI.getMyLogs(params),
        AttendanceAPI.getMyDonOt(params).catch(() => ({ data: [] })),
      ]);
      setLogs(toArray(logResponse, ["logs", "log_cham_cong", "items"]));
      setOtRequests(toArray(otResponse, ["don_ot", "items"]));
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Không tải được nhật ký hiện diện");
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [range]);

  const columns = [
    {
      title: "Ngày",
      dataIndex: "ngay",
      width: 140,
      render: (value: string) => (
        <Space direction="vertical" size={0}>
          <Text strong>{dateOnly(value)}</Text>
          <Text type="secondary" style={{ fontSize: 12 }}>{dayjs(value).format("dddd")}</Text>
        </Space>
      ),
    },
    {
      title: "Log đầu",
      dataIndex: "first",
      width: 140,
      render: (value: any) => <Tag color="green">{timeOnly(value?.thoi_gian || value?.thoi_gian_nhan_dien || value?.created_at)}</Tag>,
    },
    {
      title: "Log cuối",
      dataIndex: "last",
      width: 140,
      render: (value: any) => <Tag color="blue">{timeOnly(value?.thoi_gian || value?.thoi_gian_nhan_dien || value?.created_at)}</Tag>,
    },
    {
      title: "Số log",
      dataIndex: "count",
      width: 100,
      align: "center" as const,
      render: (value: number) => <Badge count={value} showZero color="#1890ff" />,
    },
    {
      title: "Nguồn",
      dataIndex: "logs",
      render: (value: any[]) => (
        <Space wrap>
          {Array.from(new Set(value.map((item) => item.nguon_cham_cong || item.loai_log || "FACE_SCAN"))).map((source) => (
            <Tag key={source} color={String(source).includes("FACE") ? "purple" : "default"}>{String(source)}</Tag>
          ))}
        </Space>
      ),
    },
    {
      title: "Chi tiết",
      width: 100,
      render: (_: any, record: any) => (
        <Button
          size="small"
          icon={<EyeOutlined />}
          onClick={() => {
            setSelectedDay(record);
            setDrawerOpen(true);
          }}
        />
      ),
    },
  ];

  return (
    <div style={{ padding: 24, minHeight: "100vh", background: isDark ? "#0f172a" : "#f5f7fb" }}>
      <Card style={{ marginBottom: 16, borderRadius: 8 }}>
        <Row justify="space-between" align="middle" gutter={[16, 16]}>
          <Col>
            <Title level={4} style={{ margin: 0 }}>
              <ScanOutlined style={{ color: "#1890ff", marginRight: 8 }} />
              Nhật ký hiện diện
            </Title>
            <Text type="secondary">Dữ liệu log thô từ máy/face scan của chính bạn. Màn này chỉ xem, không tự sửa log.</Text>
          </Col>
          <Col>
            <Space wrap>
              <RangePicker
                value={range}
                format="DD/MM/YYYY"
                onChange={(value) => value && setRange([value[0]!, value[1]!])}
              />
              <Button icon={<ReloadOutlined />} onClick={loadData} loading={loading}>Làm mới</Button>
            </Space>
          </Col>
        </Row>
      </Card>

      <Alert
        type="info"
        showIcon
        style={{ marginBottom: 16 }}
        message="Nếu log thiếu hoặc ngày công tính sai, hãy tạo Đơn bổ sung công ở màn Bảng công cá nhân trước khi HR chốt kỳ."
      />

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} md={6}><Card><Statistic title="Ngày có log" value={stats.days} prefix={<CalendarOutlined />} /></Card></Col>
        <Col xs={24} md={6}><Card><Statistic title="Tổng log" value={stats.logs} prefix={<ClockCircleOutlined />} /></Card></Col>
        <Col xs={24} md={6}><Card><Statistic title="Face scan" value={stats.face} prefix={<ScanOutlined />} /></Card></Col>
        <Col xs={24} md={6}><Card><Statistic title="OT chờ duyệt" value={stats.otPending} prefix={<FileTextOutlined />} /></Card></Col>
      </Row>

      <Card style={{ borderRadius: 8 }} title={<Space><ClockCircleOutlined /> Log ra/vào theo ngày</Space>}>
        <Table
          rowKey="key"
          loading={loading}
          dataSource={grouped}
          columns={columns}
          locale={{ emptyText: <Empty description="Không có log trong khoảng ngày đã chọn" /> }}
          scroll={{ x: 900 }}
        />
      </Card>

      <Drawer
        width={560}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={<Space><CalendarOutlined /> Log ngày {dateOnly(selectedDay?.ngay)}</Space>}
      >
        {selectedDay ? (
          <Timeline
            items={selectedDay.logs.map((log: any) => {
              const time = log.thoi_gian || log.thoi_gian_nhan_dien || log.created_at;
              return {
                color: String(log.loai_log || log.nguon_cham_cong || "").includes("OUT") ? "red" : "green",
                children: (
                  <Space direction="vertical" size={0}>
                    <Text strong>{timeOnly(time)}</Text>
                    <Text>{log.loai_log || log.hanh_dong || "FACE_SCAN"}</Text>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {log.nguon_cham_cong || log.thiet_bi || log.may_cham_cong || "Máy chấm công"}
                    </Text>
                  </Space>
                ),
              };
            })}
          />
        ) : <Empty />}
      </Drawer>
    </div>
  );
}

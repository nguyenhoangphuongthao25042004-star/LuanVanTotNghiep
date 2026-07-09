import { useEffect, useMemo, useState } from "react";
import { Button, Col, Descriptions, Drawer, Empty, Input, InputNumber, Row, Segmented, Space, Table, Typography, message } from "antd";
import { CheckOutlined, CloseOutlined, EyeOutlined, ReloadOutlined, SearchOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { PayrollAPI } from "../../../services/api.bangluong";
import { getPayrollErrorMessage } from "../../../utils/payrollErrorMap";
import { PayrollStatusBadge } from "../../../components/payroll/statusMaps";
import PayrollVersionCompare from "./PayrollVersionCompare";
import type { KyLuong } from "./PayrollManagementPage";

const { Text, Title } = Typography;
const formatDateTime = (value?: string | null) => (value ? dayjs(value).format("DD/MM/YYYY HH:mm") : "--");

interface Props {
  period?: KyLuong;
  onResolved: () => void;
}

export default function PayrollAdjustmentTab({ period, onResolved }: Props) {
  const [messageApi, contextHolder] = message.useMessage();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [view, setView] = useState<"pending" | "history">("pending");
  const [selected, setSelected] = useState<any>(null);
  const [tang, setTang] = useState<number>(0);
  const [giam, setGiam] = useState<number>(0);
  const [lyDo, setLyDo] = useState("");
  const [preview, setPreview] = useState<any>(null);
  const [previewing, setPreviewing] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    if (!period?.id_ky_luong) {
      setItems([]);
      return;
    }
    setLoading(true);
    try {
      const res = await PayrollAPI.listSalaryFeedbacks({ id_ky_luong: period.id_ky_luong });
      setItems(res.data?.data || []);
    } catch (error) {
      messageApi.error(getPayrollErrorMessage(error, "Không tải được phản hồi điều chỉnh lương"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period?.id_ky_luong]);

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return items.filter((item) => {
      const matchesView = view === "pending" ? item.trang_thai === "OPEN" : item.trang_thai !== "OPEN";
      const matchesKeyword = !q || [item.ten_nhan_vien, item.cccd_nv, item.noi_dung].some((v) => String(v || "").toLowerCase().includes(q));
      return matchesView && matchesKeyword;
    });
  }, [items, keyword, view]);

  const stats = useMemo(
    () => ({
      pending: items.filter((i) => i.trang_thai === "OPEN").length,
      approved: items.filter((i) => i.trang_thai === "RESOLVED").length,
      rejected: items.filter((i) => i.trang_thai === "REJECTED").length,
    }),
    [items],
  );

  const openReview = (record: any) => {
    setSelected(record);
    setTang(0);
    setGiam(0);
    setLyDo("");
    setPreview(null);
  };

  const runPreview = async () => {
    if (!selected) return;
    setPreviewing(true);
    try {
      const res = await PayrollAPI.previewSalaryFeedback(selected.id_phan_hoi, {
        dieu_chinh_ky_truoc_tang: tang,
        dieu_chinh_ky_truoc_giam: giam,
        ly_do_dieu_chinh_ky_truoc: lyDo,
      });
      setPreview(res.data?.data);
    } catch (error) {
      messageApi.error(getPayrollErrorMessage(error, "Không xem trước được chênh lệch"));
    } finally {
      setPreviewing(false);
    }
  };

  const approve = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await PayrollAPI.adjustSalaryFeedback(selected.id_phan_hoi, {
        dieu_chinh_ky_truoc_tang: tang,
        dieu_chinh_ky_truoc_giam: giam,
        ly_do_dieu_chinh_ky_truoc: lyDo,
      });
      messageApi.success("Đã duyệt và áp dụng điều chỉnh — hệ thống đã tạo phiên bản mới cho phiếu lương");
      setSelected(null);
      await load();
      onResolved();
    } catch (error) {
      messageApi.error(getPayrollErrorMessage(error, "Không áp dụng được điều chỉnh"));
    } finally {
      setSaving(false);
    }
  };

  const reject = async () => {
    if (!selected) return;
    if (!lyDo.trim()) {
      messageApi.warning("Nhập lý do từ chối trước khi xác nhận");
      return;
    }
    setSaving(true);
    try {
      await PayrollAPI.resolveSalaryFeedback(selected.id_phan_hoi, { trang_thai: "REJECTED", phan_hoi_hr: lyDo });
      messageApi.success("Đã từ chối yêu cầu điều chỉnh");
      setSelected(null);
      await load();
      onResolved();
    } catch (error) {
      messageApi.error(getPayrollErrorMessage(error, "Không từ chối được yêu cầu"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      {contextHolder}
      <Space direction="vertical" size={14} style={{ width: "100%" }}>
        <Row gutter={[16, 16]}>
          <Col xs={8}><Text type="secondary">Pending</Text><Title level={4} style={{ margin: 0 }}>{stats.pending}</Title></Col>
          <Col xs={8}><Text type="secondary">Approved</Text><Title level={4} style={{ margin: 0 }}>{stats.approved}</Title></Col>
          <Col xs={8}><Text type="secondary">Rejected</Text><Title level={4} style={{ margin: 0 }}>{stats.rejected}</Title></Col>
        </Row>

        <Row gutter={[12, 12]} align="middle">
          <Col xs={24} md={8}>
            <Input allowClear prefix={<SearchOutlined />} placeholder="Tìm nhân viên, nội dung..." value={keyword} onChange={(e) => setKeyword(e.target.value)} />
          </Col>
          <Col xs={24} md={8}>
            <Segmented
              value={view}
              onChange={(v) => setView(v as "pending" | "history")}
              options={[
                { label: "Pending", value: "pending" },
                { label: "History", value: "history" },
              ]}
            />
          </Col>
          <Col xs={24} md={8}>
            <Button icon={<ReloadOutlined />} onClick={load} loading={loading}>Tải lại</Button>
          </Col>
        </Row>

        <Table
          rowKey="id_phan_hoi"
          loading={loading}
          dataSource={filtered}
          scroll={{ x: 1000 }}
          pagination={{ pageSize: 10 }}
          locale={{ emptyText: <Empty description="Không có phản hồi điều chỉnh nào" /> }}
          columns={[
            { title: "Nhân viên", dataIndex: "ten_nhan_vien", render: (v, r: any) => v || r.cccd_nv },
            { title: "Nội dung", dataIndex: "noi_dung", ellipsis: true },
            { title: "Trạng thái", dataIndex: "trang_thai", width: 130, render: (v) => <PayrollStatusBadge kind="feedback" value={v} /> },
            { title: "Hướng xử lý", dataIndex: "huong_xu_ly", width: 160, render: (v) => v || "--" },
            { title: "Ngày gửi", dataIndex: "created_at", width: 160, render: formatDateTime },
            {
              title: "Thao tác",
              width: 100,
              render: (_, record: any) => (
                <Button size="small" icon={<EyeOutlined />} onClick={() => openReview(record)}>
                  Review
                </Button>
              ),
            },
          ]}
        />
      </Space>

      <Drawer open={Boolean(selected)} width={640} title="Review phản hồi điều chỉnh lương" onClose={() => setSelected(null)}>
        {selected && (
          <Space direction="vertical" size={16} style={{ width: "100%" }}>
            <Descriptions bordered size="small" column={1}>
              <Descriptions.Item label="Nhân viên">{selected.ten_nhan_vien || selected.cccd_nv}</Descriptions.Item>
              <Descriptions.Item label="Nội dung phản hồi">{selected.noi_dung}</Descriptions.Item>
              {selected.tep_dinh_kem && (
                <Descriptions.Item label="Tệp đính kèm">
                  <a href={selected.tep_dinh_kem} target="_blank" rel="noreferrer">
                    Xem tệp
                  </a>
                </Descriptions.Item>
              )}
              <Descriptions.Item label="Trạng thái">
                <PayrollStatusBadge kind="feedback" value={selected.trang_thai} />
              </Descriptions.Item>
            </Descriptions>

            {selected.trang_thai === "OPEN" ? (
              <>
                <Row gutter={12}>
                  <Col span={12}>
                    <Text strong style={{ display: "block", marginBottom: 6 }}>
                      Điều chỉnh tăng
                    </Text>
                    <InputNumber min={0} style={{ width: "100%" }} value={tang} onChange={(v) => setTang(Number(v || 0))} />
                  </Col>
                  <Col span={12}>
                    <Text strong style={{ display: "block", marginBottom: 6 }}>
                      Điều chỉnh giảm
                    </Text>
                    <InputNumber min={0} style={{ width: "100%" }} value={giam} onChange={(v) => setGiam(Number(v || 0))} />
                  </Col>
                </Row>
                <div>
                  <Text strong style={{ display: "block", marginBottom: 6 }}>
                    Lý do (dùng cho cả duyệt và từ chối)
                  </Text>
                  <Input.TextArea rows={3} value={lyDo} onChange={(e) => setLyDo(e.target.value)} placeholder="Giải thích lý do xử lý" />
                </div>

                <Space>
                  <Button onClick={runPreview} loading={previewing}>
                    Preview Difference
                  </Button>
                </Space>

                {preview && <PayrollVersionCompare result={preview} />}

                <Space>
                  <Button type="primary" icon={<CheckOutlined />} loading={saving} onClick={approve}>
                    Approve
                  </Button>
                  <Button danger icon={<CloseOutlined />} loading={saving} onClick={reject}>
                    Reject
                  </Button>
                </Space>
              </>
            ) : (
              <Descriptions bordered size="small" column={1}>
                <Descriptions.Item label="Hướng xử lý">{selected.huong_xu_ly || "--"}</Descriptions.Item>
                <Descriptions.Item label="Phản hồi HR">{selected.phan_hoi_hr || "--"}</Descriptions.Item>
                <Descriptions.Item label="Ngày xử lý">{formatDateTime(selected.resolved_at)}</Descriptions.Item>
              </Descriptions>
            )}
          </Space>
        )}
      </Drawer>
    </div>
  );
}

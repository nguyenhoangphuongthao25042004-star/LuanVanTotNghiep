import {
  Alert,
  Button,
  Card,
  Col,
  DatePicker,
  Empty,
  Input,
  InputNumber,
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
  CheckCircleOutlined,
  FileDoneOutlined,
  SaveOutlined,
} from "@ant-design/icons";
import { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import { useTheme } from "../../context/giaodiencontext";
import { DanhGiaAPI } from "../../services/api.danhgia";

const { Title, Text } = Typography;

type PositionSalaryRow = {
  id_chuc_vu: string;
  ten_chuc_vu: string;
  luong_muc_giua: number | null;
};

const formatMoney = (value: number) =>
  new Intl.NumberFormat("vi-VN").format(Number(value || 0));

const formatDate = (value?: string) => (value ? dayjs(value).format("DD/MM/YYYY") : "--");

const firstDayOfNextMonth = () => dayjs().add(1, "month").startOf("month");

const toApplyId = (item: any) => item.id_cau_hinh_p1 || item.id_cvu_danhgia;

const HRBacLuongViTri = () => {
  const { isDark } = useTheme();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [positions, setPositions] = useState<PositionSalaryRow[]>([]);
  const [salaryItems, setSalaryItems] = useState<any[]>([]);
  const [draftRows, setDraftRows] = useState<PositionSalaryRow[]>([]);
  const [preview, setPreview] = useState<any>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [applyOpen, setApplyOpen] = useState(false);
  const [applyDate, setApplyDate] = useState(firstDayOfNextMonth());
  const [applyReason, setApplyReason] = useState("HR áp dụng lương P1 mới cho công ty");
  const [createdDraftIds, setCreatedDraftIds] = useState<string[]>([]);
  const [manualPositionId, setManualPositionId] = useState<string>();
  const [manualSalary, setManualSalary] = useState<number | null>(null);
  const [bandMapping, setBandMapping] = useState<Array<{ id_chuc_vu: string; ten_chuc_vu: string; tu_bac: number; den_bac?: number; luong_cu?: number; luong_moi?: number }>>([]);

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
    text: isDark ? "#f8fafc" : "#111827",
    sub: isDark ? "#94a3b8" : "#64748b",
    soft: isDark ? "#111827" : "#f8fafc",
  };

  const pendingIds = useMemo(
    () =>
      salaryItems
        .filter((item) => item.trang_thai === "KHONG_AP_DUNG")
        .map(toApplyId)
        .filter(Boolean),
    [salaryItems],
  );

  const pendingPositionCount = useMemo(
    () =>
      new Set(
        salaryItems
          .filter((item) => item.trang_thai === "KHONG_AP_DUNG")
          .map((item) => item.id_chuc_vu),
      ).size,
    [salaryItems],
  );

  const fetchData = async () => {
    setLoading(true);
    try {
      const [templateRes, salaryRes] = await Promise.all([
        DanhGiaAPI.getP1TemplatePositions(),
        DanhGiaAPI.getDanhGiaChucVu(),
      ]);
      setPositions(templateRes.data.data || []);
      setSalaryItems(salaryRes.data.data || []);
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Không tải được dữ liệu P1");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const previewRows = async (rows: PositionSalaryRow[]) => {
    if (!rows.length) {
      message.warning("Chưa có dòng lương mức giữa để kiểm tra");
      return;
    }

    setSaving(true);
    try {
      const res = await DanhGiaAPI.previewP1SalaryDraft(rows);
      setPreview(res.data.data);
      setPreviewOpen(true);
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Không preview được bảng P1");
    } finally {
      setSaving(false);
    }
  };

  const addManualRow = () => {
    const position = positions.find((item) => item.id_chuc_vu === manualPositionId);
    if (!position) {
      message.warning("Chọn chức vụ cần nhập lương mức giữa");
      return;
    }
    if (!manualSalary || manualSalary <= 0) {
      message.warning("Nhập lương mức giữa lớn hơn 0");
      return;
    }

    const row = { ...position, luong_muc_giua: manualSalary };
    const nextRows = [row];
    setDraftRows(nextRows);
    previewRows(nextRows);
  };

  const confirmDraft = async () => {
    setSaving(true);
    try {
      const res = await DanhGiaAPI.createP1SalaryDraft(draftRows);
      const created = res.data.data?.data || [];
      setCreatedDraftIds(created.map(toApplyId).filter(Boolean));
      setPreviewOpen(false);
      message.success("Đã lưu nháp bảng bậc P1 ở trạng thái Không áp dụng");
      fetchData();
    } catch (error: any) {
      const responsePreview = error?.response?.data?.preview;
      if (responsePreview) {
        setPreview(responsePreview);
        setPreviewOpen(true);
      }
      message.error(error?.response?.data?.message || "Không lưu được nháp P1");
    } finally {
      setSaving(false);
    }
  };

  const applyDraft = async () => {
    if (!bandMapping.length || bandMapping.some((item) => !item.den_bac)) {
      message.warning("HR cần chọn đầy đủ mapping bậc cũ sang bậc mới");
      return;
    }
    setSaving(true);
    try {
      const ids = createdDraftIds.length ? createdDraftIds : pendingIds;
      const res = await DanhGiaAPI.applyP1SalaryDraft({
        ids,
        ngay_ap_dung: applyDate.format("YYYY-MM-DD"),
        ly_do: applyReason,
        bac_mapping: bandMapping.map(({ id_chuc_vu, tu_bac, den_bac }) => ({
          id_chuc_vu,
          tu_bac,
          den_bac: Number(den_bac),
        })),
      });
      const result = res.data.data;
      message.success("Đã áp dụng lương P1 mới cho công ty");
      if (result?.so_quyet_dinh_luong_da_tao !== undefined) {
        message.info(`Đã tạo ${result.so_quyet_dinh_luong_da_tao} quyết định lương, hiệu lực ${formatDate(result.ngay_ap_dung)}`);
      }
      setCreatedDraftIds([]);
      setDraftRows([]);
      setApplyOpen(false);
      fetchData();
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Không áp dụng được bảng P1 mới");
    } finally {
      setSaving(false);
    }
  };

  const openApplyModal = () => {
    const ids = new Set(createdDraftIds.length ? createdDraftIds : pendingIds);
    const drafts = salaryItems.filter((item) => ids.has(toApplyId(item)));
    const rows: typeof bandMapping = [];
    for (const draft of drafts) {
      const active = salaryItems.find(
        (item) => item.id_chuc_vu === draft.id_chuc_vu && item.trang_thai === "AP_DUNG",
      );
      for (const oldBand of active?.bang_luong_chuc_vu || []) {
        rows.push({
          id_chuc_vu: draft.id_chuc_vu,
          ten_chuc_vu: draft.ten_chuc_vu,
          tu_bac: Number(oldBand.bac),
          luong_cu: Number(oldBand.luong),
        });
      }
    }
    setBandMapping(rows);
    setApplyDate(firstDayOfNextMonth());
    setApplyOpen(true);
  };

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <Card style={{ borderRadius: 8, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Row justify="space-between" align="middle" gutter={[16, 16]}>
            <Col>
              <Title level={3} style={{ margin: 0, color: colors.text }}>Nhập bậc lương vị trí P1</Title>
              <Text style={{ color: colors.sub }}>
                HR nhập lương mức giữa, hệ thống tự tính các bậc và lưu bảng mới ở trạng thái Không áp dụng.
              </Text>
            </Col>
            <Col>
              <Space wrap>
                <Button
                  danger
                  type="primary"
                  icon={<CheckCircleOutlined />}
                  disabled={!createdDraftIds.length && !pendingIds.length}
                  loading={saving}
                  onClick={openApplyModal}
                >
                  Áp dụng P1 mới
                </Button>
              </Space>
            </Col>
          </Row>
        </Card>

        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}><Card style={{ borderRadius: 8, background: colors.card }}><Statistic title="Chức vụ trong mẫu" value={positions.length} /></Card></Col>
          <Col xs={24} md={8}><Card style={{ borderRadius: 8, background: colors.card }}><Statistic title="Dòng đang nhập" value={draftRows.length} /></Card></Col>
          <Col xs={24} md={8}><Card style={{ borderRadius: 8, background: colors.card }}><Statistic title="Chức vụ chờ áp dụng" value={pendingPositionCount} /></Card></Col>
        </Row>

        <Alert
          type="info"
          showIcon
          message="Luồng xử lý"
          description="HR nhập trực tiếp lương mức giữa. Khi áp dụng, HR phải mapping rõ từng bậc cũ sang bậc mới; hệ thống không tự đoán bậc thay thế."
        />

        <Row gutter={[16, 16]} align="top">
          <Col xs={24} lg={9}>
            <Card
              title="Nhập trực tiếp một chức vụ"
              loading={loading}
              style={{ borderRadius: 8, background: colors.card, borderColor: colors.border }}
            >
              <Space direction="vertical" size={14} style={{ width: "100%" }}>
                <div>
                  <Text strong>Chức vụ</Text>
                  <Select
                    showSearch
                    placeholder="Chọn chức vụ"
                    optionFilterProp="label"
                    style={{ width: "100%", marginTop: 6 }}
                    value={manualPositionId}
                    onChange={setManualPositionId}
                    options={positions.map((item) => ({
                      value: item.id_chuc_vu,
                      label: `${item.ten_chuc_vu} (${item.id_chuc_vu})`,
                    }))}
                  />
                </div>
                <div>
                  <Text strong>Lương mức giữa</Text>
                  <InputNumber
                    min={0}
                    style={{ width: "100%", marginTop: 6 }}
                    value={manualSalary || undefined}
                    formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                    parser={(value) => Number(String(value || "").replace(/,/g, "")) as any}
                    addonAfter="VND"
                    onChange={(value) => setManualSalary(Number(value || 0))}
                  />
                </div>
                <Button
                  type="primary"
                  icon={<SaveOutlined />}
                  loading={saving}
                  onClick={addManualRow}
                  block
                >
                  Kiểm tra và lưu nháp
                </Button>
              </Space>
            </Card>
          </Col>

          <Col xs={24} lg={15}>
            <Card
              title="Dữ liệu vừa nhập"
              loading={loading}
              style={{ borderRadius: 8, background: colors.card, borderColor: colors.border }}
              extra={
                <Button
                  icon={<FileDoneOutlined />}
                  disabled={!draftRows.length}
                  loading={saving}
                  onClick={() => previewRows(draftRows)}
                >
                  Mở review
                </Button>
              }
            >
              <Table
                rowKey={(record) => `${record.id_chuc_vu}-${record.ten_chuc_vu}`}
                dataSource={draftRows}
                pagination={{ pageSize: 8 }}
                locale={{ emptyText: <Empty description="Chưa upload file hoặc nhập trực tiếp" /> }}
                columns={[
                  { title: "Mã chức vụ", dataIndex: "id_chuc_vu", width: 120 },
                  { title: "Chức vụ", dataIndex: "ten_chuc_vu" },
                  {
                    title: "Lương mức giữa",
                    dataIndex: "luong_muc_giua",
                    align: "right",
                    render: (value) => `${formatMoney(value)} VND`,
                  },
                ]}
              />
            </Card>
          </Col>
        </Row>
      </Space>

      <Modal
        title="Review bảng bậc P1 trước khi lưu nháp"
        open={previewOpen}
        onCancel={() => setPreviewOpen(false)}
        width={980}
        okText="Xác nhận lưu nháp"
        onOk={confirmDraft}
        confirmLoading={saving}
        okButtonProps={{ disabled: !preview || preview.so_dong_loi > 0 }}
      >
        {preview && (
          <Space direction="vertical" style={{ width: "100%" }} size={12}>
            <Alert
              type={preview.so_dong_loi > 0 ? "warning" : "success"}
              showIcon
              message={`${preview.so_dong_hop_le}/${preview.tong_dong} dòng hợp lệ`}
              description={`Cấu hình ${preview.cau_hinh_luong?.id || ""}: bậc giữa ${preview.bac_giua || "--"}, bước nhảy ${preview.buoc_nhay || "--"}%.`}
            />
            <Table
              rowKey="row_index"
              dataSource={preview.rows || []}
              pagination={{ pageSize: 6 }}
              expandable={{
                expandedRowRender: (record: any) => (
                  <Table
                    rowKey="bac"
                    dataSource={record.bang_bac || []}
                    pagination={false}
                    size="small"
                    columns={[
                      { title: "Bậc", dataIndex: "bac" },
                      { title: "Tỷ lệ", dataIndex: "ty_le", render: (value) => `${value}%` },
                      { title: "Lương", dataIndex: "luong", align: "right", render: (value) => `${formatMoney(value)} VND` },
                    ]}
                  />
                ),
              }}
              columns={[
                { title: "Dòng", dataIndex: "row_index", width: 80 },
                { title: "Chức vụ", dataIndex: "ten_chuc_vu" },
                { title: "Lương mức giữa", dataIndex: "luong_muc_giua", align: "right", render: (value) => `${formatMoney(value)} VND` },
                { title: "Trạng thái", dataIndex: "hop_le", render: (value) => value ? <Tag color="green">Hợp lệ</Tag> : <Tag color="red">Lỗi</Tag> },
                { title: "Lỗi", dataIndex: "loi", render: (value: string[]) => value?.join(", ") || "--" },
              ]}
            />
          </Space>
        )}
      </Modal>

      <Modal
        title="Áp dụng lương P1 mới cho công ty"
        open={applyOpen}
        onCancel={() => setApplyOpen(false)}
        width={1080}
        okText="Áp dụng"
        onOk={applyDraft}
        confirmLoading={saving}
      >
        <Space direction="vertical" style={{ width: "100%" }} size={12}>
          <Alert
            type="warning"
            showIcon
            message={`${createdDraftIds.length || pendingIds.length} bảng P1 chưa áp dụng sẽ được xử lý`}
            description="Hệ thống chọn bảng mới nhất theo từng chức vụ, chuyển bảng cũ sang ngừng áp dụng và tạo quyết định lương cho nhân viên từ ngày hiệu lực."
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
          <div>
            <Text strong>Preview mapping bậc và mức lương</Text>
            <Table
              style={{ marginTop: 8 }}
              rowKey={(record) => `${record.id_chuc_vu}-${record.tu_bac}`}
              dataSource={bandMapping}
              pagination={false}
              locale={{ emptyText: <Empty description="Không tìm thấy bảng P1 cũ để lập mapping" /> }}
              columns={[
                { title: "Chức vụ", dataIndex: "ten_chuc_vu" },
                { title: "Bậc cũ", dataIndex: "tu_bac", width: 90, align: "center" },
                { title: "Lương cũ", dataIndex: "luong_cu", width: 150, align: "right", render: (value) => `${formatMoney(value)} VND` },
                {
                  title: "Bậc mới",
                  width: 220,
                  render: (_, record) => {
                    const ids = new Set(createdDraftIds.length ? createdDraftIds : pendingIds);
                    const draft = salaryItems.find((item) => ids.has(toApplyId(item)) && item.id_chuc_vu === record.id_chuc_vu);
                    return (
                      <Select
                        style={{ width: "100%" }}
                        placeholder="Chọn bậc đích"
                        value={record.den_bac}
                        options={(draft?.bang_luong_chuc_vu || []).map((band: any) => ({
                          value: Number(band.bac),
                          label: `Bậc ${band.bac} - ${formatMoney(band.luong)} VND`,
                        }))}
                        onChange={(value) => setBandMapping((current) => current.map((item) =>
                          item.id_chuc_vu === record.id_chuc_vu && item.tu_bac === record.tu_bac
                            ? { ...item, den_bac: value, luong_moi: Number(draft?.bang_luong_chuc_vu?.find((band: any) => Number(band.bac) === value)?.luong || 0) }
                            : item,
                        ))}
                      />
                    );
                  },
                },
                { title: "Lương mới", dataIndex: "luong_moi", width: 150, align: "right", render: (value) => value ? `${formatMoney(value)} VND` : "--" },
              ]}
            />
          </div>
        </Space>
      </Modal>
    </div>
  );
};

export default HRBacLuongViTri;

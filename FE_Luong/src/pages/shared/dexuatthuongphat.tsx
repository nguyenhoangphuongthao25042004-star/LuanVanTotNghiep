import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  EyeOutlined,
  PlusOutlined,
  ReloadOutlined,
  SendOutlined,
} from "@ant-design/icons";
import {
  Button,
  Card,
  Col,
  DatePicker,
  Descriptions,
  Drawer,
  Empty,
  Form,
  Input,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import FormModalLayout from "../../components/common/bocucmodalbieumau";
import { useAuth } from "../../context/xacthuccontext";
import { useTheme } from "../../context/giaodiencontext";
import { ThongTinCaNhan } from "../../services/api.service";
import { RewardProposalAPI } from "../../services/api.rewardProposal";

const { Title, Text } = Typography;

type Mode = "manager" | "hr" | "board";

const statusMeta: Record<string, { text: string; color: string }> = {
  DRAFT: { text: "Nháp", color: "default" },
  SUBMITTED_HR: { text: "Chờ HR xét", color: "gold" },
  HR_REJECTED: { text: "HR trả về", color: "red" },
  SUBMITTED_DIRECTOR: { text: "Chờ giám đốc duyệt", color: "blue" },
  DIRECTOR_REJECTED: { text: "Giám đốc từ chối", color: "red" },
  APPLIED: { text: "Đã áp dụng", color: "green" },
};

const modeCopy: Record<Mode, { title: string; desc: string; listTitle: string }> = {
  manager: {
    title: "Đề xuất thưởng / phạt",
    desc: "Trưởng phòng lập danh sách nhân viên trong phòng rồi nộp HR xem xét.",
    listTitle: "Danh sách đề xuất của phòng tôi",
  },
  hr: {
    title: "Xét đề xuất thưởng / phạt",
    desc: "HR xem đề xuất từ trưởng phòng, trả về hoặc gửi ban giám đốc duyệt.",
    listTitle: "Đề xuất chờ HR xử lý",
  },
  board: {
    title: "Duyệt thưởng / phạt",
    desc: "Ban giám đốc phê duyệt để hệ thống tạo quyết định thưởng/phạt áp dụng cho nhân viên.",
    listTitle: "Đề xuất chờ phê duyệt",
  },
};

const money = (value?: number) => new Intl.NumberFormat("vi-VN").format(Number(value || 0));
const fmtDate = (value?: string) => (value ? dayjs(value).format("DD/MM/YYYY") : "--");

function RewardPenaltyProposalPage({ mode }: { mode: Mode }) {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const [createForm] = Form.useForm();
  const [rejectForm] = Form.useForm();
  const [approveForm] = Form.useForm();
  const [items, setItems] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [levels, setLevels] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [approveOpen, setApproveOpen] = useState(false);
  const [rejectTarget, setRejectTarget] = useState<any>(null);
  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#111827" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
    text: isDark ? "#f8fafc" : "#0f172a",
    sub: isDark ? "#94a3b8" : "#64748b",
    soft: isDark ? "#1f2937" : "#f8fafc",
  };

  const filteredItems = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter && item.trang_thai !== statusFilter) return false;
      if (!q) return true;
      return [
        item.id_de_xuat,
        item.tieu_de,
        item.ten_phong_ban,
        item.ten_truong_phong_lap,
        item.trang_thai,
      ].some((value) => String(value || "").toLowerCase().includes(q));
    });
  }, [items, keyword, statusFilter]);

  const stats = useMemo(
    () => ({
      total: items.length,
      pendingHr: items.filter((item) => item.trang_thai === "SUBMITTED_HR").length,
      pendingDirector: items.filter((item) => item.trang_thai === "SUBMITTED_DIRECTOR").length,
      applied: items.filter((item) => item.trang_thai === "APPLIED").length,
      amount: items.reduce((sum, item) => sum + Number(item.tong_tien_de_xuat || 0), 0),
    }),
    [items],
  );

  const levelOptions = levels.map((item) => ({
    value: item.id_muc_tp,
    label: `${item.ten_muc} - ${item.loai_thuong_phat?.ten_loai || item.loai_thuong_phat?.loai || ""} - ${money(item.gia_tri)} VND`,
    raw: item,
  }));

  const levelById = useMemo(
    () => new Map(levels.map((item) => [item.id_muc_tp, item])),
    [levels],
  );

  const employeeOptions = employees.map((item) => ({
    value: item.cccd,
    label: `${item.ho_ten} - ${item.cccd}`,
  }));

  const loadData = async () => {
    setLoading(true);
    try {
      const request =
        mode === "manager"
          ? RewardProposalAPI.listMyDepartment()
          : RewardProposalAPI.listAll();
      const [proposalRes, levelRes, profileRes] = await Promise.all([
        request,
        RewardProposalAPI.listRewardPenaltyLevels(),
        mode === "manager" ? ThongTinCaNhan() : Promise.resolve(null),
      ]);
      setItems(proposalRes.data?.data || []);
      setLevels((levelRes.data?.data || []).filter((item: any) => item.trang_thai !== "NGUNG_AP_DUNG"));
      if (profileRes) setEmployees(profileRes.data?.data?.nhan_vien_trong_phong || []);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tải được đề xuất thưởng/phạt");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, [mode]);

  const openCreate = () => {
    createForm.resetFields();
    createForm.setFieldsValue({
      month: dayjs(),
      chi_tiet: [{}],
    });
    setCreateOpen(true);
  };

  const createProposal = async (values: any, submitNow = false) => {
    const month = values.month || dayjs();
    const payload = {
      tieu_de: values.tieu_de,
      thang: month.month() + 1,
      nam: month.year(),
      ly_do_chung: values.ly_do_chung,
      trang_thai: submitNow ? "SUBMITTED_HR" : "DRAFT",
      chi_tiet: (values.chi_tiet || []).map((item: any) => ({
        cccd_nv: item.cccd_nv,
        id_muc_tp: item.id_muc_tp,
        gia_tri_de_xuat: Number(levelById.get(item.id_muc_tp)?.gia_tri || 0),
        ly_do: item.ly_do,
      })),
    };

    setSaving(true);
    try {
      await RewardProposalAPI.create(payload);
      messageApi.success(submitNow ? "Đã lập và nộp HR" : "Đã lưu đề xuất nháp");
      setCreateOpen(false);
      await loadData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tạo được đề xuất");
    } finally {
      setSaving(false);
    }
  };

  const submitToHr = async (record: any) => {
    setSaving(true);
    try {
      await RewardProposalAPI.submitToHr(record.id_de_xuat);
      messageApi.success("Đã nộp đề xuất cho HR");
      await loadData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không nộp được đề xuất");
    } finally {
      setSaving(false);
    }
  };

  const hrSendDirector = async (record: any) => {
    setSaving(true);
    try {
      await RewardProposalAPI.hrSubmitToDirector(record.id_de_xuat);
      messageApi.success("Đã gửi ban giám đốc duyệt");
      await loadData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không gửi duyệt được");
    } finally {
      setSaving(false);
    }
  };

  const openReject = (record: any) => {
    setRejectTarget(record);
    rejectForm.resetFields();
    setRejectOpen(true);
  };

  const reject = async (values: any) => {
    if (!rejectTarget) return;
    setSaving(true);
    try {
      if (mode === "hr") {
        await RewardProposalAPI.hrReject(rejectTarget.id_de_xuat, { phan_hoi_hr: values.reason });
      } else {
        await RewardProposalAPI.directorReject(rejectTarget.id_de_xuat, { phan_hoi_giam_doc: values.reason });
      }
      messageApi.success("Đã trả về đề xuất");
      setRejectOpen(false);
      setRejectTarget(null);
      await loadData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không từ chối được đề xuất");
    } finally {
      setSaving(false);
    }
  };

  const openApprove = (record: any) => {
    setSelected(record);
    approveForm.resetFields();
    approveForm.setFieldsValue({
      ngay_ban_hanh: dayjs(),
      ngay_hieu_luc: dayjs(),
      nguoi_ky: user?.ten_tai_khoan || user?.cccd,
    });
    setApproveOpen(true);
  };

  const approve = async (values: any) => {
    if (!selected) return;
    setSaving(true);
    try {
      await RewardProposalAPI.directorApprove(selected.id_de_xuat, {
        ngay_ban_hanh: values.ngay_ban_hanh?.format("YYYY-MM-DD"),
        ngay_hieu_luc: values.ngay_hieu_luc?.format("YYYY-MM-DD"),
        nguoi_ky: values.nguoi_ky,
        phan_hoi_giam_doc: values.phan_hoi_giam_doc,
      });
      messageApi.success("Đã duyệt và áp dụng quyết định thưởng/phạt");
      setApproveOpen(false);
      setSelected(null);
      await loadData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không duyệt được đề xuất");
    } finally {
      setSaving(false);
    }
  };

  const actionButtons = (record: any) => {
    if (mode === "manager" && ["DRAFT", "HR_REJECTED", "DIRECTOR_REJECTED"].includes(record.trang_thai)) {
      return <Button icon={<SendOutlined />} loading={saving} onClick={() => submitToHr(record)}>Nộp HR</Button>;
    }
    if (mode === "hr" && record.trang_thai === "SUBMITTED_HR") {
      return (
        <Space>
          <Button danger icon={<CloseCircleOutlined />} onClick={() => openReject(record)}>Trả về</Button>
          <Button type="primary" icon={<SendOutlined />} loading={saving} onClick={() => hrSendDirector(record)}>Gửi GĐ</Button>
        </Space>
      );
    }
    if (mode === "board" && record.trang_thai === "SUBMITTED_DIRECTOR") {
      return (
        <Space>
          <Button danger icon={<CloseCircleOutlined />} onClick={() => openReject(record)}>Từ chối</Button>
          <Button type="primary" icon={<CheckCircleOutlined />} onClick={() => openApprove(record)}>Duyệt áp dụng</Button>
        </Space>
      );
    }
    return null;
  };

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      {contextHolder}
      <Space direction="vertical" size={16} style={{ width: "100%" }}>
        <Card style={{ borderRadius: 10, borderColor: colors.border, background: colors.card }}>
          <Row justify="space-between" align="middle" gutter={[16, 16]}>
            <Col>
              <Title level={3} style={{ margin: 0, color: colors.text }}>{modeCopy[mode].title}</Title>
              <Text style={{ color: colors.sub }}>{modeCopy[mode].desc}</Text>
            </Col>
            <Col>
              <Space wrap>
                <Input.Search placeholder="Tìm đề xuất, phòng ban, người lập" value={keyword} onChange={(e) => setKeyword(e.target.value)} style={{ width: 280 }} />
                <Select
                  allowClear
                  placeholder="Lọc trạng thái"
                  value={statusFilter}
                  onChange={setStatusFilter}
                  style={{ width: 220 }}
                  options={Object.entries(statusMeta).map(([value, meta]) => ({ value, label: meta.text }))}
                />
                <Button icon={<ReloadOutlined />} onClick={loadData}>Tải lại</Button>
                {mode === "manager" && <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>Lập đề xuất</Button>}
              </Space>
            </Col>
          </Row>
        </Card>

        <Row gutter={[12, 12]}>
          <Col xs={12} md={5}><Card size="small" style={{ borderRadius: 8 }}><Statistic title="Tổng đề xuất" value={stats.total} /></Card></Col>
          <Col xs={12} md={5}><Card size="small" style={{ borderRadius: 8 }}><Statistic title="Chờ HR" value={stats.pendingHr} /></Card></Col>
          <Col xs={12} md={5}><Card size="small" style={{ borderRadius: 8 }}><Statistic title="Chờ GĐ" value={stats.pendingDirector} /></Card></Col>
          <Col xs={12} md={4}><Card size="small" style={{ borderRadius: 8 }}><Statistic title="Đã áp dụng" value={stats.applied} /></Card></Col>
          <Col xs={24} md={7}><Card size="small" style={{ borderRadius: 8 }}><Statistic title="Tổng tiền đề xuất" value={money(stats.amount)} suffix="VND" /></Card></Col>
        </Row>

        <Card title={modeCopy[mode].listTitle} style={{ borderRadius: 10, borderColor: colors.border, background: colors.card }}>
          <Table
            rowKey="id_de_xuat"
            loading={loading}
            dataSource={filteredItems}
            scroll={{ x: 1300 }}
            locale={{ emptyText: <Empty description="Chưa có đề xuất thưởng/phạt" /> }}
            columns={[
              { title: "Mã đề xuất", dataIndex: "id_de_xuat", fixed: "left", width: 150 },
              { title: "Tiêu đề", dataIndex: "tieu_de", fixed: "left", width: 240 },
              { title: "Kỳ áp dụng", width: 110, render: (_: any, r: any) => `${r.thang || "--"}/${r.nam || "----"}` },
              { title: "Phòng ban", dataIndex: "ten_phong_ban", width: 170, render: (v) => v || "--" },
              { title: "Trưởng phòng", dataIndex: "ten_truong_phong_lap", width: 190, render: (v) => v || "--" },
              { title: "Số nhân viên", dataIndex: "tong_nhan_vien", align: "center", width: 120 },
              { title: "Tổng tiền", dataIndex: "tong_tien_de_xuat", align: "right", width: 150, render: (v) => `${money(v)} VND` },
              { title: "Trạng thái", dataIndex: "trang_thai", width: 170, render: (v) => <Tag color={statusMeta[v]?.color}>{statusMeta[v]?.text || v}</Tag> },
              { title: "Ngày nộp HR", dataIndex: "ngay_nop_hr", width: 120, render: fmtDate },
              {
                title: "Thao tác",
                fixed: "right",
                width: 260,
                render: (_: any, r: any) => (
                  <Space>
                    <Button icon={<EyeOutlined />} onClick={() => setSelected(r)}>Xem</Button>
                    {actionButtons(r)}
                  </Space>
                ),
              },
            ]}
          />
        </Card>
      </Space>

      <Drawer
        open={Boolean(selected) && !approveOpen}
        width={980}
        zIndex={99900}
        title={selected ? `Chi tiết đề xuất ${selected.id_de_xuat}` : "Chi tiết đề xuất"}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <Space direction="vertical" size={14} style={{ width: "100%" }}>
            <Descriptions bordered size="small" column={{ xs: 1, md: 2 }}>
              <Descriptions.Item label="Tiêu đề">{selected.tieu_de}</Descriptions.Item>
              <Descriptions.Item label="Trạng thái"><Tag color={statusMeta[selected.trang_thai]?.color}>{statusMeta[selected.trang_thai]?.text || selected.trang_thai}</Tag></Descriptions.Item>
              <Descriptions.Item label="Kỳ áp dụng">{selected.thang || "--"}/{selected.nam || "----"}</Descriptions.Item>
              <Descriptions.Item label="Phòng ban">{selected.ten_phong_ban || "--"}</Descriptions.Item>
              <Descriptions.Item label="Trưởng phòng">{selected.ten_truong_phong_lap || "--"}</Descriptions.Item>
              <Descriptions.Item label="HR xử lý">{selected.ten_hr_xu_ly || "--"}</Descriptions.Item>
              <Descriptions.Item label="Giám đốc duyệt">{selected.ten_giam_doc_duyet || "--"}</Descriptions.Item>
              <Descriptions.Item label="Tổng tiền">{money(selected.tong_tien_de_xuat)} VND</Descriptions.Item>
              <Descriptions.Item label="Lý do chung" span={2}>{selected.ly_do_chung || "--"}</Descriptions.Item>
              <Descriptions.Item label="Phản hồi HR" span={2}>{selected.phan_hoi_hr || "--"}</Descriptions.Item>
              <Descriptions.Item label="Phản hồi giám đốc" span={2}>{selected.phan_hoi_giam_doc || "--"}</Descriptions.Item>
            </Descriptions>

            <Table
              rowKey="id_chi_tiet"
              size="small"
              pagination={false}
              dataSource={selected.chi_tiet || []}
              columns={[
                { title: "Nhân viên", width: 220, render: (_: any, r: any) => <Space direction="vertical" size={0}><Text strong>{r.ten_nhan_vien || r.cccd_nv}</Text><Text type="secondary">{r.ten_chuc_vu || "--"} · {r.cccd_nv}</Text></Space> },
                { title: "Loại", dataIndex: "loai_ap_dung", width: 100, render: (v) => <Tag color={v === "THUONG" ? "green" : "red"}>{v}</Tag> },
                { title: "Mức", dataIndex: "ten_muc", width: 170 },
                { title: "Giá trị", dataIndex: "gia_tri_de_xuat", align: "right", width: 140, render: (v) => `${money(v)} VND` },
                { title: "Tính thuế", dataIndex: "co_tinh_thue", width: 110, render: (v) => <Tag color={v ? "orange" : "default"}>{v ? "Có" : "Không"}</Tag> },
                { title: "Lý do", dataIndex: "ly_do" },
                { title: "Quyết định", dataIndex: "so_quyet_dinh", width: 210, render: (v) => v || "--" },
              ]}
            />
          </Space>
        )}
      </Drawer>

      <FormModalLayout
        open={createOpen}
        setOpen={setCreateOpen}
        isDark={isDark}
        title="Lập đề xuất thưởng / phạt"
        width={1040}
        loading={saving}
        onSubmit={() => createForm.submit()}
        submitText="Lưu nháp"
        extraFooter={<Button type="primary" loading={saving} onClick={() => createForm.validateFields().then((values) => createProposal(values, true))}>Lập và nộp HR</Button>}
      >
        <Form form={createForm} layout="vertical" onFinish={(values) => createProposal(values, false)}>
          <Row gutter={14}>
            <Col xs={24} md={16}><Form.Item name="tieu_de" label="Tiêu đề" rules={[{ required: true, message: "Nhập tiêu đề đề xuất" }]}><Input placeholder="Ví dụ: Đề xuất thưởng/phạt tháng 06/2026 - phòng Marketing" /></Form.Item></Col>
            <Col xs={24} md={8}><Form.Item name="month" label="Tháng/Năm áp dụng" rules={[{ required: true, message: "Chọn tháng áp dụng" }]}><DatePicker picker="month" format="MM/YYYY" style={{ width: "100%" }} /></Form.Item></Col>
            <Col span={24}><Form.Item name="ly_do_chung" label="Lý do chung"><Input.TextArea rows={2} placeholder="Tóm tắt lý do lập danh sách thưởng/phạt" /></Form.Item></Col>
          </Row>

          <Form.List name="chi_tiet">
            {(fields, { add, remove }) => (
              <Space direction="vertical" style={{ width: "100%" }}>
                {fields.map(({ key, name }) => (
                  <Card key={key} size="small" style={{ borderRadius: 8, background: colors.soft }}>
                    <Row gutter={10} align="bottom">
                      <Col xs={24} md={8}><Form.Item name={[name, "cccd_nv"]} label="Nhân viên" rules={[{ required: true, message: "Chọn nhân viên" }]}><Select showSearch options={employeeOptions} optionFilterProp="label" /></Form.Item></Col>
                      <Col xs={24} md={8}><Form.Item name={[name, "id_muc_tp"]} label="Mức thưởng/phạt" rules={[{ required: true, message: "Chọn mức" }]}><Select showSearch options={levelOptions} optionFilterProp="label" /></Form.Item></Col>
                      <Col xs={24} md={8}>
                        <Form.Item shouldUpdate noStyle>
                          {({ getFieldValue }) => {
                            const selectedLevel = levelById.get(getFieldValue(["chi_tiet", name, "id_muc_tp"]));
                            return (
                              <Form.Item label="Giá trị hệ thống">
                                <div
                                  style={{
                                    minHeight: 32,
                                    display: "flex",
                                    alignItems: "center",
                                    padding: "4px 11px",
                                    border: `1px solid ${colors.border}`,
                                    borderRadius: 6,
                                    background: colors.card,
                                  }}
                                >
                                  <Text strong>{selectedLevel ? `${money(selectedLevel.gia_tri)} VND` : "--"}</Text>
                                </div>
                              </Form.Item>
                            );
                          }}
                        </Form.Item>
                      </Col>
                      <Col xs={24} md={22}><Form.Item name={[name, "ly_do"]} label="Lý do"><Input /></Form.Item></Col>
                      <Col xs={24} md={2}><Button danger onClick={() => remove(name)}>Xóa</Button></Col>
                    </Row>
                  </Card>
                ))}
                <Button icon={<PlusOutlined />} onClick={() => add()}>Thêm nhân viên</Button>
              </Space>
            )}
          </Form.List>
        </Form>
      </FormModalLayout>

      <FormModalLayout open={rejectOpen} setOpen={setRejectOpen} isDark={isDark} title="Trả về đề xuất" width={620} loading={saving} onSubmit={() => rejectForm.submit()} submitText="Trả về">
        <Form form={rejectForm} layout="vertical" onFinish={reject}>
          <Form.Item name="reason" label="Lý do trả về" rules={[{ required: true, message: "Nhập lý do trả về" }]}>
            <Input.TextArea rows={4} />
          </Form.Item>
        </Form>
      </FormModalLayout>

      <FormModalLayout open={approveOpen} setOpen={setApproveOpen} isDark={isDark} title="Duyệt và áp dụng quyết định" width={720} loading={saving} onSubmit={() => approveForm.submit()} submitText="Duyệt áp dụng">
        <Form form={approveForm} layout="vertical" onFinish={approve}>
          <Row gutter={14}>
            <Col xs={24} md={12}><Form.Item name="ngay_ban_hanh" label="Ngày ban hành" rules={[{ required: true }]}><DatePicker format="DD/MM/YYYY" style={{ width: "100%" }} /></Form.Item></Col>
            <Col xs={24} md={12}><Form.Item name="ngay_hieu_luc" label="Ngày hiệu lực" rules={[{ required: true }]}><DatePicker format="DD/MM/YYYY" style={{ width: "100%" }} /></Form.Item></Col>
            <Col span={24}><Form.Item name="nguoi_ky" label="Người ký" rules={[{ required: true, message: "Nhập người ký" }]}><Input /></Form.Item></Col>
            <Col span={24}><Form.Item name="phan_hoi_giam_doc" label="Ghi chú giám đốc"><Input.TextArea rows={3} /></Form.Item></Col>
          </Row>
        </Form>
      </FormModalLayout>
    </div>
  );
}

export const ManagerRewardProposalPage = () => <RewardPenaltyProposalPage mode="manager" />;
export const HRRewardProposalReviewPage = () => <RewardPenaltyProposalPage mode="hr" />;
export const BoardRewardProposalApprovalPage = () => <RewardPenaltyProposalPage mode="board" />;

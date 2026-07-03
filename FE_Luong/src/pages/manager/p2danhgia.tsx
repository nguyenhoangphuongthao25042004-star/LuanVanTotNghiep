import {
  Alert,
  Avatar,
  Button,
  Card,
  Col,
  Descriptions,
  Empty,
  Form,
  Input,
  InputNumber,
  Progress,
  Row,
  Select,
  Space,
  Tag,
  Typography,
  message,
} from "antd";
import {
  CheckCircleOutlined,
  LockOutlined,
  ReloadOutlined,
  SaveOutlined,
  SendOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/xacthuccontext";
import { useTheme } from "../../context/giaodiencontext";
import { ThongTinCaNhan } from "../../services/api.service";
import { P2API } from "../../services/api.p2";

const { Title, Text } = Typography;

const statusColor: Record<string, string> = {
  DRAFT: "default",
  SUBMITTED: "gold",
  APPROVED: "green",
  REJECTED: "red",
};

const statusText: Record<string, string> = {
  DRAFT: "Bản nháp",
  SUBMITTED: "Đã nộp",
  APPROVED: "Đã duyệt",
  REJECTED: "Bị từ chối",
};

const formatMoney = (value?: number) =>
  new Intl.NumberFormat("vi-VN").format(Number(value || 0));

type P2AmountSource = {
  luong_p2_toi_da_snapshot?: unknown;
  luong_p2_toi_da?: unknown;
  chuc_vu?: { luong_p2_toi_da?: unknown };
};

const getP2MaxAmount = (source?: P2AmountSource) =>
  Number(
    source?.luong_p2_toi_da_snapshot ??
      source?.luong_p2_toi_da ??
      source?.chuc_vu?.luong_p2_toi_da ??
      0,
  );

const formatDate = (value?: string) =>
  value ? new Date(value).toLocaleDateString("vi-VN") : "--";

const getPeriodFromNotice = (notice: any) => notice?.ky_danh_gia || notice;
const p2ErrorMessage = (error: any) => {
  const message = error.response?.data?.message || error.message;
  if (String(message || "").includes("cấu hình tiêu chí P2")) {
    return "Nhóm chức danh của nhân viên này chưa được cấu hình tiêu chí P2. Vào Admin > Cấu hình P2, chọn chức vụ, gán nhóm chức danh và lưu trọng số tiêu chí theo nhóm.";
  }
  return message || "Không tải được form đánh giá P2";
};
const normalizeCriterion = (item: any) => ({
  ...item,
  id_tieu_chi: item?.id_tieu_chi || item?.tieu_chi?.id || item?.id,
  ten_tieu_chi: item?.ten_tieu_chi || item?.tieu_chi?.ten_tieu_chi || item?.ten_tieu_chi_snapshot || "--",
  mo_ta_tieu_chi: item?.mo_ta_tieu_chi || item?.tieu_chi?.mo_ta || item?.mo_ta,
  trong_so: Number(item?.trong_so || item?.trong_so_snapshot || 0),
});

export default function ManagerP2EvaluationPage() {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const [scoreForm] = Form.useForm();
  const [items, setItems] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  const [evaluationForm, setEvaluationForm] = useState<any>(null);
  const [editingForm, setEditingForm] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
    text: isDark ? "#f8fafc" : "#0f172a",
    sub: isDark ? "#94a3b8" : "#64748b",
    soft: isDark ? "#111827" : "#f8fafc",
  };

  const periodOptions = useMemo(
    () =>
      notifications
        .map(getPeriodFromNotice)
        .filter(Boolean)
        .map((period) => ({
          ...period,
          label: `${period.ten_ky || period.id} · ${formatDate(period.ngay_bat_dau)} - ${formatDate(period.ngay_ket_thuc)}`,
        })),
    [notifications],
  );

  const activePeriod = useMemo(
    () => periodOptions.find((item) => item.trang_thai === "DANG_DIEN_RA") || periodOptions[0],
    [periodOptions],
  );

  const formsByEmployee = useMemo(() => {
    const map = new Map<string, any>();
    items
      .filter((item) => !activePeriod?.id || item.ky_danh_gia === activePeriod.id)
      .forEach((item) => map.set(item.cccd_nv, item));
    return map;
  }, [items, activePeriod?.id]);

  const stats = useMemo(
    () => ({
      total: employees.length,
      locked: employees.filter((employee) => {
        const form = formsByEmployee.get(employee.cccd);
        return form && ["SUBMITTED", "APPROVED"].includes(form.trang_thai);
      }).length,
      draft: items.filter((item) => item.trang_thai === "DRAFT").length,
    }),
    [employees, formsByEmployee, items],
  );

  const criteria = useMemo(
    () => (evaluationForm?.cau_hinh_tieu_chi || []).map(normalizeCriterion).filter((item: any) => item.id_tieu_chi),
    [evaluationForm],
  );
  const groupedCriteria = useMemo(() => {
    if (evaluationForm?.nhom_danh_gia?.length) {
      return evaluationForm.nhom_danh_gia.map((group: any) => ({
        ...group,
        tieu_chi: (group.tieu_chi || []).map(normalizeCriterion).filter((item: any) => item.id_tieu_chi),
      }));
    }
    return [{ ten_nhom_danh_gia_p2: "Tiêu chí P2", tieu_chi: criteria }];
  }, [evaluationForm, criteria]);
  const watchedScores = Form.useWatch("diem", scoreForm) || [];
  const scorePreview = useMemo(() => {
    const scoreMap = new Map(
      watchedScores.map((score: any) => [
        score?.id_tieu_chi,
        {
          diemDat: Number(score?.diem_dat || 0),
          diemToiDa: Number(score?.diem_toi_da || evaluationForm?.diem_toi_da_mac_dinh || 10),
        },
      ]),
    );
    const weightedScore = criteria.reduce((sum: number, item: any) => {
      const score: any = scoreMap.get(item.id_tieu_chi) || {};
      return sum + Number(score.diemDat || 0) * (Number(item.trong_so || 0) / 100);
    }, 0);
    const ratio = criteria.reduce((sum: number, item: any) => {
      const score: any = scoreMap.get(item.id_tieu_chi) || {};
      const max = Number(score.diemToiDa || 10);
      return sum + (max > 0 ? Number(score.diemDat || 0) / max : 0) * (Number(item.trong_so || 0) / 100);
    }, 0);
    const maxP2 = getP2MaxAmount(evaluationForm);
    return {
      weightedScore,
      ratio,
      estimatedP2: maxP2 * ratio,
    };
  }, [watchedScores, criteria, evaluationForm]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [formRes, profileRes, noticeRes] = await Promise.all([
        P2API.listP2Forms(user?.cccd ? { cccd_manager: user.cccd } : undefined),
        ThongTinCaNhan(),
        P2API.listManagerNotifications(),
      ]);
      setItems(formRes.data?.data || []);
      setEmployees(profileRes.data?.data?.nhan_vien_trong_phong || []);
      setNotifications(noticeRes.data?.data || []);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tải được dữ liệu đánh giá P2");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, [user?.cccd]);

  const hydrateExistingForm = async (existing: any) => {
    const detailRes = await P2API.getP2FormDetail(existing.id);
    const full = detailRes.data?.data || existing;
    setEditingForm(full);
    scoreForm.setFieldsValue({
      cccd_nv: full.cccd_nv,
      ky_danh_gia: full.ky_danh_gia,
      diem: (full.chi_tiet || []).map((item: any) => ({
        id_tieu_chi: item.id_tieu_chi,
        diem_toi_da: Number(item.diem_toi_da_snapshot || 10),
        diem_dat: Number(item.diem_dat || 0),
      })),
    });
  };

  const selectEmployee = async (employee: any) => {
    if (!activePeriod?.id) {
      messageApi.warning("Chưa có kỳ đánh giá đang diễn ra");
      return;
    }

    setSelectedEmployee(employee);
    setEvaluationForm(null);
    setEditingForm(null);
    scoreForm.resetFields();
    setFormLoading(true);

    const existing = formsByEmployee.get(employee.cccd);
    try {
      const formRes = await P2API.getEvaluationForm(employee.cccd);
      const formData = formRes.data?.data || null;
      setEvaluationForm(formData);
      const formCriteria = (formData?.cau_hinh_tieu_chi || []).map(normalizeCriterion).filter((item: any) => item.id_tieu_chi);

      if (existing) {
        await hydrateExistingForm(existing);
        return;
      }

      scoreForm.setFieldsValue({
        cccd_nv: employee.cccd,
        ky_danh_gia: activePeriod.id,
        diem: formCriteria.map((item: any) => ({
          id_tieu_chi: item.id_tieu_chi,
          diem_toi_da: Number(evaluationForm?.diem_toi_da_mac_dinh || formData?.diem_toi_da_mac_dinh || 10),
          diem_dat: 0,
        })),
      });
      if (!formCriteria.length) {
        messageApi.warning("Nhân viên này chưa có tiêu chí P2. Kiểm tra cấu hình tiêu chí theo nhóm chức danh bên Admin.");
      }
    } catch (error: any) {
      messageApi.error(p2ErrorMessage(error));
    } finally {
      setFormLoading(false);
    }
  };

  const resetPanel = () => {
    setSelectedEmployee(null);
    setEvaluationForm(null);
    setEditingForm(null);
    scoreForm.resetFields();
  };

  const save = async (submitNow = false) => {
    const values = await scoreForm.validateFields();
    const locked = editingForm && ["SUBMITTED", "APPROVED"].includes(editingForm.trang_thai);
    if (locked) {
      messageApi.info("Nhân viên này đã nộp/được duyệt trong kỳ, phiếu đã khóa");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        cccd_nv: values.cccd_nv,
        cccd_manager: user?.cccd,
        ky_danh_gia: values.ky_danh_gia,
        trang_thai: "DRAFT",
        diem_toi_da: Number(evaluationForm?.diem_toi_da_mac_dinh || 10),
        diem: values.diem,
      };

      let savedId = editingForm?.id;
      if (savedId) {
        await P2API.updateP2Form(savedId, payload);
      } else {
        try {
          const res = await P2API.createP2Form(payload);
          savedId = res.data?.data?.id;
        } catch (error: any) {
          const duplicate = error.response?.data?.message?.includes("đã có phiếu");
          if (!duplicate) throw error;
          await fetchData();
          const latest = await P2API.listP2Forms({
            cccd_manager: user?.cccd,
            cccd_nv: values.cccd_nv,
            ky_danh_gia: values.ky_danh_gia,
          });
          const existing = latest.data?.data?.[0];
          if (!existing) throw error;
          savedId = existing.id;
          await P2API.updateP2Form(savedId, payload);
        }
      }

      if (submitNow && savedId) await P2API.submitP2Form(savedId);
      messageApi.success(submitNow ? "Đã nộp phiếu P2" : "Đã lưu nháp phiếu P2");
      if (savedId) {
        const detailRes = await P2API.getP2FormDetail(savedId);
        const full = detailRes.data?.data;
        setEditingForm(full);
        scoreForm.setFieldsValue({
          cccd_nv: full.cccd_nv,
          ky_danh_gia: full.ky_danh_gia,
        diem: (full.chi_tiet || []).map((item: any) => ({
          id_tieu_chi: item.id_tieu_chi,
          diem_toi_da: Number(item.diem_toi_da_snapshot || 10),
          diem_dat: Number(item.diem_dat || 0),
        })),
        });
      }
      await fetchData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không lưu được phiếu P2");
    } finally {
      setSaving(false);
    }
  };

  const currentFormStatus = selectedEmployee ? formsByEmployee.get(selectedEmployee.cccd) || editingForm : editingForm;
  const isLocked = currentFormStatus && ["SUBMITTED", "APPROVED"].includes(currentFormStatus.trang_thai);

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      {contextHolder}
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <Card style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Row justify="space-between" align="middle" gutter={[16, 16]}>
            <Col>
              <Title level={3} style={{ margin: 0, color: colors.text }}>Đánh giá P2 nhân viên</Title>
              <Text style={{ color: colors.sub }}>Chọn nhân viên bên trái, form đánh giá sẽ mở ở bên phải. Nhân viên đã nộp/duyệt sẽ tự khóa trong kỳ.</Text>
            </Col>
            <Col>
              <Space wrap>
                <Link to="/dashboard/manager/p2-view">
                  <Button>Xem đánh giá</Button>
                </Link>
                <Button icon={<ReloadOutlined />} onClick={fetchData}>Tải lại</Button>
              </Space>
            </Col>
          </Row>
        </Card>

        {activePeriod ? (
          <Alert
            showIcon
            type="success"
            message={`${activePeriod.ten_ky || activePeriod.id} đang mở`}
            description={`Thời gian đánh giá: ${formatDate(activePeriod.ngay_bat_dau)} đến ${formatDate(activePeriod.ngay_ket_thuc)}.`}
          />
        ) : (
          <Alert showIcon type="warning" message="Chưa có kỳ đánh giá đang diễn ra" description="HR cần tạo/mở kỳ đánh giá trước khi trưởng phòng chấm P2." />
        )}

        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}><Card style={{ borderRadius: 18, background: colors.card }}><Title level={4}>{stats.total}</Title><Text>Nhân viên</Text></Card></Col>
          <Col xs={24} md={8}><Card style={{ borderRadius: 18, background: colors.card }}><Title level={4}>{stats.locked}</Title><Text>Đã khóa trong kỳ</Text></Card></Col>
          <Col xs={24} md={8}><Card style={{ borderRadius: 18, background: colors.card }}><Title level={4}>{stats.draft}</Title><Text>Bản nháp</Text></Card></Col>
        </Row>

        <Row gutter={[16, 16]}>
          <Col xs={24} lg={8}>
            <Card title="Nhân viên cùng phòng" loading={loading} style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}>
              <Space direction="vertical" size={10} style={{ width: "100%" }}>
                {employees.length ? employees.map((employee) => {
                  const existing = formsByEmployee.get(employee.cccd);
                  const locked = existing && ["SUBMITTED", "APPROVED"].includes(existing.trang_thai);
                  const selected = selectedEmployee?.cccd === employee.cccd;
                  return (
                    <Card
                      key={employee.cccd}
                      size="small"
                      hoverable={!locked}
                      onClick={() => selectEmployee(employee)}
                      style={{
                        borderRadius: 12,
                        border: selected ? "1px solid #0f766e" : `1px solid ${colors.border}`,
                        background: selected ? (isDark ? "#064e3b" : "#ecfdf5") : colors.soft,
                        opacity: locked ? 0.72 : 1,
                      }}
                    >
                      <Row align="middle" justify="space-between" gutter={10}>
                        <Col>
                          <Space>
                            <Avatar icon={locked ? <LockOutlined /> : <UserOutlined />} />
                            <Space direction="vertical" size={0}>
                              <Text strong>{employee.ho_ten}</Text>
                              <Text style={{ color: colors.sub }}>{employee.chuc_vu?.ten_chuc_vu || "--"}</Text>
                            </Space>
                          </Space>
                        </Col>
                        <Col>
                          {existing ? <Tag color={statusColor[existing.trang_thai]}>{statusText[existing.trang_thai]}</Tag> : <Tag>Chưa đánh giá</Tag>}
                        </Col>
                      </Row>
                    </Card>
                  );
                }) : <Empty description="Chưa có nhân viên cùng phòng" />}
              </Space>
            </Card>
          </Col>

          <Col xs={24} lg={16}>
            <Card
              loading={formLoading}
              title={selectedEmployee ? `Phiếu P2 - ${selectedEmployee.ho_ten}` : "Form đánh giá"}
              extra={currentFormStatus ? <Tag color={statusColor[currentFormStatus.trang_thai]}>{statusText[currentFormStatus.trang_thai]}</Tag> : null}
              style={{ borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card }}
            >
              {!selectedEmployee ? (
                <Empty description="Chọn một nhân viên bên trái để bắt đầu đánh giá" />
              ) : (
                <Form form={scoreForm} layout="vertical">
                  <Row gutter={14}>
                    <Col xs={24} md={12}>
                      <Form.Item name="cccd_nv" label="Nhân viên">
                        <Input disabled />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item name="ky_danh_gia" label="Kỳ đánh giá">
                        <Select disabled options={periodOptions.map((item) => ({ value: item.id, label: item.label }))} />
                      </Form.Item>
                    </Col>
                  </Row>

                  {evaluationForm && (
                    <Space direction="vertical" size={14} style={{ width: "100%" }}>
                      <Descriptions bordered size="small" column={2}>
                        <Descriptions.Item label="Phòng ban">{evaluationForm.nhan_vien?.phong_ban || "--"}</Descriptions.Item>
                        <Descriptions.Item label="Chức vụ">{evaluationForm.chuc_vu?.ten_chuc_vu || "--"}</Descriptions.Item>
                        <Descriptions.Item label="Nhóm chức danh">{evaluationForm.chuc_vu?.nhom_chuc_danh || "--"}</Descriptions.Item>
                        <Descriptions.Item label="P2 tối đa">{formatMoney(getP2MaxAmount(evaluationForm))} VND</Descriptions.Item>
                      </Descriptions>

                      <Card size="small" style={{ borderRadius: 14, background: colors.soft }}>
                        <Row align="middle" gutter={16}>
                          <Col flex="auto">
                            <Text strong>Tỷ lệ năng lực tạm tính</Text>
                            <Progress percent={Math.round(scorePreview.ratio * 100)} strokeColor="#0f766e" />
                            <Text style={{ color: colors.sub }}>
                              Điểm năng lực: {scorePreview.weightedScore.toFixed(2)} · P2 tạm tính: {formatMoney(scorePreview.estimatedP2)} VND
                            </Text>
                          </Col>
                          <Col><Title level={3} style={{ margin: 0 }}>{Math.round(scorePreview.ratio * 100)}%</Title></Col>
                        </Row>
                      </Card>

                      <Form.List name="diem">
                        {() => (
                          <Space direction="vertical" size={12} style={{ width: "100%" }}>
                            {groupedCriteria.map((group: any) => (
                              <Card key={group.id_nhom_danh_gia_p2 || group.ten_nhom_danh_gia_p2} size="small" title={group.ten_nhom_danh_gia_p2} style={{ borderRadius: 14 }}>
                                <Space direction="vertical" size={10} style={{ width: "100%" }}>
                                  {(group.tieu_chi || []).map((criterion: any) => {
                                    const index = criteria.findIndex((item: any) => item.id_tieu_chi === criterion.id_tieu_chi);
                                    const maxScore = Number(watchedScores?.[index]?.diem_toi_da || evaluationForm?.diem_toi_da_mac_dinh || 10);
                                    return (
                                      <Row key={criterion.id_tieu_chi} gutter={[12, 12]} align="middle">
                                        <Col xs={24} md={15}>
                                          <Text strong>{criterion.ten_tieu_chi}</Text>
                                          <div><Text style={{ color: colors.sub }}>Trọng số {criterion.trong_so}% · Điểm nguyên từ 0 đến {maxScore}</Text></div>
                                          <Form.Item name={[index, "id_tieu_chi"]} hidden><Input /></Form.Item>
                                          <Form.Item name={[index, "diem_toi_da"]} hidden><InputNumber /></Form.Item>
                                        </Col>
                                        <Col xs={24} md={9}>
                                          <Form.Item name={[index, "diem_dat"]} rules={[{ required: true, message: "Nhập điểm" }]} style={{ marginBottom: 0 }}>
                                            <InputNumber disabled={isLocked} min={0} max={maxScore} step={1} precision={0} style={{ width: "100%" }} addonAfter={`/${maxScore}`} />
                                          </Form.Item>
                                        </Col>
                                      </Row>
                                    );
                                  })}
                                </Space>
                              </Card>
                            ))}
                          </Space>
                        )}
                      </Form.List>

                      <Row justify="space-between" align="middle" gutter={[12, 12]}>
                        <Col>
                          {isLocked && <Tag icon={<CheckCircleOutlined />} color="green">Phiếu đã khóa sau khi nộp/duyệt</Tag>}
                        </Col>
                        <Col>
                          <Space wrap>
                            <Button onClick={resetPanel}>Đóng form</Button>
                            <Button icon={<SaveOutlined />} loading={saving} disabled={isLocked} onClick={() => save(false)}>Lưu nháp</Button>
                            <Button type="primary" icon={<SendOutlined />} loading={saving} disabled={isLocked} onClick={() => save(true)}>Nộp HR</Button>
                          </Space>
                        </Col>
                      </Row>
                    </Space>
                  )}
                </Form>
              )}
            </Card>
          </Col>
        </Row>
      </Space>
    </div>
  );
}

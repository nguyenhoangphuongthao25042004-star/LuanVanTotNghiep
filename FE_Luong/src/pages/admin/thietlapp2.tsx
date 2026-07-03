import {
  Button,
  Card,
  Col,
  Empty,
  Form,
  Input,
  InputNumber,
  Popconfirm,
  Progress,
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
import {
  DeleteOutlined,
  EditOutlined,
  ExclamationCircleOutlined,
  PlusOutlined,
  ReloadOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import { useEffect, useMemo, useState } from "react";
import { useTheme } from "../../context/giaodiencontext";
import { P2API } from "../../services/api.p2";
import FormModalLayout from "../../components/common/bocucmodalbieumau";

const { Title, Text } = Typography;

const formatMoney = (value?: number) =>
  new Intl.NumberFormat("vi-VN").format(Number(value || 0));

export default function ThietLapP2() {
  const { isDark } = useTheme();
  const [groupForm] = Form.useForm();
  const [criteriaForm] = Form.useForm();
  const [evalGroupForm] = Form.useForm();
  const [positionForm] = Form.useForm();
  const [configForm] = Form.useForm();
  const [groups, setGroups] = useState<any[]>([]);
  const [evalGroups, setEvalGroups] = useState<any[]>([]);
  const [criteria, setCriteria] = useState<any[]>([]);
  const [positions, setPositions] = useState<any[]>([]);
  const [selectedPosition, setSelectedPosition] = useState<any>(null);
  const [positionConfig, setPositionConfig] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [groupOpen, setGroupOpen] = useState(false);
  const [criteriaOpen, setCriteriaOpen] = useState(false);
  const [evalGroupOpen, setEvalGroupOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<any>(null);
  const [editingEvalGroup, setEditingEvalGroup] = useState<any>(null);
  const [editingCriteria, setEditingCriteria] = useState<any>(null);
  const [groupConflict, setGroupConflict] = useState<any>(null);
  const [messageApi, contextHolder] = message.useMessage();

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
    text: isDark ? "#f8fafc" : "#0f172a",
    sub: isDark ? "#94a3b8" : "#64748b",
    soft: isDark ? "#111827" : "#f8fafc",
  };

  const positionP2Map = useMemo(() => {
    const map = new Map<string, any>();
    groups.forEach((group) => {
      (group.chuc_vu || []).forEach((position: any) => {
        map.set(position.id_chuc_vu, {
          ...position,
          id_nhom_chuc_danh: group.id_nhom_chuc_danh,
          ten_nhom_chuc_danh: group.ten_nhom,
        });
      });
    });
    return map;
  }, [groups]);

  const configRows = Form.useWatch("tieu_chi", configForm) || [];
  const totalWeight = useMemo(
    () =>
      configRows.reduce(
        (sum: number, item: any) => sum + Number(item?.trong_so || 0),
        0,
      ),
    [configRows],
  );

  const fetchData = async () => {
    setLoading(true);
    try {
      const [groupRes, evalGroupRes, criteriaRes, positionRes] = await Promise.all([
        P2API.listJobGroups(),
        P2API.listEvaluationGroups(),
        P2API.listCriteria(),
        P2API.listPositions(),
      ]);
      setGroups(groupRes.data?.data || []);
      setEvalGroups(evalGroupRes.data?.data || []);
      setCriteria(criteriaRes.data?.data || []);
      setPositions(positionRes.data?.data || []);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tải được cấu hình P2");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, []);

  const loadGroupCriteriaConfig = async (groupId: string) => {
    const res = await P2API.getJobGroupCriteriaConfig(groupId);
    const data = res.data?.data || {};
    setPositionConfig(data);
    configForm.setFieldsValue({
      tieu_chi: (data.tieu_chi || []).map((item: any) => ({
        id_tieu_chi: item.id_tieu_chi,
        trong_so: Number(item.trong_so || 0),
      })),
    });
  };

  const openCreateGroup = () => {
    setEditingGroup(null);
    groupForm.resetFields();
    setGroupOpen(true);
  };

  const openEditGroup = (record: any) => {
    setEditingGroup(record);
    groupForm.setFieldsValue({
      ...record,
      chuc_vu: (record.chuc_vu || []).map((item: any) => item.id_chuc_vu),
    });
    setGroupOpen(true);
  };

  const openGroupConflict = (payload: any, values: any) => {
    setGroupConflict({
      values,
      message: payload?.message,
      conflicts: payload?.conflicts || [],
    });
    setGroupOpen(false);
  };

  const reviewGroupConflict = () => {
    const values = groupConflict?.values;
    setGroupConflict(null);
    setGroupOpen(true);
    setTimeout(() => {
      if (values) groupForm.setFieldsValue(values);
    }, 0);
  };

  const submitGroup = async (values: any, force = false) => {
    setSaving(true);
    try {
      const payload = { ...values, force };
      let res;
      if (editingGroup) {
        res = await P2API.updateJobGroup(editingGroup.id_nhom_chuc_danh, payload);
      } else {
        res = await P2API.createJobGroup(payload);
      }
      if (res?.data?.data?.requires_confirmation) {
        openGroupConflict(res.data.data, values);
        return;
      }
      messageApi.success(editingGroup ? "Đã cập nhật nhóm chức danh" : "Đã thêm nhóm chức danh");
      setGroupOpen(false);
      await fetchData();
    } catch (error: any) {
      const confirmationPayload = error.response?.data;
      if (confirmationPayload?.requires_confirmation) {
        openGroupConflict(confirmationPayload, values);
        return;
      }
      messageApi.error(error.response?.data?.message || "Không lưu được nhóm chức danh");
    } finally {
      setSaving(false);
    }
  };

  const confirmMoveGroup = async () => {
    if (!groupConflict?.values) return;
    await submitGroup(groupConflict.values, true);
    setGroupConflict(null);
  };

  const openCreateEvalGroup = () => {
    setEditingEvalGroup(null);
    evalGroupForm.resetFields();
    setEvalGroupOpen(true);
  };

  const openEditEvalGroup = (record: any) => {
    setEditingEvalGroup(record);
    evalGroupForm.setFieldsValue(record);
    setEvalGroupOpen(true);
  };

  const submitEvalGroup = async (values: any) => {
    setSaving(true);
    try {
      if (editingEvalGroup) {
        await P2API.updateEvaluationGroup(editingEvalGroup.id, values);
        messageApi.success("Đã cập nhật nhóm đánh giá P2");
      } else {
        await P2API.createEvaluationGroup(values);
        messageApi.success("Đã thêm nhóm đánh giá P2");
      }
      setEvalGroupOpen(false);
      await fetchData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không lưu được nhóm đánh giá P2");
    } finally {
      setSaving(false);
    }
  };

  const openCreateCriteria = () => {
    setEditingCriteria(null);
    criteriaForm.resetFields();
    setCriteriaOpen(true);
  };

  const openEditCriteria = (record: any) => {
    setEditingCriteria(record);
    criteriaForm.setFieldsValue(record);
    setCriteriaOpen(true);
  };

  const submitCriteria = async (values: any) => {
    setSaving(true);
    try {
      if (editingCriteria) {
        await P2API.updateCriteria(editingCriteria.id, values);
        messageApi.success("Đã cập nhật tiêu chí P2");
      } else {
        await P2API.createCriteria(values);
        messageApi.success("Đã thêm tiêu chí P2");
      }
      setCriteriaOpen(false);
      await fetchData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không lưu được tiêu chí P2");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (kind: "group" | "criteria" | "evalGroup", id: string) => {
    try {
      if (kind === "group") await P2API.deleteJobGroup(id);
      if (kind === "criteria") await P2API.deleteCriteria(id);
      if (kind === "evalGroup") await P2API.deleteEvaluationGroup(id);
      messageApi.success("Đã xóa cấu hình");
      await fetchData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không thể xóa cấu hình đang được sử dụng");
    }
  };

  const selectPosition = async (record: any) => {
    setSelectedPosition(record);
    const currentP2 = positionP2Map.get(record.id_chuc_vu);
    const groupId = currentP2?.id_nhom_chuc_danh;
    positionForm.setFieldsValue({
      id_nhom_chuc_danh: groupId,
      luong_p2_toi_da: currentP2?.luong_p2_toi_da || 0,
      mo_ta: currentP2?.mo_ta,
    });
    setPositionConfig(null);
    configForm.setFieldsValue({ tieu_chi: [] });
    if (!groupId) {
      messageApi.info("Chức vụ này chưa gán nhóm chức danh P2. Gán nhóm trước rồi mới cấu hình tiêu chí.");
      return;
    }
    try {
      await loadGroupCriteriaConfig(groupId);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không tải được tiêu chí của nhóm chức danh");
    }
  };

  const submitPositionP2 = async (values: any) => {
    if (!selectedPosition) return;
    setSaving(true);
    try {
      await P2API.updatePositionP2(selectedPosition.id_chuc_vu, values);
      messageApi.success("Đã cập nhật nhóm chức danh và lương P2");
      if (values.id_nhom_chuc_danh) {
        await loadGroupCriteriaConfig(values.id_nhom_chuc_danh);
      } else {
        setPositionConfig(null);
        configForm.setFieldsValue({ tieu_chi: [] });
      }
      await fetchData();
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không lưu được cấu hình chức vụ");
    } finally {
      setSaving(false);
    }
  };

  const submitConfig = async (values: any) => {
    if (!selectedPosition) return;
    const groupId = positionForm.getFieldValue("id_nhom_chuc_danh") || positionP2Map.get(selectedPosition.id_chuc_vu)?.id_nhom_chuc_danh;
    if (!groupId) {
      messageApi.warning("Chọn nhóm chức danh P2 trước khi lưu tiêu chí");
      return;
    }
    setSaving(true);
    try {
      await P2API.replaceJobGroupCriteriaConfig(groupId, {
        tieu_chi: values.tieu_chi || [],
      });
      messageApi.success("Đã lưu trọng số tiêu chí P2 theo nhóm chức danh");
      await selectPosition(selectedPosition);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Không lưu được trọng số tiêu chí");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      {contextHolder}
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <Card style={{ borderRadius: 22, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Row justify="space-between" align="middle" gutter={[16, 16]}>
            <Col>
              <Space size={14}>
                <div style={{ width: 54, height: 54, borderRadius: 16, display: "grid", placeItems: "center", background: "#7c3aed", color: "#fff", fontSize: 22 }}>
                  <SettingOutlined />
                </div>
                <Space direction="vertical" size={2}>
                  <Title level={3} style={{ margin: 0, color: colors.text }}>Cấu hình P2</Title>
                  <Text style={{ color: colors.sub }}>Thiết lập nhóm chức danh, tiêu chí năng lực, lương P2 tối đa và trọng số theo nhóm chức danh.</Text>
                </Space>
              </Space>
            </Col>
            <Col>
              <Button icon={<ReloadOutlined />} onClick={fetchData} style={{ borderRadius: 12 }}>Tải lại</Button>
            </Col>
          </Row>
        </Card>

        <Row gutter={[16, 16]}>
          <Col xs={24} md={6}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="Nhóm chức danh" value={groups.length} /></Card></Col>
          <Col xs={24} md={6}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="Nhóm đánh giá" value={evalGroups.length} /></Card></Col>
          <Col xs={24} md={6}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="Tiêu chí P2" value={criteria.length} /></Card></Col>
          <Col xs={24} md={6}><Card style={{ borderRadius: 18, background: colors.card }}><Statistic title="Chức vụ đã gán nhóm" value={positionP2Map.size} /></Card></Col>
        </Row>

        <Card style={{ borderRadius: 22, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Tabs
            items={[
              {
                key: "groups",
                label: "Nhóm chức danh",
                children: (
                  <Space direction="vertical" size={14} style={{ width: "100%" }}>
                    <Button type="primary" icon={<PlusOutlined />} onClick={openCreateGroup} style={{ borderRadius: 12 }}>Thêm nhóm</Button>
                    <Table
                      rowKey="id_nhom_chuc_danh"
                      loading={loading}
                      dataSource={groups}
                      locale={{ emptyText: <Empty description="Chưa có nhóm chức danh P2" /> }}
                      columns={[
                        { title: "Mã nhóm", dataIndex: "id_nhom_chuc_danh" },
                        { title: "Tên nhóm", dataIndex: "ten_nhom" },
                        { title: "Mô tả", dataIndex: "mo_ta", ellipsis: true },
                        {
                          title: "Chức vụ trong nhóm",
                          render: (_, record) => (
                            <Space direction="vertical" size={4}>
                              <Tag color="blue">{record.so_luong_chuc_vu || 0} chức vụ</Tag>
                              <Text style={{ color: colors.sub }}>
                                {(record.chuc_vu || []).map((item: any) => item.ten_chuc_vu).join(", ") || "Chưa gán"}
                              </Text>
                            </Space>
                          ),
                        },
                        {
                          title: "Thao tác",
                          render: (_, record) => (
                            <Space>
                              <Button icon={<EditOutlined />} onClick={() => openEditGroup(record)} />
                              <Popconfirm title="Xóa nhóm này?" onConfirm={() => remove("group", record.id_nhom_chuc_danh)}>
                                <Button danger icon={<DeleteOutlined />} />
                              </Popconfirm>
                            </Space>
                          ),
                        },
                      ]}
                    />
                  </Space>
                ),
              },
              {
                key: "eval-groups",
                label: "Nhóm đánh giá",
                children: (
                  <Space direction="vertical" size={14} style={{ width: "100%" }}>
                    <Button type="primary" icon={<PlusOutlined />} onClick={openCreateEvalGroup} style={{ borderRadius: 12 }}>Thêm nhóm đánh giá</Button>
                    <Table
                      rowKey="id"
                      loading={loading}
                      dataSource={evalGroups}
                      locale={{ emptyText: <Empty description="Chưa có nhóm đánh giá P2" /> }}
                      columns={[
                        { title: "Mã nhóm", dataIndex: "id" },
                        { title: "Tên nhóm", dataIndex: "ten_nhom" },
                        { title: "Trọng số", dataIndex: "trong_so", render: (v) => v === null || v === undefined ? "--" : `${v}%` },
                        { title: "Số tiêu chí", dataIndex: "so_luong_tieu_chi" },
                        { title: "Mô tả", dataIndex: "mo_ta", ellipsis: true },
                        {
                          title: "Thao tác",
                          render: (_, record) => (
                            <Space>
                              <Button icon={<EditOutlined />} onClick={() => openEditEvalGroup(record)} />
                              <Popconfirm title="Xóa nhóm đánh giá này?" onConfirm={() => remove("evalGroup", record.id)}>
                                <Button danger icon={<DeleteOutlined />} />
                              </Popconfirm>
                            </Space>
                          ),
                        },
                      ]}
                    />
                  </Space>
                ),
              },
              {
                key: "criteria",
                label: "Tiêu chí P2",
                children: (
                  <Space direction="vertical" size={14} style={{ width: "100%" }}>
                    <Button type="primary" icon={<PlusOutlined />} onClick={openCreateCriteria} style={{ borderRadius: 12 }}>Thêm tiêu chí</Button>
                    <Table
                      rowKey="id"
                      loading={loading}
                      dataSource={criteria}
                      locale={{ emptyText: <Empty description="Chưa có tiêu chí P2" /> }}
                      columns={[
                        { title: "Mã tiêu chí", dataIndex: "id" },
                        { title: "Tên tiêu chí", dataIndex: "ten_tieu_chi" },
                        { title: "Nhóm đánh giá", dataIndex: "ten_nhom_danh_gia_p2", render: (v) => v || "--" },
                        { title: "Mô tả", dataIndex: "mo_ta", ellipsis: true },
                        {
                          title: "Thao tác",
                          render: (_, record) => (
                            <Space>
                              <Button icon={<EditOutlined />} onClick={() => openEditCriteria(record)} />
                              <Popconfirm title="Xóa tiêu chí này?" onConfirm={() => remove("criteria", record.id)}>
                                <Button danger icon={<DeleteOutlined />} />
                              </Popconfirm>
                            </Space>
                          ),
                        },
                      ]}
                    />
                  </Space>
                ),
              },
              {
                key: "positions",
                label: "Cấu hình nhóm P2",
                children: (
                  <Row gutter={[18, 18]} align="top">
                    <Col xs={24} lg={9}>
                      <Table
                        rowKey="id_chuc_vu"
                        loading={loading}
                        dataSource={positions}
                        pagination={{ pageSize: 8 }}
                        rowClassName={(record) =>
                          selectedPosition?.id_chuc_vu === record.id_chuc_vu ? "ant-table-row-selected" : ""
                        }
                        onRow={(record) => ({
                          onClick: () => selectPosition(record),
                          style: { cursor: "pointer" },
                        })}
                        columns={[
                          { title: "Chức vụ", dataIndex: "ten_chuc_vu" },
                          {
                            title: "Nhóm P2",
                            render: (_, record) =>
                              positionP2Map.get(record.id_chuc_vu)?.ten_nhom_chuc_danh || <Tag>Chưa gán</Tag>,
                          },
                        ]}
                      />
                    </Col>
                    <Col xs={24} lg={15}>
                      {!selectedPosition ? (
                        <Card style={{ borderRadius: 18, background: colors.soft }}>
                          <Empty description="Chọn một chức vụ để xem nhóm chức danh P2 đang áp dụng" />
                        </Card>
                      ) : (
                        <Space direction="vertical" size={16} style={{ width: "100%" }}>
                          <Card
                            title={selectedPosition.ten_chuc_vu}
                            style={{ borderRadius: 18, background: colors.soft }}
                            extra={<Tag color="purple">{formatMoney(positionP2Map.get(selectedPosition.id_chuc_vu)?.luong_p2_toi_da)} VND</Tag>}
                          >
                            <Form form={positionForm} layout="vertical" onFinish={submitPositionP2}>
                              <Row gutter={14}>
                                <Col xs={24} md={12}>
                                  <Form.Item name="id_nhom_chuc_danh" label="Nhóm chức danh P2">
                                    <Select allowClear options={groups.map((item) => ({ value: item.id_nhom_chuc_danh, label: item.ten_nhom }))} />
                                  </Form.Item>
                                </Col>
                                <Col xs={24} md={12}>
                                  <Form.Item name="luong_p2_toi_da" label="Lương P2 tối đa">
                                    <InputNumber min={0} style={{ width: "100%" }} formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")} />
                                  </Form.Item>
                                </Col>
                                <Col span={24}>
                                  <Form.Item name="mo_ta" label="Ghi chú">
                                    <Input.TextArea rows={3} />
                                  </Form.Item>
                                </Col>
                              </Row>
                              <Button type="primary" htmlType="submit" loading={saving} style={{ borderRadius: 12 }}>Lưu chức vụ P2</Button>
                            </Form>
                          </Card>

                          <Card
                            title={`Trọng số tiêu chí theo nhóm ${positionP2Map.get(selectedPosition.id_chuc_vu)?.ten_nhom_chuc_danh || ""}`}
                            style={{ borderRadius: 18, background: colors.soft }}
                            extra={<Tag color={totalWeight === 100 ? "green" : "orange"}>Tổng {totalWeight}%</Tag>}
                          >
                            <Progress percent={Math.min(totalWeight, 100)} status={totalWeight === 100 ? "success" : "active"} />
                            <Form form={configForm} layout="vertical" onFinish={submitConfig} style={{ marginTop: 16 }}>
                              <Form.List name="tieu_chi">
                                {(fields, { add, remove }) => (
                                  <Space direction="vertical" size={10} style={{ width: "100%" }}>
                                    {fields.map((field) => (
                                      <Row gutter={12} key={field.key} align="middle">
                                        <Col xs={24} md={14}>
                                          <Form.Item {...field} name={[field.name, "id_tieu_chi"]} rules={[{ required: true, message: "Chọn tiêu chí" }]} style={{ marginBottom: 0 }}>
                                            <Select placeholder="Tiêu chí" options={criteria.map((item) => ({ value: item.id, label: item.ten_tieu_chi }))} />
                                          </Form.Item>
                                        </Col>
                                        <Col xs={18} md={7}>
                                          <Form.Item {...field} name={[field.name, "trong_so"]} rules={[{ required: true, message: "Nhập trọng số" }]} style={{ marginBottom: 0 }}>
                                            <InputNumber min={0} max={100} addonAfter="%" style={{ width: "100%" }} />
                                          </Form.Item>
                                        </Col>
                                        <Col xs={6} md={3}>
                                          <Button danger icon={<DeleteOutlined />} onClick={() => remove(field.name)} />
                                        </Col>
                                      </Row>
                                    ))}
                                    <Button icon={<PlusOutlined />} onClick={() => add()} style={{ borderRadius: 10 }}>Thêm tiêu chí</Button>
                                  </Space>
                                )}
                              </Form.List>
                              <Space style={{ marginTop: 16 }}>
                                <Button type="primary" htmlType="submit" loading={saving} disabled={!positionConfig} style={{ borderRadius: 12 }}>Lưu trọng số</Button>
                                <Text style={{ color: colors.sub }}>BE mới dùng cấu hình theo nhóm chức danh; tổng trọng số phải bằng 100%.</Text>
                              </Space>
                            </Form>
                          </Card>
                        </Space>
                      )}
                    </Col>
                  </Row>
                ),
              },
            ]}
          />
        </Card>
      </Space>

      <FormModalLayout
        open={groupOpen}
        setOpen={setGroupOpen}
        isDark={isDark}
        title={editingGroup ? "Cập nhật nhóm chức danh" : "Thêm nhóm chức danh"}
        subtitle="Chọn các chức vụ thuộc nhóm. Nếu chức vụ đang ở nhóm khác, hệ thống sẽ hỏi xác nhận trước khi chuyển."
        width={760}
        loading={saving}
        onSubmit={() => groupForm.submit()}
        submitText={editingGroup ? "Cập nhật" : "Thêm mới"}
      >
        <Form form={groupForm} layout="vertical" onFinish={submitGroup}>
          <Form.Item name="id_nhom_chuc_danh" label="Mã nhóm" rules={[{ required: !editingGroup, message: "Nhập mã nhóm" }]}>
            <Input disabled={!!editingGroup} placeholder="VD: NCD001" />
          </Form.Item>
          <Form.Item name="ten_nhom" label="Tên nhóm" rules={[{ required: true, message: "Nhập tên nhóm" }]}>
            <Input />
          </Form.Item>
          <Form.Item name="mo_ta" label="Mô tả">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="chuc_vu" label="Chức vụ trong nhóm">
            <Select
              mode="multiple"
              allowClear
              optionFilterProp="label"
              options={positions.map((item) => ({
                value: item.id_chuc_vu,
                label: `${item.ten_chuc_vu}${positionP2Map.get(item.id_chuc_vu)?.ten_nhom_chuc_danh ? ` - ${positionP2Map.get(item.id_chuc_vu)?.ten_nhom_chuc_danh}` : ""}`,
              }))}
            />
          </Form.Item>
        </Form>
      </FormModalLayout>

      <FormModalLayout
        open={Boolean(groupConflict)}
        setOpen={(next) => !next && setGroupConflict(null)}
        isDark={isDark}
        title="Xác nhận chuyển chức vụ"
        subtitle="Một số chức vụ bạn chọn đang thuộc nhóm chức danh khác. Xác nhận sẽ chuyển các chức vụ này sang nhóm hiện tại."
        width={760}
        loading={saving}
        submitText="Xác nhận chuyển nhóm"
        onSubmit={confirmMoveGroup}
        extraFooter={
          <Button onClick={reviewGroupConflict}>
            Xem lại lựa chọn
          </Button>
        }
      >
        <Space direction="vertical" size={16} style={{ width: "100%" }}>
          <Card
            style={{
              borderRadius: 16,
              border: `1px solid ${isDark ? "#7f1d1d" : "#fecaca"}`,
              background: isDark ? "rgba(127,29,29,0.18)" : "#fff7ed",
            }}
          >
            <Space align="start" size={14}>
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 14,
                  display: "grid",
                  placeItems: "center",
                  background: "#f97316",
                  color: "#fff",
                  fontSize: 20,
                  flex: "0 0 auto",
                }}
              >
                <ExclamationCircleOutlined />
              </div>
              <Space direction="vertical" size={4}>
                <Text strong style={{ color: colors.text }}>
                  BE yêu cầu xác nhận trước khi chuyển nhóm
                </Text>
                <Text style={{ color: colors.sub }}>
                  {groupConflict?.message ||
                    "Gửi lại request với force=true để chuyển chức vụ sang nhóm mới."}
                </Text>
              </Space>
            </Space>
          </Card>

          <Table
            rowKey={(record: any) => `${record.id_chuc_vu || record.ten_chuc_vu}-${record.id_nhom_cu || record.ten_nhom_cu}`}
            pagination={false}
            dataSource={groupConflict?.conflicts || []}
            columns={[
              {
                title: "Chức vụ",
                dataIndex: "ten_chuc_vu",
                render: (value) => <Text strong>{value}</Text>,
              },
              {
                title: "Nhóm hiện tại",
                render: (_: any, record: any) => (
                  <Tag color="orange">
                    {record.ten_nhom_cu || record.id_nhom_cu || "Nhóm khác"}
                  </Tag>
                ),
              },
              {
                title: "Sau xác nhận",
                render: () => (
                  <Tag color="green">
                    {groupForm.getFieldValue("ten_nhom") || "Nhóm đang chỉnh"}
                  </Tag>
                ),
              },
            ]}
          />
        </Space>
      </FormModalLayout>

      <FormModalLayout
        open={evalGroupOpen}
        setOpen={setEvalGroupOpen}
        isDark={isDark}
        title={editingEvalGroup ? "Cập nhật nhóm đánh giá P2" : "Thêm nhóm đánh giá P2"}
        subtitle="Nhóm dùng để gom tiêu chí P2 cho dễ đọc khi trưởng phòng đánh giá."
        width={680}
        loading={saving}
        onSubmit={() => evalGroupForm.submit()}
        submitText={editingEvalGroup ? "Cập nhật" : "Thêm mới"}
      >
        <Form form={evalGroupForm} layout="vertical" onFinish={submitEvalGroup}>
          <Form.Item name="id" label="Mã nhóm" rules={[{ required: !editingEvalGroup, message: "Nhập mã nhóm" }]}>
            <Input disabled={!!editingEvalGroup} placeholder="VD: NGP2_01" />
          </Form.Item>
          <Form.Item name="ten_nhom" label="Tên nhóm" rules={[{ required: true, message: "Nhập tên nhóm" }]}>
            <Input />
          </Form.Item>
          <Form.Item name="trong_so" label="Trọng số nhóm (%)">
            <InputNumber min={0} max={100} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="mo_ta" label="Mô tả">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </FormModalLayout>

      <FormModalLayout
        open={criteriaOpen}
        setOpen={setCriteriaOpen}
        isDark={isDark}
        title={editingCriteria ? "Cập nhật tiêu chí P2" : "Thêm tiêu chí P2"}
        subtitle="Tiêu chí sẽ được gán trọng số theo từng chức vụ ở tab cấu hình theo chức vụ."
        width={720}
        loading={saving}
        onSubmit={() => criteriaForm.submit()}
        submitText={editingCriteria ? "Cập nhật" : "Thêm mới"}
      >
        <Form form={criteriaForm} layout="vertical" onFinish={submitCriteria}>
          <Form.Item name="id" label="Mã tiêu chí" rules={[{ required: !editingCriteria, message: "Nhập mã tiêu chí" }]}>
            <Input disabled={!!editingCriteria} placeholder="VD: TC001" />
          </Form.Item>
          <Form.Item name="ten_tieu_chi" label="Tên tiêu chí" rules={[{ required: true, message: "Nhập tên tiêu chí" }]}>
            <Input />
          </Form.Item>
          <Form.Item name="id_nhom_danh_gia_p2" label="Nhóm đánh giá">
            <Select allowClear options={evalGroups.map((item) => ({ value: item.id, label: item.ten_nhom }))} />
          </Form.Item>
          <Form.Item name="mo_ta" label="Mô tả">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </FormModalLayout>
    </div>
  );
}

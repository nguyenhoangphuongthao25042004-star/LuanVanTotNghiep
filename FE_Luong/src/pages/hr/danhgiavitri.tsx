import {
  Button,
  Card,
  Col,
  Collapse,
  Empty,
  Form,
  Radio,
  Row,
  Select,
  Space,
  Spin,
  Statistic,
  Tag,
  Typography,
  message,
} from "antd";
import { CheckCircleOutlined, SaveOutlined } from "@ant-design/icons";
import { useEffect, useMemo, useState } from "react";
import { useTheme } from "../../context/giaodiencontext";
import { DanhGiaAPI } from "../../services/api.danhgia";
import API from "../../services/api";

const { Title, Text } = Typography;

const HRDanhGiaViTri = () => {
  const { isDark } = useTheme();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState<any>({});
  const [positions, setPositions] = useState<any[]>([]);

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
    text: isDark ? "#f8fafc" : "#111827",
    sub: isDark ? "#94a3b8" : "#64748b",
    soft: isDark ? "#111827" : "#f8fafc",
  };

  const groups = data.nhom_danh_gia || [];
  const totalCriteria = useMemo(
    () =>
      groups.reduce(
        (sum: number, group: any) => sum + Number(group.tieu_chi?.length || 0),
        0
      ),
    [groups]
  );

  const fetchData = async () => {
    setLoading(true);
    try {
      const [formRes, posRes] = await Promise.all([
        DanhGiaAPI.getFormDanhGiaChucVu(),
        API.get("/chuc-vu"),
      ]);
      setData(formRes.data.data || {});
      setPositions(posRes.data.data || []);
    } catch {
      message.error("Không tải được dữ liệu đánh giá vị trí");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (values: any) => {
    const luaChon = Object.entries(values.lua_chon || {}).map(
      ([ma_tieu_chi, cap_do]) => ({
        ma_tieu_chi,
        cap_do: Number(cap_do),
      })
    );

    if (luaChon.length !== totalCriteria) {
      message.warning("Vui lòng chọn đủ cấp độ cho tất cả tiêu chí");
      return;
    }

    setSaving(true);
    try {
      await DanhGiaAPI.createDanhGiaChucVu({
        id_chuc_vu: values.id_chuc_vu,
        lua_chon: luaChon,
      });
      message.success("Lưu đánh giá vị trí thành công");
      form.resetFields();
    } catch (error: any) {
      message.error(
        error?.response?.data?.message || "Không lưu được đánh giá vị trí"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <Card style={{ borderRadius: 22, border: `1px solid ${colors.border}`, background: colors.card }}>
          <Row justify="space-between" align="middle" gutter={[16, 16]}>
            <Col>
              <Title level={3} style={{ margin: 0, color: colors.text }}>
                Đánh giá vị trí
              </Title>
              <Text style={{ color: colors.sub }}>
                Chọn chức vụ, đánh giá từng tiêu chí theo cấp độ và lưu kết quả.
              </Text>
            </Col>
            <Col>
              <Space wrap>
                <Tag color={data.cau_hinh_he_so ? "green" : "red"}>
                  {data.cau_hinh_he_so ? "Có cấu hình hệ số" : "Thiếu cấu hình hệ số"}
                </Tag>
                <Tag color={data.cau_hinh_luong ? "green" : "red"}>
                  {data.cau_hinh_luong?.so_bac || 0} bậc lương
                </Tag>
              </Space>
            </Col>
          </Row>
        </Card>

        <Spin spinning={loading}>
          <Form form={form} layout="vertical" onFinish={handleSubmit}>
            <Row gutter={[18, 18]} align="top">
              <Col xs={24} lg={7}>
                <Card
                  style={{
                    borderRadius: 22,
                    border: `1px solid ${colors.border}`,
                    background: colors.card,
                    position: "sticky",
                    top: 16,
                  }}
                >
                  <Space direction="vertical" size={16} style={{ width: "100%" }}>
                    <Form.Item
                      name="id_chuc_vu"
                      label="Chức vụ cần đánh giá"
                      rules={[{ required: true, message: "Vui lòng chọn chức vụ" }]}
                    >
                      <Select
                        showSearch
                        placeholder="Chọn chức vụ"
                        optionFilterProp="label"
                        options={positions.map((item) => ({
                          value: item.id_chuc_vu,
                          label: item.ten_chuc_vu,
                        }))}
                      />
                    </Form.Item>

                    <Row gutter={12}>
                      <Col span={12}>
                        <Statistic title="Nhóm" value={groups.length} />
                      </Col>
                      <Col span={12}>
                        <Statistic title="Tiêu chí" value={totalCriteria} />
                      </Col>
                    </Row>

                    <div style={{ padding: 14, borderRadius: 16, background: colors.soft }}>
                      <Text strong style={{ color: colors.text }}>
                        Cấu hình áp dụng
                      </Text>
                      <br />
                      <Text style={{ color: colors.sub }}>
                        Hệ số: {data.cau_hinh_he_so?.he_so_min || "--"} -{" "}
                        {data.cau_hinh_he_so?.he_so_max || "--"}
                      </Text>
                      <br />
                      <Text style={{ color: colors.sub }}>
                        Lương cơ sở: {data.cau_hinh_luong?.luong_co_so || "--"}
                      </Text>
                    </div>

                    <Button
                      type="primary"
                      htmlType="submit"
                      loading={saving}
                      icon={<SaveOutlined />}
                      block
                      style={{ borderRadius: 12, height: 42 }}
                    >
                      Lưu đánh giá
                    </Button>
                  </Space>
                </Card>
              </Col>

              <Col xs={24} lg={17}>
                {groups.length === 0 ? (
                  <Card style={{ borderRadius: 22 }}>
                    <Empty description="Chưa có cấu hình nhóm và tiêu chí đánh giá" />
                  </Card>
                ) : (
                  <Collapse
                    defaultActiveKey={groups[0]?.id ? [String(groups[0].id)] : []}
                    expandIconPosition="end"
                    style={{ background: "transparent", border: "none" }}
                    items={groups.map((group: any, index: number) => ({
                      key: String(group.id),
                      label: (
                        <Space wrap>
                          <Text strong style={{ color: colors.text }}>
                            {index + 1}. {group.ten_nhom}
                          </Text>
                          <Tag color="purple">Trọng số {group.trong_so}%</Tag>
                          <Tag>{group.tieu_chi?.length || 0} tiêu chí</Tag>
                        </Space>
                      ),
                      style: {
                        marginBottom: 16,
                        borderRadius: 22,
                        border: `1px solid ${colors.border}`,
                        background: colors.card,
                        overflow: "hidden",
                      },
                      children: (
                        <Space direction="vertical" size={14} style={{ width: "100%" }}>
                          {(group.tieu_chi || []).map((criterion: any) => (
                            <div
                              key={criterion.ma_tieu_chi}
                              style={{
                                padding: 16,
                                borderRadius: 16,
                                border: `1px solid ${colors.border}`,
                                background: colors.soft,
                              }}
                            >
                              <Space align="start" style={{ width: "100%" }}>
                                <CheckCircleOutlined style={{ color: "#2563eb", marginTop: 3 }} />
                                <div style={{ width: "100%" }}>
                                  <Text strong style={{ color: colors.text }}>
                                    {criterion.ten_tieu_chi || criterion.ma_tieu_chi}
                                  </Text>
                                  <Form.Item
                                    name={["lua_chon", criterion.ma_tieu_chi]}
                                    rules={[{ required: true, message: "Chọn một cấp độ" }]}
                                    style={{ margin: "12px 0 0" }}
                                  >
                                    <Radio.Group style={{ width: "100%" }}>
                                      <Space direction="vertical" size={10} style={{ width: "100%" }}>
                                        {(criterion.cap_do || []).map((level: any) => (
                                          <Radio.Button
                                            key={level.id}
                                            value={level.cap_do}
                                            style={{
                                              width: "100%",
                                              minHeight: 44,
                                              height: "auto",
                                              borderRadius: 12,
                                              padding: "8px 12px",
                                              marginBottom: 4,
                                            }}
                                          >
                                            <Space wrap>
                                              <Tag color="blue">Cấp {level.cap_do}</Tag>
                                              <Text>{level.noi_dung}</Text>
                                              <Text type="secondary">{level.diem} điểm</Text>
                                            </Space>
                                          </Radio.Button>
                                        ))}
                                      </Space>
                                    </Radio.Group>
                                  </Form.Item>
                                </div>
                              </Space>
                            </div>
                          ))}
                        </Space>
                      ),
                    }))}
                  />
                )}
              </Col>
            </Row>
          </Form>
        </Spin>
      </Space>
    </div>
  );
};

export default HRDanhGiaViTri;

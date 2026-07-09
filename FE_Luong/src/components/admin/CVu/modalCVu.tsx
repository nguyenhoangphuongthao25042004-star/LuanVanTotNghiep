import { Card, Col, Form, Input, InputNumber, notification, Row, Space} from "antd";
import FormModalLayout from "../../common/bocucmodalbieumau";
import Title from "antd/es/typography/Title";
import Text from "antd/es/typography/Text";
import { useEffect } from "react";
import { createCVu, UpdateCVu } from "../../../services/api.CVu";
interface ModalCVuProps {
  isDark: boolean;
  openModal: boolean;
  setOpenModal: (open: boolean) => void;
  selectedRole: any;
  form: any;
  textColor: string;
  subText: string;
  borderColor: string;
  GetAPI: () => void;
  onRoleUpdated?: (id: string, data: any) => void;
}

const ModalCVu = (props: ModalCVuProps) => {
  const {
    isDark,
    openModal,
    setOpenModal,
    selectedRole,
    form,
    textColor,
    subText,
    GetAPI,
    borderColor,
    onRoleUpdated,
  } = props;

  useEffect(() => {
    if (selectedRole) {
      form.setFieldsValue({
        id_chuc_vu: selectedRole.id_chuc_vu,
        ten_chuc_vu: selectedRole.ten_chuc_vu,
        trang_thai: selectedRole.trang_thai === "hoat_dong",
      });
    }
  }, [form, selectedRole]);
  // Lấy dữ liệu API tạo chức vụ
  const HandleCreate = async () => {
    try {
      const values = await form.validateFields();

      await createCVu(values);

      notification.success({
        message: "SUCCESS",
        description: "Thêm chức vụ thành công",
        placement: "topRight",
        style: {
          zIndex: 99910,
        },
      });

      setOpenModal(false);

      await GetAPI();
      form.resetFields();
    } catch (error: any) {
      notification.error({
        message: "ERROR",
        description: error.response?.data?.message || "Có lỗi xảy ra",
        style: {
          zIndex: 99910,
        },
      });
    }
  };

  // Lấy dữ liệu API cập nhật chức vụ
  const HandleUpdate = async (id: string) => {
    try {
      const values = await form.validateFields();
      const isActive =
        values.trang_thai === undefined
          ? selectedRole?.trang_thai === "hoat_dong"
          : values.trang_thai === true || values.trang_thai === "hoat_dong";
      const trangThai = isActive ? "hoat_dong" : "tam_khoa";
      const payload = {
        ...values,
        trang_thai: trangThai,
      };

      await UpdateCVu(id, payload);

      notification.success({
        message: "SUCCESS",
        description: "Cập nhật chức vụ thành công",
        placement: "topRight",
      });

      setOpenModal(false);

      onRoleUpdated?.(id, {
        ...selectedRole,
        ...values,
        trang_thai: trangThai,
      });
      form.resetFields();
    } catch (error: any) {
      notification.error({
        message: "ERROR",
        description: error.response?.data?.message || "Có lỗi xảy ra",
      });
    }
  };
  return (
    <FormModalLayout
      open={openModal}
      setOpen={setOpenModal}
      isDark={isDark}
      title={selectedRole ? "Cập nhật chức vụ" : "Thêm chức vụ"}
      subtitle="Thiết lập thông tin và cấu hình chức vụ"
      onSubmit={
        selectedRole
          ? () => HandleUpdate(selectedRole.id_chuc_vu)
          : HandleCreate
      }
      submitText={selectedRole ? "Cập nhật chức vụ" : "Lưu chức vụ"}
    >
      <Form layout="vertical" form={form}>
        {/* INFO */}

        <Card
          style={{
            marginBottom: 22,

            borderRadius: 24,

            background: isDark ? "#111827" : "#f8fafc",

            border: `1px solid ${borderColor}`,
          }}
        >
          <Space
            orientation="vertical"
            size={22}
            style={{
              width: "100%",
            }}
          >
            <div>
              <Title
                level={4}
                style={{
                  marginBottom: 4,

                  color: textColor,
                }}
              >
                Thông tin chức vụ
              </Title>

              <Text
                style={{
                  color: subText,
                }}
              >
                Thiết lập dữ liệu cơ bản cho chức vụ
              </Text>
            </div>

            <Row gutter={[22, 22]}>
              <Col xs={24} md={12}>
                <Form.Item
                  label="Mã chức vụ"
                  name="id_chuc_vu"
                  rules={[
                    {
                      required: true,
                      message: "Vui lòng nhập mã chức vụ",
                    },
                  ]}
                >
                  <Input
                    disabled={!!selectedRole}
                    size="large"
                    placeholder="Nhập mã chức vụ"
                    style={{
                      height: 52,

                      borderRadius: 16,

                      background: selectedRole ? "#f1f5f9" : undefined,

                      color: selectedRole ? "#94a3b8" : undefined,

                      cursor: selectedRole ? "not-allowed" : undefined,
                    }}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} md={12}>
                <Form.Item
                  label="Tên chức vụ"
                  name="ten_chuc_vu"
                  rules={[
                    {
                      required: true,
                      message: "Vui lòng nhập tên chức vụ",
                    },
                  ]}
                >
                  <Input
                    size="large"
                    placeholder="Ví dụ: Trưởng phòng"
                    style={{
                      height: 52,

                      borderRadius: 16,
                    }}
                  />
                </Form.Item>
              </Col>
            </Row>
          </Space>
        </Card>

        <Card
          style={{
            marginTop: 22,
            borderRadius: 24,
            background: isDark ? "#111827" : "#f8fafc",
            border: `1px solid ${borderColor}`,
          }}
        >
          <Space orientation="vertical" size={22} style={{ width: "100%" }}>
            <div>
              <Title level={4} style={{ marginBottom: 4, color: textColor }}>
                Mức P2 tối đa
              </Title>
              <Text style={{ color: subText }}>
                Trần lương P2 (đánh giá năng lực) áp dụng cho chức vụ này. API danh sách chức vụ
                hiện chưa trả lại giá trị hiện tại (Backend Gap) — nhập số mới để cập nhật.
              </Text>
            </div>
            <Form.Item label="Mức P2 tối đa (VND)" name="luong_p2_toi_da">
              <InputNumber<number>
                size="large"
                min={0}
                addonAfter="VND"
                style={{ width: "100%", height: 52, borderRadius: 16 }}
                formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                parser={(value) => Number(String(value || "").replace(/,/g, ""))}
              />
            </Form.Item>
          </Space>
        </Card>
      </Form>
    </FormModalLayout>
  );
};

export default ModalCVu;

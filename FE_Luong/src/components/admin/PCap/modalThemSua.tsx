import TextArea from "antd/es/input/TextArea";
import FormModalLayout from "../../common/bocucmodalbieumau";
import {
  Card,
  Col,
  Form,
  Input,
  InputNumber,
  notification,
  Radio,
  Row,
  Select,
  Switch,
} from "antd";
import { Create_PhuCap, Update_PhuCap } from "../../../services/api.phucap";

interface ModalThemSuaProps {
  isDark: boolean;
  openModal: boolean;
  setOpenModal: (open: boolean) => void;
  editingData: any;
  form: any;
  //   textColor: string;
  //   subText: string;
  //   borderColor: string;
  //   GetAPI: () => void;
  loaiPhuCap: any[];
  phongBanData: any[];
  chucVuData: any[];
  doiTuongData: any[];
  selectedScope: string;
  GetAPI_PhuCap: () => void;
}
const ModalThemSua = (props: ModalThemSuaProps) => {
  const {
    isDark,
    openModal,
    setOpenModal,
    editingData,
    form,
    loaiPhuCap,
    phongBanData,
    chucVuData,
    doiTuongData,
    selectedScope,
    GetAPI_PhuCap,
  } = props;
  //   Xử lý thêm dữ liệu
  const getErrorMessage = (error: any, fallback: string) => {
    if (error?.errorFields) return "";
    return (
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.message ||
      fallback
    );
  };

  const buildPayload = (values: any) => {
    const phamVi =
      values.pham_vi ??
      (typeof values.pham_vi_ap_dung === "string"
        ? values.pham_vi_ap_dung
        : values.pham_vi_ap_dung?.loai);

    return {
      ten_pc: values.ten_pc,
      gia_tri: values.gia_tri,
      mo_ta: values.mo_ta ?? null,
      trang_thai: editingData?.trang_thai ?? "AP_DUNG",
      pham_vi_ap_dung: phamVi,
      id_loai_pc: values.id_loai_pc,
      co_tinh_thue: Boolean(values.co_tinh_thue),
      co_tinh_bhxh: Boolean(values.co_tinh_bhxh),
      id_pban: phamVi === "PHONG_BAN" ? values.id_pban : null,
      id_chuc_vu: phamVi === "CHUC_VU" ? values.id_chuc_vu : null,
      id_doi_tuong: phamVi === "DOI_TUONG" ? values.id_doi_tuong : null,
    };
  };

  const HandleCreate = async () => {
    try {
      const values = await form.validateFields();
      const req = await Create_PhuCap(buildPayload(values));

      if (req.data.success) {
        notification.success({
          message: "SUCCESS",

          description: "Thêm phụ cấp thành công",

          placement: "topRight",
          style: {
            zIndex: 99910,
          },
        });
        form.resetFields();
        setOpenModal(false);
        await GetAPI_PhuCap();
      }
    } catch (error: any) {
      const errorMessage = getErrorMessage(error, "Thêm phụ cấp thất bại");
      if (errorMessage)
        notification.error({
          message: "ERROR",

          description: error.response?.data?.message || "Có lỗi xảy ra",

          placement: "topRight",
          style: {
            zIndex: 99910,
          },
        });
    }
  };

  const HandleUpdate = async (id: string) => {
    try {
      const values = await form.validateFields();
      const req = await Update_PhuCap(id, buildPayload(values));

      if (req.data.success) {
        notification.success({
          message: "SUCCESS",

          description: "Cập nhật loại phụ cấp thành công",

          placement: "topRight",
          style: {
            zIndex: 99910,
          },
        });
        form.resetFields();
        setOpenModal(false);
        await GetAPI_PhuCap();
      }
    } catch (error: any) {
      const errorMessage = getErrorMessage(error, "Cập nhật phụ cấp thất bại");
      if (errorMessage)
        notification.error({
          message: "ERROR",

          description: errorMessage,

          placement: "topRight",
          style: {
            zIndex: 99910,
          },
        });
    }
  };

  return (
    <FormModalLayout
      open={openModal}
      setOpen={setOpenModal}
      isDark={isDark}
      title={editingData ? "Cập nhật phụ cấp / trợ cấp" : "Thêm phụ cấp / trợ cấp"}
      subtitle="Thiết lập khoản đãi ngộ, phạm vi áp dụng, thuế TNCN và BHXH"
      onSubmit={
        editingData ? () => HandleUpdate(editingData.id_pc) : HandleCreate
      }
      submitText={editingData ? "Cập nhật phụ cấp" : "Lưu phụ cấp"}
    >
      <Form layout="vertical" form={form}>
        {/* THÔNG TIN PHỤ CẤP */}
        <Card
          title="Thông tin phụ cấp"
          style={{
            borderRadius: 22,
            marginBottom: 22,
            border: "none",
            boxShadow: "0 4px 24px rgba(15,23,42,0.06)",
          }}
        >
          <Row gutter={[20, 20]}>
            <Col xs={24} md={12}>
              <Form.Item
                label="Tên phụ cấp"
                name="ten_pc"
                rules={[
                  { required: true, message: "Vui lòng nhập tên phụ cấp" },
                ]}
              >
                <Input
                  size="large"
                  placeholder="Nhập tên phụ cấp"
                  style={{ height: 52, borderRadius: 14 }}
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                label="Loại phụ cấp"
                name="id_loai_pc"
                rules={[
                  { required: true, message: "Vui lòng chọn loại phụ cấp" },
                ]}
              >
                <Select
                  size="large"
                  placeholder="Chọn loại phụ cấp"
                  style={{ height: 52 }}
                  getPopupContainer={(trigger) => trigger.parentElement}
                  options={loaiPhuCap.map((item) => ({
                    value: item.id_loai_pc,
                    label: item.ten_loai,
                  }))}
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                label="Giá trị"
                name="gia_tri"
                rules={[{ required: true, message: "Vui lòng nhập giá trị" }]}
              >
                <InputNumber
                  size="large"
                  addonAfter="VNĐ"
                  style={{ width: "100%", height: 52 }}
                  formatter={(value) =>
                    `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                  }
                  parser={(value) => value?.replace(/\$\s?|(,*)/g, "") as any}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item label="Mô tả" name="mo_ta">
                <TextArea
                  rows={4}
                  placeholder="Nhập mô tả..."
                  style={{ borderRadius: 14 }}
                />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        <Card
          title="Thuế và bảo hiểm"
          style={{
            borderRadius: 22,
            marginBottom: 22,
            border: "none",
            boxShadow: "0 4px 24px rgba(15,23,42,0.06)",
          }}
        >
          <Row gutter={[16, 16]}>
            <Col xs={24} md={12}>
              <Form.Item
                name="co_tinh_thue"
                label="Có tính thuế TNCN"
                valuePropName="checked"
                initialValue={false}
                extra="Bật khi khoản này được cộng vào thu nhập chịu thuế."
              >
                <Switch checkedChildren="Có" unCheckedChildren="Không" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="co_tinh_bhxh"
                label="Có tính BHXH"
                valuePropName="checked"
                initialValue={false}
                extra="Bật khi khoản này được cộng vào lương đóng BHXH."
              >
                <Switch checkedChildren="Có" unCheckedChildren="Không" />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        {/* PHẠM VI ÁP DỤNG */}
        <Card
          title="Phạm vi áp dụng"
          style={{
            borderRadius: 22,
            border: "none",
            boxShadow: "0 4px 24px rgba(15,23,42,0.06)",
          }}
        >
          <Form.Item
            name="pham_vi"
            rules={[{ required: true, message: "Vui lòng chọn phạm vi" }]}
          >
            <Radio.Group style={{ width: "100%" }}>
              <Row gutter={[16, 16]}>
                <Col xs={24} md={12}>
                  <Radio.Button
                    value="TOAN_CONG_TY"
                    style={{ width: "100%", textAlign: "center" }}
                  >
                    🌍 Toàn công ty
                  </Radio.Button>
                </Col>
                <Col xs={24} md={12}>
                  <Radio.Button
                    value="PHONG_BAN"
                    style={{ width: "100%", textAlign: "center" }}
                  >
                    🏢 Phòng ban
                  </Radio.Button>
                </Col>
                <Col xs={24} md={12}>
                  <Radio.Button
                    value="CHUC_VU"
                    style={{ width: "100%", textAlign: "center" }}
                  >
                    👔 Chức vụ
                  </Radio.Button>
                </Col>
                <Col xs={24} md={12}>
                  <Radio.Button
                    value="DOI_TUONG"
                    style={{ width: "100%", textAlign: "center" }}
                  >
                    👤 Đối tượng
                  </Radio.Button>
                </Col>
              </Row>
            </Radio.Group>
          </Form.Item>

          {/* PHÒNG BAN */}
          {selectedScope === "PHONG_BAN" && (
            <Form.Item
              label="Phòng ban"
              name="id_pban"
              rules={[{ required: true, message: "Vui lòng chọn phòng ban" }]}
            >
              <Select
                size="large"
                placeholder="Chọn phòng ban"
                getPopupContainer={(trigger) => trigger.parentElement}
                options={phongBanData.map((item) => ({
                  value: item.id_pb,
                  label: item.ten_pb,
                }))}
              />
            </Form.Item>
          )}

          {/* CHỨC VỤ */}
          {selectedScope === "CHUC_VU" && (
            <Form.Item
              label="Chức vụ"
              name="id_chuc_vu"
              rules={[{ required: true, message: "Vui lòng chọn chức vụ" }]}
            >
              <Select
                size="large"
                placeholder="Chọn chức vụ"
                getPopupContainer={(trigger) => trigger.parentElement}
                options={chucVuData.map((item) => ({
                  value: item.id_chuc_vu,
                  label: item.ten_chuc_vu,
                }))}
              />
            </Form.Item>
          )}

          {/* ĐỐI TƯỢNG */}
          {selectedScope === "DOI_TUONG" && (
            <Form.Item
              label="Đối tượng áp dụng"
              name="id_doi_tuong"
              rules={[{ required: true, message: "Vui lòng chọn đối tượng" }]}
            >
              <Select
                size="large"
                placeholder="Chọn đối tượng"
                getPopupContainer={(trigger) => trigger.parentElement}
                options={doiTuongData.map((item) => ({
                  value: item.id_doi_tuong,
                  label: item.ten_doi_tuong,
                }))}
              />
            </Form.Item>
          )}
        </Card>
      </Form>
    </FormModalLayout>
  );
};

export default ModalThemSua;

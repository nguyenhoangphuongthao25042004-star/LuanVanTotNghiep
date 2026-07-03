import { CloseOutlined, SearchOutlined } from "@ant-design/icons";

import { Button, Card, Col, Input, Modal, Row, Space } from "antd";

import Text from "antd/es/typography/Text";
import Title from "antd/es/typography/Title";
import { CreateLoaiPC, UpdateLoaiPC } from "../../../services/api.LoaiPhuCap";
import { notification } from "antd";
import TablePC from "./tablePC";

interface LoaiPCModalProps {
  isDark: boolean;

  openLoaiModal: boolean;

  setOpenLoaiModal: (open: boolean) => void;

  timkiemLoai: string;

  setSearchLoai: (value: string) => void;

  tenLoai: string;

  setTenLoai: (value: string) => void;

  idLoaiPC: string;

  setIdLoaiPC: (value: string) => void;

  filteredLoaiPhuCap: any[];

  editingLoai: any;

  setEditingLoai: (record: any) => void;

  setLoaiPhuCap: (data: any) => void;

  message: any;
  form: any;
  GetAPI: () => void;
}

const LoaiPCModal = (props: LoaiPCModalProps) => {
  const {
    openLoaiModal,

    setOpenLoaiModal,

    timkiemLoai,

    setSearchLoai,

    tenLoai,

    setTenLoai,

    idLoaiPC,

    setIdLoaiPC,

    filteredLoaiPhuCap,

    editingLoai,

    setEditingLoai,

    setLoaiPhuCap,

    isDark,

    message,
    GetAPI,
  } = props;

  const cardColor = isDark ? "#0f172a" : "#ffffff";

  const borderColor = isDark ? "rgba(148,163,184,0.14)" : "#e2e8f0";

  const textColor = isDark ? "#f8fafc" : "#0f172a";

  const subText = isDark ? "#94a3b8" : "#64748b";
  // API cho tạo loại phụ cấp
  const HandleCreate = async () => {
    try {
      if (!idLoaiPC?.trim()) {
        notification.warning({
          message: "WARNING",

          description: "Vui lòng nhập ID loại phụ cấp",

          placement: "topRight",
        });

        return;
      }

      if (!tenLoai?.trim()) {
        notification.warning({
          message: "WARNING",

          description: "Vui lòng nhập tên loại phụ cấp",

          placement: "topRight",
        });

        return;
      }

      await CreateLoaiPC({
        id_loai_pc: idLoaiPC,
        ten_loai: tenLoai,
      });

      notification.success({
        message: "SUCCESS",

        description: "Thêm loại phụ cấp thành công",

        placement: "topRight",
        style: {
          zIndex: 99910,
        },
      });

      await GetAPI();

      setTenLoai("");

      setIdLoaiPC("");

      setEditingLoai(null);
    } catch (error: any) {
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

  // API cho update loại phụ cấp
  const UpdatePC = async () => {
    try {
      if (!tenLoai?.trim()) {
        notification.warning({
          message: "WARNING",

          description: "Vui lòng nhập tên loại phụ cấp",

          placement: "topRight",
        });

        return;
      }

      await UpdateLoaiPC(idLoaiPC, { ten_loai: tenLoai });

      setLoaiPhuCap((prev: any[]) =>
        prev.map((item) =>
          item.id_loai_pc === idLoaiPC
            ? {
                ...item,
                ten_loai: tenLoai,
              }
            : item,
        ),
      );

      notification.success({
        message: "SUCCESS",

        description: "Cập nhật loại phụ cấp thành công",

        placement: "topRight",
        style: {
          zIndex: 99910,
        },
      });

      setTenLoai("");

      setIdLoaiPC("");

      setEditingLoai(null);
    } catch (error: any) {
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

  return (
    <>
      {/* CSS */}

      <style>{`
.ant-modal-root {
  z-index: var(--app-overlay-z-index, 99900) !important;
}

.ant-modal-mask {
  z-index: calc(var(--app-overlay-z-index, 99900) - 1) !important;

  backdrop-filter: blur(12px);

  background: ${
    isDark ? "rgba(2,6,23,0.72)" : "rgba(15,23,42,0.45)"
  } !important;
}

.ant-modal-wrap {
  z-index: var(--app-overlay-z-index, 99900) !important;
}

.ant-notification {
  z-index: calc(var(--app-floating-z-index, 99910) + 3) !important;
}

.ant-notification-notice-wrapper {
  z-index: calc(var(--app-floating-z-index, 99910) + 3) !important;
}

.ant-notification-topRight {
  z-index: calc(var(--app-floating-z-index, 99910) + 3) !important;
}

.loai-pc-table .ant-table {
  background: ${isDark ? "#0f172a" : "#ffffff"} !important;
}
`}</style>

      <Modal
        open={openLoaiModal}
        footer={null}
        centered
        width={780}
        closeIcon={false}
        destroyOnClose
        zIndex={99900}
        onCancel={() => setOpenLoaiModal(false)}
        styles={{
          mask: {
            backdropFilter: "blur(12px)",

            background: isDark ? "rgba(2,6,23,0.72)" : "rgba(15,23,42,0.45)",
          },

          root: {
            padding: 0,

            overflow: "hidden",

            borderRadius: 32,

            background: "transparent",

            boxShadow: isDark
              ? "0 25px 80px rgba(0,0,0,0.55)"
              : "0 25px 80px rgba(15,23,42,0.20)",
          },

          body: {
            padding: 0,

            overflow: "hidden",

            borderRadius: 32,
          },
        }}
      >
        {/* WRAPPER */}

        <div
          style={{
            background: cardColor,

            borderRadius: 32,

            overflow: "hidden",

            position: "relative",
          }}
        >
          {/* HEADER */}

          <div
            style={{
              background: "linear-gradient(135deg,#2563eb,#4f46e5)",

              padding: "34px 36px",

              position: "relative",

              overflow: "hidden",
            }}
          >
            {/* DECOR */}

            <div
              style={{
                position: "absolute",

                top: -70,

                right: -70,

                width: 220,

                height: 220,

                borderRadius: "50%",

                background: "rgba(255,255,255,0.08)",
              }}
            />

            {/* CLOSE */}

            <Button
              type="text"
              icon={<CloseOutlined />}
              onClick={() => setOpenLoaiModal(false)}
              style={{
                position: "absolute",

                top: 20,

                right: 20,

                width: 46,

                height: 46,

                borderRadius: 16,

                color: "#fff",

                border: "1px solid rgba(255,255,255,0.25)",

                background: "rgba(255,255,255,0.08)",

                backdropFilter: "blur(10px)",

                zIndex: 2,
              }}
            />

            {/* TITLE */}

            <Space direction="vertical" size={4}>
              <Title
                level={2}
                style={{
                  margin: 0,

                  color: "#fff",

                  fontWeight: 700,
                }}
              >
                Quản lý loại phụ cấp
              </Title>

              <Text
                style={{
                  color: "rgba(255,255,255,0.82)",

                  fontSize: 15,
                }}
              >
                CRUD loại phụ cấp hệ thống
              </Text>
            </Space>
          </div>

          {/* BODY */}

          <div
            style={{
              padding: 24,
            }}
          >
            <Space
              direction="vertical"
              size={20}
              style={{
                width: "100%",
              }}
            >
              {/* SEARCH + CREATE */}

              <Card
                style={{
                  borderRadius: 24,

                  border: `1px solid ${borderColor}`,

                  background: isDark
                    ? "linear-gradient(145deg,#111827,#0f172a)"
                    : "linear-gradient(145deg,#ffffff,#f8fafc)",

                  boxShadow: isDark
                    ? "0 10px 30px rgba(0,0,0,0.35)"
                    : "0 10px 30px rgba(15,23,42,0.08)",
                }}
                bodyStyle={{
                  padding: 24,
                }}
              >
                <Row gutter={[20, 20]} align="middle">
                  {/* SEARCH */}

                  <Col xs={24} lg={8}>
                    <Space
                      direction="vertical"
                      size={10}
                      style={{
                        width: "100%",
                      }}
                    >
                      <Text
                        strong
                        style={{
                          color: textColor,

                          fontSize: 15,
                        }}
                      >
                        Tìm kiếm loại phụ cấp
                      </Text>

                      <Input
                        size="large"
                        prefix={
                          <SearchOutlined
                            style={{
                              color: "#94a3b8",
                            }}
                          />
                        }
                        placeholder="Nhập tên loại phụ cấp..."
                        value={timkiemLoai}
                        onChange={(e) => setSearchLoai(e.target.value)}
                        style={{
                          borderRadius: 18,

                          height: 54,

                          background: isDark ? "#111827" : "#fff",

                          border: `1px solid ${borderColor}`,

                          paddingInline: 16,
                        }}
                      />
                    </Space>
                  </Col>

                  {/* FORM */}

                  <Col xs={24} lg={16}>
                    <Row gutter={[16, 16]}>
                      {/* ID */}

                      <Col xs={24} md={7}>
                        <Space
                          direction="vertical"
                          size={10}
                          style={{
                            width: "100%",
                          }}
                        >
                          <Text
                            strong
                            style={{
                              color: textColor,

                              fontSize: 15,
                            }}
                          >
                            ID loại phụ cấp
                          </Text>

                          <Input
                            size="large"
                            placeholder="VD: LPC001"
                            value={idLoaiPC}
                            disabled={Boolean(editingLoai)}
                            onChange={(e) => setIdLoaiPC(e.target.value)}
                            style={{
                              borderRadius: 18,

                              height: 54,

                              background: isDark ? "#111827" : "#fff",

                              border: `1px solid ${borderColor}`,

                              paddingInline: 16,
                            }}
                          />
                        </Space>
                      </Col>

                      {/* NAME */}

                      <Col xs={24} md={11}>
                        <Space
                          direction="vertical"
                          size={10}
                          style={{
                            width: "100%",
                          }}
                        >
                          <Text
                            strong
                            style={{
                              color: textColor,

                              fontSize: 15,
                            }}
                          >
                            Tên loại phụ cấp
                          </Text>

                          <Input
                            size="large"
                            placeholder="Nhập tên loại phụ cấp..."
                            value={tenLoai}
                            onChange={(e) => setTenLoai(e.target.value)}
                            style={{
                              borderRadius: 18,

                              height: 54,

                              background: isDark ? "#111827" : "#fff",

                              border: `1px solid ${borderColor}`,

                              paddingInline: 16,
                            }}
                          />
                        </Space>
                      </Col>

                      {/* BUTTON */}

                      <Col xs={24} md={6}>
                        <Space
                          direction="vertical"
                          size={10}
                          style={{
                            width: "100%",
                          }}
                        >
                          <Text
                            strong
                            style={{
                              color: "transparent",
                            }}
                          >
                            hidden
                          </Text>

                          <Button
                            type="primary"
                            size="large"
                            style={{
                              height: 54,

                              width: "100%",

                              borderRadius: 18,

                              fontWeight: 700,

                              fontSize: 15,

                              background: editingLoai
                                ? "linear-gradient(135deg,#f59e0b,#f97316)"
                                : "linear-gradient(135deg,#2563eb,#4f46e5)",

                              border: "none",

                              boxShadow: editingLoai
                                ? "0 10px 25px rgba(249,115,22,0.35)"
                                : "0 10px 25px rgba(37,99,235,0.35)",
                            }}
                            onClick={() => {
                              if (editingLoai) {
                                UpdatePC();
                              } else {
                                HandleCreate();
                              }
                            }}
                          >
                            {editingLoai ? "Cập nhật" : "Thêm loại"}
                          </Button>
                        </Space>
                      </Col>
                    </Row>
                  </Col>
                </Row>
              </Card>

              {/* TABLE */}

              <TablePC
                filteredLoaiPhuCap={filteredLoaiPhuCap}
                textColor={textColor}
                subText={subText}
                setEditingLoai={setEditingLoai}
                setIdLoaiPC={setIdLoaiPC}
                setTenLoai={setTenLoai}
                GetAPI={GetAPI}
              />
            </Space>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default LoaiPCModal;

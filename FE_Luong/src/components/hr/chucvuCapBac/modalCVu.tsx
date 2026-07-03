import {
  ArrowUpOutlined,
  CloseOutlined,
  TeamOutlined,
  UserOutlined,
} from "@ant-design/icons";

import {
  Avatar,
  Button,
  Card,
  Col,
  Modal,
  Progress,
  Row,
  Space,
  Tag,
} from "antd";
import Text from "antd/es/typography/Text";
import Title from "antd/es/typography/Title";
import MembersCVu from "./memberCVu";

interface ModalCVuProps {
  openModal: boolean;
  setOpenModal: (open: boolean) => void;
  selectedRole: any;
  isDark: boolean;
  borderColor: string;
  textColor: string;
  subText: string;
  setDetailCV: (data: any) => void;
DetailCV: any;
}
const ModalCVu = ({
  openModal,
  setOpenModal,
  selectedRole,
  isDark,
  borderColor,
  textColor,
  subText,
  setDetailCV,
  DetailCV,
}: ModalCVuProps) => {
  return (
    <Modal
      open={openModal}
      footer={null}
      centered
      closable={false}
      width={1000}
      zIndex={99900}
      onCancel={() => setOpenModal(false)}
      styles={{
        mask: {
          backdropFilter: "blur(12px)",

          background: "rgba(15,23,42,0.52)",
        },

        root: {
          padding: 0,

          borderRadius: 32,

          overflow: "hidden",

          background: "transparent",
        },

        body: {
          padding: 0,
        },
      }}
    >
      <div
        style={{
          background: isDark ? "#0f172a" : "#ffffff",

          borderRadius: 32,

          overflow: "hidden",
        }}
      >
        {/* HEADER */}

        <div
          style={{
            background: "linear-gradient(135deg,#2563eb,#7c3aed)",

            padding: "32px 36px",

            position: "relative",
          }}
        >
          <Button
            type="text"
            icon={<CloseOutlined />}
            onClick={() => setOpenModal(false)}
            style={{
              position: "absolute",

              top: 20,

              right: 20,

              width: 46,

              height: 46,

              borderRadius: 18,

              background: "rgba(255,255,255,0.12)",

              color: "#fff",
            }}
          />

          <Space direction="vertical" size={4}>
            <Tag
              color="blue"
              style={{
                width: "fit-content",

                borderRadius: 999,

                padding: "4px 14px",

                fontWeight: 700,
              }}
            >
              {selectedRole?.id_chuc_vu}
            </Tag>

            <Title
              level={2}
              style={{
                margin: 0,

                color: "#fff",
              }}
            >
              {selectedRole?.ten_chuc_vu}
            </Title>

            <Text
              style={{
                color: "rgba(255,255,255,0.82)",
              }}
            >
              Chi tiết chức vụ và yêu cầu năng lực
            </Text>
          </Space>
        </div>

        {/* BODY */}

        <div
          style={{
            padding: 28,

            maxHeight: "76vh",

            overflowY: "auto",
          }}
        >
          <Row gutter={[20, 20]}>
            {/* LEFT */}

            <Col xs={24} xl={15}>
              <Space
                direction="vertical"
                size={20}
                style={{
                  width: "100%",
                }}
              >
                <Card
                  style={{
                    borderRadius: 24,

                    background: isDark ? "#111827" : "#f8fafc",

                    border: `1px solid ${borderColor}`,
                  }}
                >
                  <Space size={16}>
                    <Avatar
                      size={74}
                      style={{
                        background: "linear-gradient(135deg,#2563eb,#7c3aed)",

                        fontSize: 28,
                      }}
                    >
                      <UserOutlined />
                    </Avatar>

                    <Space direction="vertical" size={2}>
                      <Text
                        style={{
                          color: subText,
                        }}
                      >
                        Chức vụ
                      </Text>

                      <Title
                        level={4}
                        style={{
                          margin: 0,

                          color: textColor,
                        }}
                      >
                        {selectedRole?.ten_chuc_vu}
                      </Title>

                      {/* <Space>
                        <BankOutlined
                          style={{
                            color: "#2563eb",
                          }}
                        />

                        <Text
                          style={{
                            color: textColor,
                          }}
                        >
                          {selectedRole?.ten_phong_ban}
                        </Text>
                      </Space> */}

                      <Space>
                        <TeamOutlined
                          style={{
                            color: "#2563eb",
                          }}
                        />

                        <Text
                          style={{
                            color: textColor,
                          }}
                        >
                          {selectedRole?.so_luong_nhan_vien} nhân sự
                        </Text>
                      </Space>
                    </Space>
                  </Space>
                </Card>

                {/* SKILL */}

                <Card
                  style={{
                    borderRadius: 24,

                    background: isDark ? "#111827" : "#f8fafc",

                    border: `1px solid ${borderColor}`,
                  }}
                >
                  <Space
                    direction="vertical"
                    size={18}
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
                        Kỹ năng yêu cầu
                      </Title>

                      <Text
                        style={{
                          color: subText,
                        }}
                      >
                        Các kỹ năng cần có cho vị trí
                      </Text>
                    </div>

                    <Space wrap>
                      {selectedRole?.kyNang?.map(
                        (skill: string, index: number) => (
                          <Tag
                            key={index}
                            color="blue"
                            style={{
                              borderRadius: 999,

                              padding: "8px 16px",

                              fontSize: 14,
                            }}
                          >
                            {skill}
                          </Tag>
                        ),
                      )}
                    </Space>
                  </Space>
                </Card>


                {/* Menber */}
                <MembersCVu
                  isDark={isDark}
                  borderColor={borderColor}
                  textColor={textColor}
                  subText={subText}
                  DetailCV={DetailCV}
                />
                


              </Space>
            </Col>

            {/* RIGHT */}

            <Col xs={24} xl={9}>
              <Space
                direction="vertical"
                size={20}
                style={{
                  width: "100%",
                }}
              >
                {/* KPI */}

                <Card
                  style={{
                    borderRadius: 24,

                    background: isDark ? "#111827" : "#f8fafc",

                    border: `1px solid ${borderColor}`,
                  }}
                >
                  <Space
                    direction="vertical"
                    size={18}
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
                        Năng lực trung bình
                      </Title>

                      <Text
                        style={{
                          color: subText,
                        }}
                      >
                        Hiệu suất nhân sự vị trí này
                      </Text>
                    </div>

                    <div
                      style={{
                        display: "flex",

                        justifyContent: "center",
                      }}
                    >
                      <Progress
                        type="dashboard"
                        percent={selectedRole?.nangLuc}
                        size={220}
                        strokeColor={{
                          "0%": "#60a5fa",

                          "100%": "#7c3aed",
                        }}
                      />
                    </div>
                  </Space>
                </Card>

                {/* SALARY */}

                <Card
                  style={{
                    borderRadius: 24,

                    background: "linear-gradient(135deg,#10b981,#06b6d4)",

                    border: "none",
                  }}
                >
                  <Space direction="vertical" size={12}>
                    <div
                      style={{
                        width: 64,

                        height: 64,

                        borderRadius: 20,

                        background: "rgba(255,255,255,0.16)",

                        display: "flex",

                        alignItems: "center",

                        justifyContent: "center",

                        fontSize: 30,

                        color: "#fff",
                      }}
                    >
                      <ArrowUpOutlined />
                    </div>

                    <div>
                      <Text
                        style={{
                          color: "rgba(255,255,255,0.82)",
                        }}
                      >
                        Lương trung bình
                      </Text>

                      <Title
                        level={3}
                        style={{
                          margin: "6px 0 0",

                          color: "#fff",
                        }}
                      >
                        {selectedRole?.luongTB} VNĐ
                      </Title>
                    </div>
                  </Space>
                </Card>
              </Space>
            </Col>
          </Row>
        </div>
      </div>
    </Modal>
  );
};

export default ModalCVu;

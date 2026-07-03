import {
  CloseOutlined,
  MailOutlined,
  PhoneOutlined,
  SearchOutlined,
  TrophyOutlined,
} from "@ant-design/icons";
import { IdcardOutlined } from "@ant-design/icons";
import {
  Avatar,
  Button,
  Card,
  Col,
  Input,
  Modal,
  Progress,
  Row,
  Space,
  Tag,
} from "antd";
import Text from "antd/es/typography/Text";
import Title from "antd/es/typography/Title";
import Members from "./members";
interface ModalChiTietPBProps {
  isDark: boolean;
  openModal: boolean;
  setOpenModal: (open: boolean) => void;
  selectedDepartment: any;
  borderColor: string;
  textColor: string;
  subText: string;
  detailPB: any;
  setDetailPB: (data: any) => void;
}

const ModalChiTietPB = (props: ModalChiTietPBProps) => {
  const {
    isDark,
    openModal,
    setOpenModal,
    selectedDepartment,
    borderColor,
    textColor,
    subText,
    detailPB,
    setDetailPB,
  } = props;

  const safeDetailPB = Array.isArray(detailPB)
  ? detailPB
  : [];

const TP = safeDetailPB.some(
  (item: any) => item.chuc_vu === "Trưởng phòng"
);

const DataTP = safeDetailPB.find(
  (item: any) => item.chuc_vu === "Trưởng phòng"
);
  return (
    <Modal
      open={openModal}
      footer={null}
      centered
      onCancel={() => setOpenModal(false)}
      closable={false}
      width={1000}
      zIndex={99900}
      styles={{
        mask: {
          backdropFilter: "blur(12px)",

          background: "rgba(15,23,42,0.52)",
        },

        root: {
          padding: 0,

          overflow: "hidden",

          borderRadius: 32,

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
        {/* MODAL HEADER */}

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
              {selectedDepartment?.id_pb}
            </Tag>

            <Title
              level={2}
              style={{
                margin: 0,

                color: "#fff",
              }}
            >
              {selectedDepartment?.ten_pb}
            </Title>

            <Text
              style={{
                color: "rgba(255,255,255,0.82)",
              }}
            >
              Tổng quan phòng ban doanh nghiệp
            </Text>
          </Space>
        </div>

        {/* MODAL BODY */}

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
                {/* MANAGER */}

                {TP ? (
                  <Card
                    style={{
                      borderRadius: 24,

                      background: isDark ? "#111827" : "#f8fafc",

                      border: `1px solid ${borderColor}`,
                    }}
                  >
                    <Space size={16}>
                      <Avatar
                        size={70}
                        style={{
                          background: "linear-gradient(135deg,#2563eb,#7c3aed)",

                          fontSize: 24,

                          fontWeight: 700,
                        }}
                      >
                        {DataTP ? DataTP.ho_ten?.charAt(0) : null}
                      </Avatar>

                      <Space direction="vertical" size={2}>
                        <Text
                          style={{
                            color: subText,
                          }}
                        >
                          Trưởng phòng
                        </Text>

                        <Title
                          level={4}
                          style={{
                            margin: 0,

                            color: textColor,
                          }}
                        >
                          {DataTP?.ho_ten}
                        </Title>

                        <Space>
                          <IdcardOutlined
                            style={{
                              color: "#2563eb",
                            }}
                          />

                          <Text
                            style={{
                              color: textColor,
                            }}
                          >
                            {DataTP?.cccd}
                          </Text>
                        </Space>

                        <Space>
                          <MailOutlined
                            style={{
                              color: "#2563eb",
                            }}
                          />

                          <Text
                            style={{
                              color: textColor,
                            }}
                          >
                            {DataTP?.email}
                          </Text>
                        </Space>
                        <Space>
                          <PhoneOutlined
                            style={{
                              color: "#2563eb",
                            }}
                          />

                          <Text
                            style={{
                              color: textColor,
                            }}
                          >
                            {DataTP?.sdt}
                          </Text>
                        </Space>
                      </Space>
                    </Space>
                  </Card>
                ) : (
                  <Card
                    style={{
                      borderRadius: 24,

                      background: isDark ? "#111827" : "#f8fafc",

                      border: `1px solid ${borderColor}`,
                    }}
                  >
                    <Space size={16}>
                      <Text
                        style={{
                          color: subText,
                        }}
                      >
                        Phòng ban chưa có trưởng phòng
                      </Text>
                    </Space>
                  </Card>
                )}

                {/* MEMBERS */}

                <Members
                  isDark={isDark}
                  borderColor={borderColor}
                  textColor={textColor}
                  subText={subText}
                  detailPB={safeDetailPB}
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
                        Hiệu suất KPI
                      </Title>

                      <Text
                        style={{
                          color: subText,
                        }}
                      >
                        Đánh giá hoạt động phòng ban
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
                        percent={selectedDepartment?.hieuSuat}
                        size={220}
                        strokeColor={{
                          "0%": "#60a5fa",

                          "100%": "#7c3aed",
                        }}
                      />
                    </div>

                    <Tag
                      color="green"
                      style={{
                        width: "100%",

                        textAlign: "center",

                        borderRadius: 16,

                        padding: "10px 14px",

                        fontWeight: 700,

                        fontSize: 14,
                      }}
                    >
                      KPI: {selectedDepartment?.kpi}
                    </Tag>
                  </Space>
                </Card>

                {/* AWARD */}

                <Card
                  style={{
                    borderRadius: 24,

                    background: "linear-gradient(135deg,#f59e0b,#f97316)",

                    border: "none",
                  }}
                >
                  <Space
                    direction="vertical"
                    size={14}
                    style={{
                      width: "100%",
                    }}
                  >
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
                      <TrophyOutlined />
                    </div>

                    <div>
                      <Text
                        style={{
                          color: "rgba(255,255,255,0.82)",
                        }}
                      >
                        Giải thưởng
                      </Text>

                      <Title
                        level={4}
                        style={{
                          margin: "6px 0 0",

                          color: "#fff",
                        }}
                      >
                        {selectedDepartment?.giaiThuong}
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

export default ModalChiTietPB;

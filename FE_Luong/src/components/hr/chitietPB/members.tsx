import {
  EyeOutlined,
  MailOutlined,
  PhoneOutlined,
  SearchOutlined,
  UserOutlined,
} from "@ant-design/icons";

import {
  Avatar,
  Button,
  Card,
  Col,
  Empty,
  Input,
  Pagination,
  Row,
  Space,
  Tag,
} from "antd";

import Text from "antd/es/typography/Text";
import Title from "antd/es/typography/Title";

import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

interface MembersProps {
  isDark: boolean;
  borderColor: string;
  textColor: string;
  subText: string;
  detailPB: any[];
}

const Members = (props: MembersProps) => {
  const { isDark, borderColor, textColor, subText, detailPB } = props;

  const navigate = useNavigate();

  // SEARCH
  const [timkiem, setSearch] = useState("");

  // PAGINATION
  const [currentPage, setCurrentPage] = useState(1);

  const pageSize = 4;

  // FILTER DATA
  const filteredMembers = useMemo(() => {
    return detailPB?.filter((item: any) =>
      item?.ho_ten?.toLowerCase()?.includes(timkiem.toLowerCase()),
    );
  }, [detailPB, timkiem]);

  // PAGINATION DATA
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;

    return filteredMembers?.slice(start, end);
  }, [filteredMembers, currentPage]);

  return (
    <Card
      style={{
        borderRadius: 28,
        background: isDark ? "#111827" : "#f8fafc",
        border: `1px solid ${borderColor}`,
        boxShadow: isDark
          ? "0 10px 30px rgba(0,0,0,0.25)"
          : "0 10px 30px rgba(15,23,42,0.06)",
      }}
      styles={{
        body: {
          padding: 24,
        },
      }}
    >
      <Space
        direction="vertical"
        size={24}
        style={{
          width: "100%",
        }}
      >
        {/* HEADER */}
        <Row justify="space-between" align="middle" gutter={[16, 16]}>
          <Col flex="auto">
            <Space direction="vertical" size={2}>
              <Title
                level={4}
                style={{
                  margin: 0,
                  color: textColor,
                }}
              >
                Danh sách nhân viên
              </Title>

              <Text
                style={{
                  color: subText,
                }}
              >
                Nhân sự thuộc phòng ban
              </Text>
            </Space>
          </Col>

          <Col>
            <Input
              prefix={<SearchOutlined />}
              placeholder="Tìm nhân viên..."
              value={timkiem}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: 260,
                height: 44,
                borderRadius: 14,
              }}
            />
          </Col>
        </Row>

        {/* LIST MEMBERS */}
        <Space
          direction="vertical"
          size={16}
          style={{
            width: "100%",
          }}
        >
          {paginatedData?.length > 0 ? (
            paginatedData?.map((member: any, index: number) => (
              <Card
                key={index}
                hoverable
                style={{
                  borderRadius: 22,
                  background: isDark ? "#0b1220" : "#ffffff",
                  border: `1px solid ${borderColor}`,
                  transition: "0.25s",
                }}
                styles={{
                  body: {
                    padding: 18,
                  },
                }}
              >
                <Row
                  justify="space-between"
                  align="middle"
                  gutter={[16, 16]}
                  wrap={false}
                >
                  {/* LEFT */}
                  <Col flex="auto">
                    <Space size={16} align="start">
                      <Avatar
                        size={58}
                        style={{
                          background: "linear-gradient(135deg,#2563eb,#7c3aed)",
                          fontSize: 20,
                          fontWeight: 700,
                        }}
                      >
                        {member?.ho_ten?.charAt(0)}
                      </Avatar>

                      <Space direction="vertical" size={4}>
                        {/* NAME */}
                        <Title
                          level={5}
                          style={{
                            margin: 0,
                            color: textColor,
                          }}
                        >
                          {member?.ho_ten}
                        </Title>


                        {/* PHONE */}
                        <Space size={8}>
                          <PhoneOutlined
                            style={{
                              color: "#16a34a",
                            }}
                          />

                          <Text
                            style={{
                              color: textColor,
                            }}
                          >
                            {member?.sdt}
                          </Text>
                        </Space>

                        {/* EMAIL */}
                        <Space size={8}>
                          <MailOutlined
                            style={{
                              color: "#dc2626",
                            }}
                          />

                          <Text
                            style={{
                              color: textColor,
                            }}
                          >
                            {member?.email}
                          </Text>
                        </Space>
                      </Space>
                    </Space>
                  </Col>

                  {/* RIGHT */}
                  <Col>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        flexWrap: "wrap",
                        justifyContent: "flex-end",
                      }}
                    >
                      <Tag
                        color={
                          member?.chuc_vu === "Trưởng phòng"
                            ? "gold"
                            : member?.chuc_vu === "Phó phòng"
                              ? "purple"
                              : "blue"
                        }
                        style={{
                          borderRadius: 999,
                          padding: "6px 14px",
                          fontWeight: 600,
                          margin: 0,
                        }}
                      >
                        {member?.chuc_vu}
                      </Tag>

                      <Button
                        type="primary"
                        icon={<EyeOutlined />}
                        style={{
                          borderRadius: 12,
                          height: 40,
                          fontWeight: 600,
                        }}
                        onClick={() => navigate(`/dashboard/hr/employees/${member?.cccd}`)}
                      >
                        Xem chi tiết
                      </Button>
                    </div>
                  </Col>
                </Row>
              </Card>
            ))
          ) : (
            <Empty description="Không tìm thấy nhân viên" />
          )}
        </Space>

        {/* PAGINATION */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            marginTop: 12,
          }}
        >
          <Pagination
            current={currentPage}
            pageSize={pageSize}
            total={filteredMembers?.length}
            onChange={(page) => setCurrentPage(page)}
            showSizeChanger={false}
          />
        </div>
      </Space>
    </Card>
  );
};

export default Members;

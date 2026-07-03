import {
  ArrowUpOutlined,
  BankOutlined,
  CrownOutlined,
  EyeOutlined,
  SafetyCertificateOutlined,
  SearchOutlined,
  TeamOutlined,
  UserOutlined,
} from "@ant-design/icons";

import {
  Avatar,
  Button,
  Card,
  Col,
  Empty,
  Input,
  Modal,
  Progress,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Typography,
} from "antd";

import { useEffect, useMemo, useState } from "react";

import { useTheme } from "../../context/giaodiencontext";
import { CloseOutlined } from "@mui/icons-material";
import { GetData } from "../../services/api.HR.CVu";
import TableCV from "../../components/hr/chucvuCapBac/tableCVu";
import ModalCVu from "../../components/hr/chucvuCapBac/modalCVu";

const { Title, Text } = Typography;

// const roleData = [
//   {
//     id: 1,

//     chucVu: "Frontend Developer",

//     capBac: "Senior",

//     phongBan: "CNTT",

//     nhanSu: 12,

//     luongTB: "28.000.000",

//     nangLuc: 92,

//     moTa:
//       "Phát triển giao diện hệ thống",

//     kyNang: [
//       "ReactJS",

//       "TypeScript",

//       "UI/UX",
//     ],
//   },

//   {
//     id: 2,

//     chucVu: "HR Executive",

//     capBac: "Middle",

//     phongBan: "Nhân sự",

//     nhanSu: 8,

//     luongTB: "18.000.000",

//     nangLuc: 84,

//     moTa:
//       "Quản lý hồ sơ và tuyển dụng",

//     kyNang: [
//       "Tuyển dụng",

//       "Excel",

//       "Giao tiếp",
//     ],
//   },

//   {
//     id: 3,

//     chucVu: "Kế toán tổng hợp",

//     capBac: "Junior",

//     phongBan: "Kế toán",

//     nhanSu: 6,

//     luongTB: "14.000.000",

//     nangLuc: 76,

//     moTa:
//       "Quản lý dữ liệu tài chính",

//     kyNang: [
//       "Excel",

//       "ERP",

//       "Báo cáo",
//     ],
//   },
// ];

const ChucVuCapBacHR = () => {
  const { isDark } = useTheme();
  const [ detailCVu,setDetailCVu] = useState<any>(null);

  const [timkiem, setSearch] = useState("");

  const [openModal, setOpenModal] = useState(false);

  const [selectedRole, setSelectedRole] = useState<any>(null);

  const bgColor = isDark ? "#020617" : "#f8fafc";

  const cardColor = isDark ? "#0f172a" : "#ffffff";

  const textColor = isDark ? "#f8fafc" : "#0f172a";

  const subText = isDark ? "#94a3b8" : "#64748b";

  const borderColor = isDark ? "rgba(148,163,184,0.12)" : "#e2e8f0";

  // GET DATA API
  const [roleData, setRoleData] = useState<any[]>([]);
  useEffect(() => {
    GetDataAPI();
  }, []);
  const GetDataAPI = async () => {
    try {
      const res = await GetData();
      setRoleData(res.data.data);
    } catch (error) {
      console.error("Error fetching role data:", error);
    }
  };

  const filteredData = useMemo(() => {
    return roleData.filter((item) =>
      item.ten_chuc_vu.toLowerCase().includes(timkiem.toLowerCase()),
    );
  }, [timkiem, roleData]);

  return (
    <div
      style={{
        minHeight: "100vh",

        background: bgColor,

        padding: 24,
      }}
    >
      {/* HEADER */}

      <Card
        style={{
          borderRadius: 32,

          overflow: "hidden",

          border: `1px solid ${borderColor}`,

          background: cardColor,

          position: "relative",

          marginBottom: 24,
        }}
        bodyStyle={{
          padding: 0,
        }}
      >
        <div
          style={{
            position: "absolute",

            inset: 0,

            background: isDark
              ? `
                radial-gradient(circle at top right, rgba(124,58,237,0.18), transparent 28%),
                radial-gradient(circle at bottom left, rgba(37,99,235,0.14), transparent 24%)
              `
              : `
                radial-gradient(circle at top right, rgba(124,58,237,0.10), transparent 28%),
                radial-gradient(circle at bottom left, rgba(37,99,235,0.08), transparent 24%)
              `,
          }}
        />

        <div
          style={{
            position: "relative",

            zIndex: 2,

            padding: 34,
          }}
        >
          <Row justify="space-between" align="middle" gutter={[24, 24]}>
            <Col flex="auto">
              <Space size={20} align="start">
                <div
                  style={{
                    width: 86,

                    height: 86,

                    borderRadius: 28,

                    background: "linear-gradient(135deg,#2563eb,#7c3aed)",

                    display: "flex",

                    alignItems: "center",

                    justifyContent: "center",

                    color: "#fff",

                    fontSize: 36,

                    boxShadow: "0 12px 30px rgba(37,99,235,0.25)",
                  }}
                >
                  <SafetyCertificateOutlined />
                </div>

                <Space direction="vertical" size={10}>
                  <div>
                    <Title
                      level={2}
                      style={{
                        margin: 0,

                        color: textColor,
                      }}
                    >
                      Chức vụ & Cấp bậc
                    </Title>

                    <Text
                      style={{
                        color: subText,

                        fontSize: 15,
                      }}
                    >
                      Quản lý vị trí, năng lực và cơ cấu cấp bậc nhân sự
                    </Text>
                  </div>

                  <Space wrap>
                    <Tag
                      color="blue"
                      style={{
                        borderRadius: 999,

                        padding: "6px 14px",

                        fontWeight: 600,
                      }}
                    >
                      18 chức vụ
                    </Tag>

                    <Tag
                      color="purple"
                      style={{
                        borderRadius: 999,

                        padding: "6px 14px",

                        fontWeight: 600,
                      }}
                    >
                      5 cấp bậc
                    </Tag>

                    <Tag
                      color="green"
                      style={{
                        borderRadius: 999,

                        padding: "6px 14px",

                        fontWeight: 600,
                      }}
                    >
                      146 nhân sự
                    </Tag>
                  </Space>
                </Space>
              </Space>
            </Col>

            <Col>
              <Row gutter={[16, 16]}>
                {[
                  {
                    title: "Chức vụ đang hoạt động",

                    value: "18",
                  },

                  {
                    title: "Cấp bậc cao nhất",

                    value: "Senior",
                  },

                  {
                    title: "Hiệu suất TB",

                    value: "84%",
                  },
                ].map((item, index) => (
                  <Col key={index}>
                    <div
                      style={{
                        minWidth: 170,

                        padding: "18px 20px",

                        borderRadius: 24,

                        background: isDark
                          ? "rgba(15,23,42,0.72)"
                          : "rgba(255,255,255,0.72)",

                        border: `1px solid ${borderColor}`,

                        backdropFilter: "blur(12px)",
                      }}
                    >
                      <Text
                        style={{
                          color: subText,

                          fontSize: 13,
                        }}
                      >
                        {item.title}
                      </Text>

                      <Title
                        level={3}
                        style={{
                          margin: "8px 0 0",

                          color: textColor,
                        }}
                      >
                        {item.value}
                      </Title>
                    </div>
                  </Col>
                ))}
              </Row>
            </Col>
          </Row>
        </div>
      </Card>

      {/* OVERVIEW */}

      <Row
        gutter={[16, 16]}
        style={{
          marginBottom: 24,
        }}
      >
        {[
          {
            title: "Chức vụ phổ biến",

            value: "Frontend Developer",

            color: "linear-gradient(135deg,#2563eb,#7c3aed)",
          },

          {
            title: "Cấp bậc cao nhất",

            value: "Senior Level",

            color: "linear-gradient(135deg,#10b981,#06b6d4)",
          },

          {
            title: "Nhóm năng lực mạnh",

            value: "Khối CNTT",

            color: "linear-gradient(135deg,#f59e0b,#f97316)",
          },
        ].map((item, index) => (
          <Col xs={24} md={8} key={index}>
            <div
              style={{
                padding: "18px 20px",

                borderRadius: 24,

                background: item.color,

                color: "#fff",
              }}
            >
              <Text
                style={{
                  color: "rgba(255,255,255,0.82)",

                  fontSize: 13,
                }}
              >
                {item.title}
              </Text>

              <Title
                level={4}
                style={{
                  margin: "8px 0 0",

                  color: "#fff",
                }}
              >
                {item.value}
              </Title>
            </div>
          </Col>
        ))}
      </Row>

      {/* TABLE */}

      <TableCV
        cardColor={cardColor}
        borderColor={borderColor}
        textColor={textColor}
        subText={subText}
        timkiem={timkiem}
        setSearch={setSearch}
        filteredData={filteredData}
        setSelectedRole={setSelectedRole}
        setOpenModal={setOpenModal}
        setDetailCV={setDetailCVu}
      />

      {/* MODAL */}

      <ModalCVu
        openModal={openModal}
        setOpenModal={setOpenModal}
        selectedRole={selectedRole}
        isDark={isDark}
        borderColor={borderColor}
        textColor={textColor}
        subText={subText}
        setDetailCV={setDetailCVu}
        DetailCV={detailCVu}
      />
    </div>
  );
};

export default ChucVuCapBacHR;

import {
  ApartmentOutlined
} from "@ant-design/icons";

import {
  Card,
  Col,
  Row,
  Space,
  Tag,
  Typography,
} from "antd";

import { useEffect, useMemo, useState } from "react";

import { useTheme } from "../../context/giaodiencontext";
import { GetData_PB } from "../../services/api.HR.PB";
import TableCT from "../../components/hr/chitietPB/tableCT";
import ModalChiTietPB from "../../components/hr/chitietPB/modalXemChiTiet";

const { Title, Text } = Typography;

const QuanLyPhongBanHR = () => {
  const { isDark } = useTheme();

  const [timkiem, setSearch] = useState("");

  const [managerSearch] = useState("");

  const [performanceFilter, setPerformanceFilter] = useState("");

  const [openModal, setOpenModal] = useState(false);

  const [selectedDepartment, setSelectedDepartment] = useState<any>(null);

  const [detailPB, setDetailPB] = useState<any[]>([]);

  const bgColor = isDark ? "#020617" : "#f8fafc";

  const cardColor = isDark ? "#0f172a" : "#ffffff";

  const textColor = isDark ? "#f8fafc" : "#0f172a";

  const subText = isDark ? "#94a3b8" : "#64748b";

  const borderColor = isDark ? "rgba(148,163,184,0.12)" : "#e2e8f0";

  // ================= DATA API =================
  const [departments, setDepartments] = useState<any[]>([]);
  useEffect(() => {
    GetAPIDept();
  }, []);
  const GetAPIDept = async () => {
    try {
      const res = await GetData_PB();
      setDepartments(res.data.data);
    } catch (error) {
      console.error("Error fetching department data:", error);
    }
  };

  const totalDepartments = departments.length;

  const totalEmployees = departments.reduce(
    (sum, item) => sum + item.so_luong_nhan_vien,
    0,
  );

  const filteredData = useMemo(() => {
    return departments.filter((item) => {
      const matchDepartment = item.ten_pb
        .toLowerCase()
        .includes(timkiem.toLowerCase());

      const matchManager = item.truong_phong
        .toLowerCase()
        .includes(managerSearch.toLowerCase());

      return matchDepartment && matchManager;
    });
  }, [departments, timkiem, managerSearch, performanceFilter]);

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

          marginBottom: 24,

          overflow: "hidden",

          border: `1px solid ${borderColor}`,

          background: cardColor,

          position: "relative",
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
          <Row gutter={[24, 24]} justify="space-between" align="middle">
            <Col flex="auto">
              <Space size={20} align="start">
                <div
                  style={{
                    width: 84,

                    height: 84,

                    borderRadius: 28,

                    background: "linear-gradient(135deg,#2563eb,#7c3aed)",

                    display: "flex",

                    alignItems: "center",

                    justifyContent: "center",

                    color: "#fff",

                    fontSize: 34,

                    boxShadow: "0 12px 30px rgba(37,99,235,0.28)",
                  }}
                >
                  <ApartmentOutlined />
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
                      Quản lý phòng ban
                    </Title>

                    <Text
                      style={{
                        color: subText,

                        fontSize: 15,
                      }}
                    >
                      Theo dõi cơ cấu tổ chức và hiệu suất phòng ban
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
                      {totalDepartments} phòng ban
                    </Tag>

                    <Tag
                      color="purple"
                      style={{
                        borderRadius: 999,

                        padding: "6px 14px",

                        fontWeight: 600,
                      }}
                    >
                      {totalEmployees} nhân sự
                    </Tag>

                    <Tag
                      color="green"
                      style={{
                        borderRadius: 999,

                        padding: "6px 14px",

                        fontWeight: 600,
                      }}
                    >
                      KPI ổn định
                    </Tag>
                  </Space>
                </Space>
              </Space>
            </Col>

            <Col>
              <Row gutter={[16, 16]}>
                {[
                  {
                    title: "Tổng phòng ban",

                    value: totalDepartments,
                  },

                  {
                    title: "Tổng nhân sự",

                    value: totalEmployees,
                  },

                  {
                    title: "Hiệu suất TB",

                    value: "84%",
                  },
                ].map((item, index) => (
                  <Col key={index}>
                    <div
                      style={{
                        minWidth: 150,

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

      {/* TABLE */}

      <TableCT
        cardColor={cardColor}
        borderColor={borderColor}
        textColor={textColor}
        subText={subText}
        timkiem={timkiem}
        setSearch={setSearch}
        performanceFilter={performanceFilter}
        setPerformanceFilter={setPerformanceFilter}
        filteredData={filteredData}
        setSelectedDepartment={setSelectedDepartment}
        setOpenModal={setOpenModal}
        setDetailPB={setDetailPB}
      />

      {/* MODAL */}

      <ModalChiTietPB
        isDark={isDark}
        openModal={openModal}
        setOpenModal={setOpenModal}
        selectedDepartment={selectedDepartment}
        borderColor={borderColor}
        textColor={textColor}
        subText={subText}
        detailPB={detailPB}
        setDetailPB={setDetailPB}
      />
    </div>
  );
};

export default QuanLyPhongBanHR;

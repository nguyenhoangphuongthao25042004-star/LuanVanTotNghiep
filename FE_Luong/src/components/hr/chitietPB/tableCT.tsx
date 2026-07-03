import { BankOutlined, EyeOutlined, SearchOutlined } from "@ant-design/icons";
import { Avatar, Button, Card, Col, Empty, Input, Progress, Row, Select, Space, Table, Tag } from "antd";
import Text from "antd/es/typography/Text";
import Title from "antd/es/typography/Title";
import { GetDetail_PB } from "../../../services/api.HR.PB";

interface TableCTProps {
  cardColor: string;
  borderColor: string;
  textColor: string;
  subText: string;
  timkiem: string;
  setSearch: (value: string) => void;
  performanceFilter: string;
  setPerformanceFilter: (value: string) => void;
  filteredData: any[];
  setSelectedDepartment: (department: any) => void;
  setOpenModal: (open: boolean) => void;
  setDetailPB: (data: any) => void;
}
const TableCT = (props: TableCTProps) => {
  const {
    cardColor,
    borderColor,
    textColor,
    subText,
    timkiem,
    setSearch,
    performanceFilter,
    setPerformanceFilter,
    filteredData,
    setSelectedDepartment,
    setOpenModal,
    setDetailPB
  } = props;
  // GET API CHI TIẾT
 const Detail_PB = async (id: string) => {
  try {
    const res = await GetDetail_PB(id);

    if (res.data.success) {
      setDetailPB(res.data.data);
    }
  } catch (error) {
    console.error("Error fetching department detail:", error);
  }
};


  const columns = [
      {
        title: "Phòng ban",
  
        dataIndex: "ten_pb",
  
        render: (
          value: string,
          record: any
        ) => (
          <Space size={14}>
            <div
              style={{
                width: 54,
  
                height: 54,
  
                borderRadius: 18,
  
                background:
                  "rgba(37,99,235,0.12)",
  
                display: "flex",
  
                alignItems: "center",
  
                justifyContent:
                  "center",
  
                color: "#2563eb",
  
                fontSize: 22,
              }}
            >
              <BankOutlined />
            </div>
  
            <Space
              direction="vertical"
              size={2}
            >
              <Text
                style={{
                  color:
                    textColor,
  
                  fontWeight: 700,
  
                  fontSize: 15,
                }}
              >
                {value}
              </Text>
  
              <Text
                style={{
                  color:
                    subText,
  
                  fontSize: 13,
                }}
              >
                {record.id_pb}
              </Text>
            </Space>
          </Space>
        ),
      },
  
      {
        title: "Trưởng phòng",
  
        dataIndex: "truong_phong",
  
        render: (
          value: string
        ) => (
          <Space size={12}>
            <Avatar
              style={{
                background:
                  "linear-gradient(135deg,#2563eb,#7c3aed)",
              }}
            >
              {value.charAt(0)}
            </Avatar>
  
            <Text
              style={{
                color:
                  textColor,
  
                fontWeight: 600,
              }}
            >
              {value}
            </Text>
          </Space>
        ),
      },
  
      {
        title: "Nhân sự",
  
        dataIndex: "so_luong_nhan_vien",
  
        render: (
          value: number
        ) => (
          <Tag
            color="blue"
            style={{
              borderRadius: 999,
  
              padding:
                "4px 14px",
  
              fontWeight: 600,
            }}
          >
            {value} nhân viên
          </Tag>
        ),
      },
  
    //   {
    //     title: "Hiệu suất",
  
    //     dataIndex: "hieuSuat",
  
    //     render: (
    //       value: number
    //     ) => (
    //       <div
    //         style={{
    //           width: 160,
    //         }}
    //       >
    //         <Progress
    //           percent={value}
    //           size="small"
    //           strokeColor={{
    //             "0%": "#60a5fa",
  
    //             "100%":
    //               "#7c3aed",
    //           }}
    //         />
    //       </div>
    //     ),
    //   },
  
    //   {
    //     title: "Đánh giá",
  
    //     dataIndex: "kpi",
  
    //     render: (
    //       value: string
    //     ) => (
    //       <Tag
    //         color={
    //           value ===
    //           "Xuất sắc"
    //             ? "green"
    //             : value ===
    //               "Tốt"
    //             ? "blue"
    //             : "orange"
    //         }
    //         style={{
    //           borderRadius: 999,
  
    //           padding:
    //             "4px 14px",
  
    //           fontWeight: 600,
    //         }}
    //       >
    //         {value}
    //       </Tag>
    //     ),
    //   },
  
      {
        title: "",
  
        render: (
          _: any,
          record: any
        ) => (
          <Button
            type="primary"
            icon={<EyeOutlined />}
            style={{
              height: 42,
  
              borderRadius: 14,
  
              fontWeight: 600,
            }}
            onClick={() => {
              setSelectedDepartment(
                record
              );
            Detail_PB(record.id_pb);
  
            setOpenModal(
                true
            );
            }}
          >
            Chi tiết
          </Button>
        ),
      },
    ];
  return (
    <Card
      style={{
        borderRadius: 32,

        background: cardColor,

        border: `1px solid ${borderColor}`,
      }}
      bodyStyle={{
        padding: 26,
      }}
    >
      <Space
        direction="vertical"
        size={24}
        style={{
          width: "100%",
        }}
      >
        <Row justify="space-between" align="middle" gutter={[16, 16]}>
          <Col flex="auto">
            <Space direction="vertical" size={0}>
              <Title
                level={4}
                style={{
                  margin: 0,

                  color: textColor,
                }}
              >
                Danh sách phòng ban
              </Title>

              <Text
                style={{
                  color: subText,
                }}
              >
                Theo dõi thông tin và hiệu suất phòng ban
              </Text>
            </Space>
          </Col>

          <Col>
            <Space wrap>
              <Input
                prefix={<SearchOutlined />}
                placeholder="Tìm phòng ban..."
                value={timkiem}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                  width: 240,

                  height: 46,

                  borderRadius: 16,
                }}
              />
              <Select
                placeholder="Hiệu suất"
                style={{
                  width: 180,

                  height: 46,
                }}
                onChange={(value) => setPerformanceFilter(value)}
                allowClear
                options={[
                  {
                    label: "Xuất sắc",

                    value: "Xuất sắc",
                  },

                  {
                    label: "Tốt",

                    value: "Tốt",
                  },

                  {
                    label: "Khá",

                    value: "Khá",
                  },
                ]}
              />
            </Space>
          </Col>
        </Row>

        <Table
          columns={columns}
          dataSource={filteredData}
          rowKey="id_pb"
          pagination={{
            pageSize: 5,
          }}
          locale={{
            emptyText: <Empty description="Không có dữ liệu phòng ban" />,
          }}
        />
      </Space>
    </Card>
  );
};

export default TableCT;

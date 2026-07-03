import {
  CrownOutlined,
  EyeOutlined,
  SearchOutlined,
} from "@ant-design/icons";

import {
  Button,
  Card,
  Col,
  Empty,
  Input,
  Row,
  Select,
  Space,
  Table,
  Tag,
} from "antd";
import Text from "antd/es/typography/Text";
import Title from "antd/es/typography/Title";
import { GetDetail } from "../../../services/api.HR.CVu";

interface TableCVProps {
  cardColor: string;
  borderColor: string;
  textColor: string;
  subText: string;
  timkiem: string;
  setSearch: (value: string) => void;
  filteredData: any[];
  setSelectedRole: (role: any) => void;
  setOpenModal: (open: boolean) => void;
  setDetailCV: (data: any) => void;
}

const TableCV = ({
  cardColor,
  borderColor,
  textColor,
  subText,
  timkiem,
  setSearch,
  filteredData,
  setSelectedRole,
  setOpenModal,
  setDetailCV
}: TableCVProps) => {

  // DATA API DETAIL CHỨC VỤ
  const HandleCVu = async (id: string) => {
    try {
      const res = await GetDetail(id);
  
      if (res.data.success) {
        setDetailCV(res.data.data);
      }
    } catch (error) {
      console.error("Error fetching department detail:", error);
    }
  };

   const columns = [
    {
      title: "Chức vụ",

      dataIndex: "ten_chuc_vu",

      render: (value: string, record: any) => (
        <Space size={14}>
          <div
            style={{
              width: 54,

              height: 54,

              borderRadius: 18,

              background: "linear-gradient(135deg,#2563eb,#7c3aed)",

              display: "flex",

              alignItems: "center",

              justifyContent: "center",

              color: "#fff",

              fontSize: 22,
            }}
          >
            <CrownOutlined />
          </div>

          <Space direction="vertical" size={2}>
            <Text
              style={{
                color: textColor,

                fontWeight: 700,

                fontSize: 15,
              }}
            >
              {value}
            </Text>

            <Text
              style={{
                color: subText,
              }}
            >
              {record.id_chuc_vu}
            </Text>
          </Space>
        </Space>
      ),
    },

    // {
    //   title: "Cấp bậc",

    //   dataIndex: "capBac",

    //   render: (value: string) => (
    //     <Tag
    //       color={
    //         value === "Senior"
    //           ? "purple"
    //           : value === "Middle"
    //             ? "blue"
    //             : "green"
    //       }
    //       style={{
    //         borderRadius: 999,

    //         padding: "4px 14px",

    //         fontWeight: 600,
    //       }}
    //     >
    //       {value}
    //     </Tag>
    //   ),
    // },

    // {
    //   title: "Phòng ban",

    //   dataIndex: "phongBan",

    //   render: (value: string) => (
    //     <Space>
    //       <BankOutlined
    //         style={{
    //           color: "#2563eb",
    //         }}
    //       />

    //       <Text
    //         style={{
    //           color: textColor,
    //         }}
    //       >
    //         {value}
    //       </Text>
    //     </Space>
    //   ),
    // },

    {
      title: "Nhân sự",

      dataIndex: "so_luong_nhan_vien",

      render: (value: number) => (
        <Tag
          color="blue"
          style={{
            borderRadius: 999,

            padding: "4px 14px",
          }}
        >
          {value} nhân sự
        </Tag>
      ),
    },

    // {
    //   title: "Năng lực",

    //   dataIndex: "nangLuc",

    //   render: (value: number) => (
    //     <div
    //       style={{
    //         width: 160,
    //       }}
    //     >
    //       <Progress
    //         percent={value}
    //         size="small"
    //         strokeColor={{
    //           "0%": "#60a5fa",

    //           "100%": "#7c3aed",
    //         }}
    //       />
    //     </div>
    //   ),
    // },

    {
      title: "",

      render: (_: any, record: any) => (
        <Button
          type="primary"
          icon={<EyeOutlined />}
          style={{
            height: 42,

            borderRadius: 14,

            fontWeight: 600,
          }}
          onClick={() => {
            setSelectedRole(record);
            HandleCVu(record.id_chuc_vu);
            setOpenModal(true);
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
                Danh sách chức vụ
              </Title>

              <Text
                style={{
                  color: subText,
                }}
              >
                Theo dõi vị trí và cấp bậc nhân sự
              </Text>
            </Space>
          </Col>

          <Col>
            <Space wrap>
              <Input
                prefix={<SearchOutlined />}
                placeholder="Tìm chức vụ..."
                value={timkiem}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                  width: 260,

                  height: 46,

                  borderRadius: 16,
                }}
              />

              <Select
                placeholder="Cấp bậc"
                style={{
                  width: 180,

                  height: 46,
                }}
                options={[
                  {
                    label: "Senior",

                    value: "Senior",
                  },

                  {
                    label: "Middle",

                    value: "Middle",
                  },

                  {
                    label: "Junior",

                    value: "Junior",
                  },
                ]}
              />
            </Space>
          </Col>
        </Row>

        <Table
          columns={columns}
          dataSource={filteredData}
          rowKey="id"
          pagination={{
            pageSize: 5,
          }}
          locale={{
            emptyText: <Empty description="Không có dữ liệu chức vụ" />,
          }}
        />
      </Space>
    </Card>
  );
};
export default TableCV;

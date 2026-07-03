import { DeleteOutlined, EditOutlined, GiftOutlined } from "@ant-design/icons";
import { Button, Space, Table, Tag } from "antd";
import Text from "antd/es/typography/Text";
import { DeleteLoaiPC } from "../../../services/api.LoaiPhuCap";
import { notification } from "antd";
interface TablePCProps {
  filteredLoaiPhuCap: any[];
  textColor: string;
  subText: string;
  setEditingLoai: (record: any) => void;
  setIdLoaiPC: (id: string) => void;
  setTenLoai: (ten: string) => void;
  GetAPI: () => void;
}
const TablePC = (props: TablePCProps) => {
  const {
    filteredLoaiPhuCap,
    textColor,
    subText,
    setEditingLoai,
    setIdLoaiPC,
    setTenLoai,
    GetAPI
  } = props;

  const HandleDelete = async (
  id: string
) => {
  try {
    await DeleteLoaiPC(id);

    notification.success({
      message: "SUCCESS",

      description:
        "Xóa loại phụ cấp thành công",

      placement: "topRight",
    });

    await GetAPI();
  } catch (error: any) {
    notification.error({
      message: "ERROR",

      description:
        error.response?.data?.message ||
        "Có lỗi xảy ra",

      placement: "topRight",
    });
  }
};

  return (
    <div className="loai-pc-table">
      <Table
        rowKey="id"
        dataSource={filteredLoaiPhuCap}
        pagination={{
          pageSize: 5,

          showSizeChanger: false,
        }}
        scroll={{
          x: 700,
        }}
        columns={[
          {
            title: "Loại phụ cấp",

            dataIndex: "ten_loai",

            render: (value: string, record: any) => (
              <Space size={14}>
                <div
                  style={{
                    width: 48,

                    height: 48,

                    borderRadius: 16,

                    background: "rgba(124,58,237,0.12)",

                    display: "flex",

                    alignItems: "center",

                    justifyContent: "center",

                    color: "#7c3aed",
                  }}
                >
                  <GiftOutlined />
                </div>

                <Space direction="vertical" size={0}>
                  <Text
                    strong
                    style={{
                      color: textColor,
                    }}
                  >
                    {value}
                  </Text>

                  <Text
                    style={{
                      color: subText,
                    }}
                  >
                    ID: {record.id_loai_pc}
                  </Text>

                  <Tag
                    color={record.so_luong_ap_dung > 0 ? "success" : "default"}
                    style={{
                      borderRadius: 999,

                      paddingInline: 12,
                    }}
                  >
                    {record.so_luong_ap_dung > 0
                      ? `Đang áp dụng cho ${record.so_luong_ap_dung} phụ cấp`
                      : "Chưa áp dụng"}
                  </Tag>
                </Space>
              </Space>
            ),
          },
          {
            title: "",

            width: 120,

            render: (_: any, record: any) => (
              <Space>
                <Button
                  type="text"
                  icon={<EditOutlined />}
                  onClick={() => {
                    setEditingLoai(record);

                    setIdLoaiPC(record.id_loai_pc);

                    setTenLoai(record.ten_loai);
                  }}
                />
                {record.so_luong_ap_dung === 0 ? (
                  <Button
                    danger
                    type="text"
                    icon={<DeleteOutlined />}
                    onClick={() => {HandleDelete(record.id_loai_pc)}}
                  />
                ) : null}
              </Space>
            ),
          },
        ]}
      />
    </div>
  );
};
export default TablePC;

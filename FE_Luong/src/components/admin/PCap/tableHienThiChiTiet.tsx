import {
  DeleteOutlined,
  EditOutlined,
  GiftOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import {
  Button,
  Card,
  Empty,
  Input,
  notification,
  Row,
  Space,
  Switch,
  Table,
  Tag,
  Tooltip,
} from "antd";
import Text from "antd/es/typography/Text";
import { Delete_PhuCap, GetDetail_PhuCap } from "../../../services/api.phucap";

interface TableHienThiChiTietProps {
  filteredData: any[];
  timkiem: string;
  setSearch: (value: string) => void;
  setOpenModal: (open: boolean) => void;
  setEditingData: (data: any) => void;
  form: any;
  scopeConfig: Record<
    string,
    { label: string; color: string; icon: React.ReactNode }
  >;
  formatCurrency: (value: number) => string;
  onStatusUpdated: (id: string, data: any) => void;
}

const TableHienThiChiTiet = ({
  filteredData,
  timkiem,
  setSearch,
  setOpenModal,
  setEditingData,
  form,
  formatCurrency,
  onStatusUpdated,
}: TableHienThiChiTietProps) => {
  const normalizeDetailToForm = (data: any) => {
    const phamVi =
      typeof data.pham_vi_ap_dung === "string"
        ? data.pham_vi_ap_dung
        : data.pham_vi_ap_dung?.loai ?? data.pham_vi;

    return {
      ten_pc: data.ten_pc,
      id_loai_pc: data.loai_phu_cap?.id_loai_pc ?? data.id_loai_pc,
      gia_tri: data.gia_tri,
      mo_ta: data.mo_ta,
      co_tinh_thue: Boolean(data.co_tinh_thue),
      co_tinh_bhxh: Boolean(data.co_tinh_bhxh),
      pham_vi: phamVi,
      id_pban: data.pham_vi_ap_dung?.id_pban ?? data.id_pban,
      id_chuc_vu: data.pham_vi_ap_dung?.id_chuc_vu ?? data.id_chuc_vu,
      id_doi_tuong: data.pham_vi_ap_dung?.id_doi_tuong ?? data.id_doi_tuong,
    };
  };

  const handleEdit = async (id: string) => {
    const req = await GetDetail_PhuCap(id);
    const detail = req.data.data;

    setEditingData(detail);
    form.setFieldsValue(normalizeDetailToForm(detail));
    setOpenModal(true);
  };

  const handleChangeStatus = async (record: any, checked: boolean) => {
    try {
      const response = await Delete_PhuCap(record.id_pc);
      const updatedData = response.data?.data;
      const nextStatus =
        updatedData?.trang_thai ?? (checked ? "AP_DUNG" : "TAM_KHOA");

      onStatusUpdated(record.id_pc, {
        ...record,
        ...updatedData,
        trang_thai: nextStatus,
      });

      notification.success({
        message: "SUCCESS",
        description: checked
          ? "Kich hoat phu cap thanh cong"
          : "Tam khoa phu cap thanh cong",
        placement: "topRight",
      });
    } catch (error: any) {
      notification.error({
        message: "ERROR",
        description:
          error.response?.data?.message ||
          "Co loi xay ra khi cap nhat trang thai phu cap",
        placement: "topRight",
      });
    }
  };

  const columns = [
    {
      title: "Phu cap",
      dataIndex: "ten_pc",
      width: 320,
      render: (value: string, record: any) => (
        <Space size={14}>
          <div
            style={{
              width: 58,
              height: 58,
              borderRadius: 18,
              background: "rgba(37,99,235,0.12)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#2563eb",
              fontSize: 24,
            }}
          >
            <GiftOutlined />
          </div>
          <Space direction="vertical" size={0}>
            <Text strong>{value}</Text>
            <Text type="secondary">{record.id_pc}</Text>
          </Space>
        </Space>
      ),
    },
    {
      title: "Pham vi",
      dataIndex: "pham_vi_ap_dung",
      width: 240,
      render: (value: any) => (
        <Space direction="vertical" size={0}>
          <Text strong>{value?.ten_hien_thi ?? value?.loai ?? value}</Text>
        </Space>
      ),
    },
    {
      title: "Gia tri",
      dataIndex: "gia_tri",
      width: 200,
      render: (value: number) => (
        <Text
          style={{
            color: "#10b981",
            fontWeight: 700,
          }}
        >
          {formatCurrency(value)}
        </Text>
      ),
    },
    {
      title: "Thuế TNCN",
      dataIndex: "co_tinh_thue",
      width: 120,
      align: "center" as const,
      render: (value: boolean) => <Tag color={value ? "orange" : "default"}>{value ? "Có" : "Không"}</Tag>,
    },
    {
      title: "BHXH",
      dataIndex: "co_tinh_bhxh",
      width: 110,
      align: "center" as const,
      render: (value: boolean) => <Tag color={value ? "blue" : "default"}>{value ? "Có" : "Không"}</Tag>,
    },
    {
      title: "Trang thai",
      dataIndex: "trang_thai",
      width: 140,
      render: (_value: string, record: any) => (
        <Tooltip
          title={record.trang_thai === "AP_DUNG" ? "Tam khoa" : "Kich hoat"}
        >
          <Switch
            checked={record.trang_thai === "AP_DUNG"}
            checkedChildren="ON"
            unCheckedChildren="OFF"
            onChange={(checked) => handleChangeStatus(record, checked)}
          />
        </Tooltip>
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
              handleEdit(record.id_pc);
            }}
          />
        </Space>
      ),
    },
  ];

  return (
    <Card
      style={{
        borderRadius: 28,
        border: "none",
      }}
    >
      <Row justify="space-between" align="middle" style={{ marginBottom: 22 }}>
        <Input
          prefix={<SearchOutlined />}
          placeholder="Tim kiem phu cap..."
          size="large"
          value={timkiem}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            width: 340,
            height: 48,
            borderRadius: 14,
          }}
        />
      </Row>
      {filteredData.length > 0 ? (
        <Table
          rowKey="id_pc"
          columns={columns}
          dataSource={filteredData}
          pagination={{ pageSize: 6 }}
        />
      ) : (
        <Empty />
      )}
    </Card>
  );
};

export default TableHienThiChiTiet;

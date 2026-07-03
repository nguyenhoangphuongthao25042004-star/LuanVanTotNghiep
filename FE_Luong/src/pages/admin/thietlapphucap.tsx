import {
  BankOutlined,
  CloseOutlined,
  DeleteOutlined,
  DollarOutlined,
  EditOutlined,
  GiftOutlined,
  GlobalOutlined,
  PlusOutlined,
  SearchOutlined,
  SettingOutlined,
  TeamOutlined,
  UserOutlined,
} from "@ant-design/icons";

import {
  Badge,
  Button,
  Card,
  Col,
  ConfigProvider,
  Empty,
  Form,
  Input,
  InputNumber,
  Modal,
  Radio,
  Row,
  Select,
  Space,
  Statistic,
  Switch,
  Table,
  Typography,
  message,
  Tag,
} from "antd";

import { useEffect, useMemo, useState } from "react";

import LoaiPCModal from "../../components/admin/PCap/modaleLoaiPC";

import { GetDataLoaiPC } from "../../services/api.LoaiPhuCap";
import TableHienThiChiTiet from "../../components/admin/PCap/tableHienThiChiTiet";
import { GetData_PhuCap } from "../../services/api.phucap";
import ModalThemSua from "../../components/admin/PCap/modalThemSua";
import { GetDataPBan } from "../../services/apiPBan.service";
import { GetData } from "../../services/api.HR.CVu";
import { GetDataDoiTuongPhuCap } from "../../services/api.doituongphucap";

const { Title, Text } = Typography;
const { TextArea } = Input;




const scopeConfig: any = {
  TOAN_CONG_TY: {
    label: "Toàn công ty",
    color: "blue",
    icon: <GlobalOutlined />,
  },

  PHONG_BAN: {
    label: "Phòng ban",
    color: "purple",
    icon: <BankOutlined />,
  },

  CHUC_VU: {
    label: "Chức vụ",
    color: "orange",
    icon: <TeamOutlined />,
  },

  DOI_TUONG: {
    label: "Đối tượng",
    color: "green",
    icon: <UserOutlined />,
  },
};

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value);
};

const getPhuCapOrderValue = (id?: string) => {
  const match = id?.match(/\d+/);
  return match ? Number(match[0]) : Number.MAX_SAFE_INTEGER;
};

const sortPhuCapData = (data: any[]) => {
  return [...data].sort((a, b) => {
    const numberDiff =
      getPhuCapOrderValue(a.id_pc) - getPhuCapOrderValue(b.id_pc);

    if (numberDiff !== 0) return numberDiff;

    return String(a.id_pc ?? "").localeCompare(String(b.id_pc ?? ""));
  });
};

export default function PhuCapPage() {
  const [form] = Form.useForm();

  const [timkiem, setSearch] = useState("");

  const [openModal, setOpenModal] = useState(false);

  const [editingData, setEditingData] = useState<any>(null);

  // const [dataSource, setDataSource] = useState(mockData);

  // ===== LOẠI PHỤ CẤP =====

  const [openLoaiModal, setOpenLoaiModal] = useState(false);

  const [timkiemLoai, setSearchLoai] = useState("");

  const [tenLoai, setTenLoai] = useState("");

  const [idLoaiPC, setIdLoaiPC] = useState("");

  const [editingLoai, setEditingLoai] = useState<any>(null);

  const [loaiPhuCap, setLoaiPhuCap] = useState<any[]>([]);

  useEffect(() => {
    GetAPI_LoaiPCap();
  }, []);

  const GetAPI_LoaiPCap = async () => {
    const response = await GetDataLoaiPC();

    setLoaiPhuCap(response.data.data);
  };

  const filteredLoaiPhuCap = loaiPhuCap.filter((item) =>
    item.ten_loai.toLowerCase().includes(timkiemLoai.toLowerCase()),
  );

  // ===== END LOẠI PHỤ CẤP =====

  const selectedScope = Form.useWatch("pham_vi", form);
  // API PHỤ CẤP
  const [dataPhuCap, setdataPhuCap] = useState<any[]>([]);
  const GetAPI_PhuCap = async () => {
    const response = await GetData_PhuCap();
    setdataPhuCap(sortPhuCapData(response.data.data));
  };
  useEffect(() => {
    GetAPI_PhuCap();
  }, []);

  const filteredData = useMemo(() => {
    return dataPhuCap.filter((item: any) =>
      item.ten_pc.toLowerCase().includes(timkiem.toLowerCase()),
    );
  }, [timkiem, dataPhuCap]);

  const handlePhuCapStatusUpdated = (id: string, data: any) => {
    setdataPhuCap((prev) =>
      sortPhuCapData(
        prev.map((item) => (item.id_pc === id ? { ...item, ...data } : item)),
      ),
    );
  };

  const [phongBanData, setPhongBanData] = useState<any[]>([]);
  // Lấy Phòng Ban
  const Data_PhongBan = async () => {
    const req = await GetDataPBan();
    setPhongBanData(req.data.data);
  }

  useEffect(() => {
    Data_PhongBan();
  }, []);

  // Lấy chức vụ 
  const [chucVuData, setChucVuData] = useState<any[]>([]);
    const getAPICVu = async () => {
    const res = await GetData();
    setChucVuData (res.data.data);
  };

  useEffect(() => {
    getAPICVu();
  }, []);

  // Lấy đối tượng
  const [doiTuongData, setDoiTuongData] = useState<any[]>([]);

  const getAPIDoiTuong = async () => {
    const res = await GetDataDoiTuongPhuCap();
    setDoiTuongData(res.data.data);
  };

  useEffect(() => {
    getAPIDoiTuong();
  }, []);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      if (values.pham_vi === "TOAN_CONG_TY") {
        values.id_pban = null;
        values.id_chuc_vu = null;
        values.id_doi_tuong = null;
      }

      if (values.pham_vi === "PHONG_BAN") {
        values.id_chuc_vu = null;
        values.id_doi_tuong = null;
      }

      if (values.pham_vi === "CHUC_VU") {
        values.id_pban = null;
        values.id_doi_tuong = null;
      }

      if (values.pham_vi === "DOI_TUONG") {
        values.id_pban = null;
        values.id_chuc_vu = null;
      }

      let tenHienThi = "";

      if (values.pham_vi === "PHONG_BAN") {
        tenHienThi =
          phongBanData.find((x) => x.id_pb === values.id_pban)?.ten_pb || "";
      }

      if (values.pham_vi === "CHUC_VU") {
        tenHienThi =
          chucVuData.find((x) => x.id_chuc_vu === values.id_chuc_vu)
            ?.ten_chuc_vu || "";
      }

      if (values.pham_vi === "DOI_TUONG") {
        tenHienThi =
          doiTuongData.find((x) => x.id_doi_tuong === values.id_doi_tuong)
            ?.ten_doi_tuong || "";
      }

      const newData = {
        id_pc: editingData?.id_pc || Date.now(),
        ...values,
        ten_hien_thi: tenHienThi,
        loai_phu_cap: loaiPhuCap.find((x) => x.id_loai_pc === values.id_loai_pc)
          ?.ten_loai,
        trang_thai: true,
      };
      void newData;

      if (editingData) {
        // setDataSource((prev: any) =>
        //   prev.map((item: any) => (item.id_pc === editingData.id_pc ? newData : item))
        // );
        message.success("Cập nhật phụ cấp thành công");
      } else {
        // setDataSource((prev: any) => [newData, ...prev]);
        message.success("Thêm phụ cấp thành công");
      }

      form.resetFields();
      setEditingData(null);
      setOpenModal(false);
    } catch {}
  };
  void handleSubmit;

  return (
    <ConfigProvider>
      <div
        style={{
          background: "#f1f5f9",
          minHeight: "100vh",
          padding: 24,
        }}
      >
        {/* FIX MODAL */}

        <style>{`
          .ant-modal-root {
            z-index: var(--app-overlay-z-index, 99900) !important;
          }

          .ant-modal-mask {
            z-index: calc(var(--app-overlay-z-index, 99900) - 1) !important;
            backdrop-filter: blur(12px);
            background: rgba(15,23,42,0.55) !important;
          }

          .ant-modal-wrap {
            z-index: var(--app-overlay-z-index, 99900) !important;
          }
        `}</style>

        {/* HEADER */}

        <Card
          style={{
            borderRadius: 28,
            marginBottom: 24,
            border: "none",
          }}
        >
          <Row justify="space-between" align="middle">
            <Col>
              <Space size={18}>
                <div
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: 22,
                    background: "linear-gradient(135deg,#2563eb,#4f46e5)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                    fontSize: 30,
                  }}
                >
                  <DollarOutlined />
                </div>
                <Space direction="vertical" size={0}>
                  <Title level={2} style={{ margin: 0 }}>
                    Thiết lập phụ cấp
                  </Title>
                  <Text type="secondary">
                    Quản lý phụ cấp và phạm vi áp dụng
                  </Text>
                </Space>
              </Space>
            </Col>
            <Col>
              <Space>
                <Button
                  size="large"
                  icon={<SettingOutlined />}
                  style={{
                    height: 50,
                    borderRadius: 16,
                    paddingInline: 22,
                    fontWeight: 600,
                  }}
                  onClick={() => setOpenLoaiModal(true)}
                >
                  Loại phụ cấp
                </Button>
                <Button
                  type="primary"
                  size="large"
                  icon={<PlusOutlined />}
                  style={{
                    height: 50,
                    borderRadius: 16,
                    paddingInline: 24,
                    fontWeight: 700,
                  }}
                  onClick={() => {
                    setEditingData(null);
                    form.resetFields();
                    setOpenModal(true);
                  }}
                >
                  Thêm phụ cấp
                </Button>
              </Space>
            </Col>
          </Row>
        </Card>

        {/* STATS */}

        <Row gutter={[20, 20]} style={{ marginBottom: 24 }}>
          <Col xs={24} md={8}>
            <Card style={{ borderRadius: 22 }}>
              <Statistic title="Tổng phụ cấp" value={dataPhuCap.length} />
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card style={{ borderRadius: 22 }}>
              <Statistic
                title="Đang hoạt động"
                value={dataPhuCap.filter((x: any) => x.trang_thai).length}
              />
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card style={{ borderRadius: 22 }}>
              <Statistic title="Loại phụ cấp" value={loaiPhuCap.length} />
            </Card>
          </Col>
        </Row>

        {/* TABLE */}
        <TableHienThiChiTiet
          filteredData={filteredData}
          timkiem={timkiem}
          setSearch={setSearch}
          setOpenModal={setOpenModal}
          setEditingData={setEditingData}
          form={form}
          scopeConfig={scopeConfig}
          formatCurrency={formatCurrency}
          onStatusUpdated={handlePhuCapStatusUpdated}
        />

        {/* MODAL THÊM/SỬA PHỤ CẤP */}

        <ModalThemSua
          isDark={false}
          openModal={openModal}
          setOpenModal={setOpenModal}
          editingData={editingData}
          form={form}
          loaiPhuCap={loaiPhuCap}
          phongBanData={phongBanData}
          chucVuData={chucVuData}
          doiTuongData={doiTuongData}
          selectedScope={selectedScope}
          GetAPI_PhuCap = {GetAPI_PhuCap}
        />

        {/* MODAL LOẠI PHỤ CẤP */}
        <LoaiPCModal
          openLoaiModal={openLoaiModal}
          setOpenLoaiModal={setOpenLoaiModal}
          timkiemLoai={timkiemLoai}
          setSearchLoai={setSearchLoai}
          tenLoai={tenLoai}
          setTenLoai={setTenLoai}
          idLoaiPC={idLoaiPC}
          setIdLoaiPC={setIdLoaiPC}
          filteredLoaiPhuCap={filteredLoaiPhuCap}
          editingLoai={editingLoai}
          setEditingLoai={setEditingLoai}
          setLoaiPhuCap={setLoaiPhuCap}
          isDark={false}
          message={message}
          form={form}
          GetAPI={GetAPI_LoaiPCap}
        />
      </div>
    </ConfigProvider>
  );
}

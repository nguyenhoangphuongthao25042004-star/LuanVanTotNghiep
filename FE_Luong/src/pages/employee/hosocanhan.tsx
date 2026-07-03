import {
  Avatar,
  Card,
  Col,
  Descriptions,
  Empty,
  Row,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  notification,
} from "antd";
import {
  BankOutlined,
  GiftOutlined,
  SafetyCertificateOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useEffect, useMemo, useState } from "react";
import { useTheme } from "../../context/giaodiencontext";
import { useAuth } from "../../context/xacthuccontext";
import { ThongTinCaNhan } from "../../services/api.service";

const { Title, Text } = Typography;

const asArray = (value: any) => (Array.isArray(value) ? value : []);

const formatMoney = (value?: number) =>
  new Intl.NumberFormat("vi-VN").format(Number(value || 0));

const formatDate = (value: any) => {
  if (!value) return "--";
  if (typeof value === "string" && value.includes("/")) return value;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString("vi-VN");
};

const text = (value: any) => {
  if (value === null || value === undefined || value === "") return "--";
  return value;
};

const normalizeGender = (value: any) => {
  if (value === null || value === undefined || value === "") return undefined;
  if (typeof value === "boolean") return value ? "Nam" : "Nữ";
  const normalized = String(value).trim().toLowerCase();
  if (["true", "1", "nam", "male"].includes(normalized)) return "Nam";
  if (["false", "0", "nu", "nữ", "female"].includes(normalized)) return "Nữ";
  return value;
};

const renderStatus = (value: any) => (
  <Tag color={value === "HIEU_LUC" || value === "AP_DUNG" || value === "ACTIVE" ? "green" : "blue"}>
    {text(value)}
  </Tag>
);

const normalizeResponse = (raw: any, user: any) => {
  const data = raw?.data?.data ?? raw?.data ?? raw ?? {};
  const source = data.ca_nhan || data.thong_tin_chung || data;
  const phongBan =
    typeof source.phong_ban === "string" ? { ten_pb: source.phong_ban } : source.phong_ban;
  const chucVu =
    typeof source.chuc_vu === "string" ? { ten_chuc_vu: source.chuc_vu } : source.chuc_vu;

  return {
    ...data,
    ca_nhan: {
      ...source,
      cccd: source.cccd || user?.cccd,
      ho_ten: source.ho_ten || source.ten_nhan_vien || user?.ten_tai_khoan,
      gioi_tinh: normalizeGender(source.gioi_tinh),
      role: source.role || user?.role,
      phong_ban: phongBan || null,
      chuc_vu: chucVu || null,
      luong_p1: source.luong_p1 || source.luong_hien_tai || 0,
    },
    phu_cap: asArray(data.phu_cap || data.phu_cap_duoc_huong),
    than_nhan: asArray(data.than_nhan || source.than_nhan),
    truong_phong: asArray(data.truong_phong),
    tai_khoan_ngan_hang: asArray(data.tai_khoan_ngan_hang),
    lich_su_nhan_su: asArray(data.lich_su_nhan_su),
    lich_su_luong: asArray(data.lich_su_luong),
    thuong: asArray(data.thuong || data.lich_su_thuong),
    phat: asArray(data.phat || data.lich_su_phat),
    doi_tuong_dac_biet: asArray(data.doi_tuong_dac_biet),
    lich_su_nghi_phep: asArray(data.lich_su_nghi_phep),
    lich_su_thue_tncn: asArray(data.lich_su_thue_tncn),
    lich_su_bao_hiem: asArray(data.lich_su_bao_hiem),
    lich_su_khau_tru_khac: asArray(data.lich_su_khau_tru_khac),
    han_muc_nghi_phep: asArray(data.han_muc_nghi_phep),
    tong_ket_thuong_phat: data.tong_ket_thuong_phat || {
      tong_tien_thuong: 0,
      tong_tien_phat: 0,
    },
  };
};

export default function EmployeeProfilePage() {
  const { isDark } = useTheme();
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [notificationApi, contextHolder] = notification.useNotification();

  const colors = {
    page: isDark ? "#0f172a" : "#f5f7fb",
    card: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e5e7eb",
    text: isDark ? "#f8fafc" : "#0f172a",
    sub: isDark ? "#94a3b8" : "#64748b",
  };

  const loadProfile = async () => {
    setLoading(true);
    try {
      const response = await ThongTinCaNhan();
      setProfile(normalizeResponse(response, user));
    } catch (error: any) {
      setProfile(normalizeResponse({}, user));
      notificationApi.error({
        message: "Không tải được thông tin cá nhân",
        description: error.response?.data?.message || error.response?.data?.error,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadProfile();
  }, [user?.cccd]);

  const personal = profile?.ca_nhan || {};
  const netRewardPenalty = useMemo(
    () =>
      Number(profile?.tong_ket_thuong_phat?.tong_tien_thuong || 0) -
      Number(profile?.tong_ket_thuong_phat?.tong_tien_phat || 0),
    [profile],
  );

  const cardStyle = { borderRadius: 20, border: `1px solid ${colors.border}`, background: colors.card };

  return (
    <div style={{ minHeight: "100vh", background: colors.page, padding: 24 }}>
      {contextHolder}
      <Space direction="vertical" size={18} style={{ width: "100%" }}>
        <Card loading={loading} style={cardStyle}>
          <Row gutter={[18, 18]} align="middle">
            <Col>
              <Avatar size={72} icon={<UserOutlined />} style={{ background: "#2563eb" }}>
                {personal.ho_ten?.charAt(0)}
              </Avatar>
            </Col>
            <Col flex="auto">
              <Title level={3} style={{ margin: 0, color: colors.text }}>
                {personal.ho_ten || "Thông tin cá nhân"}
              </Title>
              <Text style={{ color: colors.sub }}>
                {personal.chuc_vu?.ten_chuc_vu || "Chưa có chức vụ"} ·{" "}
                {personal.phong_ban?.ten_pb || "Chưa có phòng ban"}
              </Text>
            </Col>
            <Col>
              <Tag color={personal.trang_thai ? "green" : "blue"}>
                {personal.trang_thai || "Đang làm việc"}
              </Tag>
            </Col>
          </Row>
        </Card>

        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}>
            <Card style={cardStyle}>
              <Statistic title="Lương P1 hiện tại" value={formatMoney(personal.luong_p1)} suffix="VND" prefix={<BankOutlined />} />
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card style={cardStyle}>
              <Statistic title="Phụ cấp đang hưởng" value={profile?.phu_cap?.length || 0} prefix={<GiftOutlined />} />
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card style={cardStyle}>
              <Statistic title="Thưởng - phạt ròng" value={formatMoney(netRewardPenalty)} suffix="VND" prefix={<SafetyCertificateOutlined />} />
            </Card>
          </Col>
        </Row>

        <Card title="Thông tin công việc" style={cardStyle}>
          <Descriptions bordered column={{ xs: 1, md: 2 }} size="small">
            <Descriptions.Item label="CCCD">{text(personal.cccd)}</Descriptions.Item>
            <Descriptions.Item label="Vai trò">{text(personal.role)}</Descriptions.Item>
            <Descriptions.Item label="Phòng ban">{text(personal.phong_ban?.ten_pb)}</Descriptions.Item>
            <Descriptions.Item label="Chức vụ">{text(personal.chuc_vu?.ten_chuc_vu)}</Descriptions.Item>
            <Descriptions.Item label="Ngày vào làm">{formatDate(personal.ngay_vao_lam)}</Descriptions.Item>
            <Descriptions.Item label="Trạng thái">{text(personal.trang_thai)}</Descriptions.Item>
            <Descriptions.Item label="Chuyên ngành">{text(personal.chuyen_nganh)}</Descriptions.Item>
            <Descriptions.Item label="Số BHYT">{text(personal.so_bhyt)}</Descriptions.Item>
            <Descriptions.Item label="Loại công việc">{text(personal.loai_cong_viec)}</Descriptions.Item>
            <Descriptions.Item label="Số năm BHXH">{text(personal.so_nam_bhxh)}</Descriptions.Item>
            <Descriptions.Item label="Khuyết tật">
              <Tag color={personal.khuyet_tat ? "orange" : "default"}>
                {personal.khuyet_tat ? "Có" : "Không"}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Ngày nghỉ việc">{formatDate(personal.ngay_nghi_viec)}</Descriptions.Item>
          </Descriptions>
        </Card>

        <Card title="Thông tin cá nhân và liên hệ" style={cardStyle}>
          <Descriptions bordered column={{ xs: 1, md: 2 }} size="small">
            <Descriptions.Item label="Giới tính">{text(personal.gioi_tinh)}</Descriptions.Item>
            <Descriptions.Item label="Ngày sinh">{formatDate(personal.ngay_sinh)}</Descriptions.Item>
            <Descriptions.Item label="Dân tộc">{text(personal.dan_toc)}</Descriptions.Item>
            <Descriptions.Item label="Email">{text(personal.email)}</Descriptions.Item>
            <Descriptions.Item label="Số điện thoại">{text(personal.sdt)}</Descriptions.Item>
            <Descriptions.Item label="Địa chỉ">{text(personal.dia_chi || personal.dia_chi_thuong_tru)}</Descriptions.Item>
          </Descriptions>
        </Card>

        <Row gutter={[16, 16]}>
          <Col xs={24} lg={12}>
            <Card title="Phụ cấp" style={cardStyle}>
              <Table
                rowKey={(record: any) => record.id_pc || record.ten_pc}
                size="small"
                pagination={false}
                dataSource={profile?.phu_cap || []}
                locale={{ emptyText: <Empty description="Chưa có phụ cấp" /> }}
                columns={[
                  { title: "Tên phụ cấp", dataIndex: "ten_pc" },
                  { title: "Loại", dataIndex: "loai_phu_cap" },
                  { title: "Kiểu tính", dataIndex: "kieu_tinh" },
                  { title: "Giá trị", dataIndex: "gia_tri", render: (value) => formatMoney(value) },
                ]}
              />
            </Card>
          </Col>
          <Col xs={24} lg={12}>
            <Card title="Trưởng phòng" style={cardStyle}>
              <Table
                rowKey={(record: any) => record.cccd || record.ho_ten}
                size="small"
                pagination={false}
                dataSource={profile?.truong_phong || []}
                locale={{ emptyText: <Empty description="Chưa có dữ liệu trưởng phòng" /> }}
                columns={[
                  { title: "Họ tên", dataIndex: "ho_ten" },
                  { title: "Email", dataIndex: "email" },
                  { title: "SĐT", dataIndex: "sdt" },
                ]}
              />
            </Card>
          </Col>
        </Row>

        <Card title="Tài khoản ngân hàng" style={cardStyle}>
          <Table
            rowKey={(record: any) => record.stk || record.ten_ngan_hang}
            size="small"
            dataSource={profile?.tai_khoan_ngan_hang || []}
            locale={{ emptyText: <Empty description="Chưa có tài khoản ngân hàng" /> }}
            scroll={{ x: 760 }}
            columns={[
              { title: "Số tài khoản", dataIndex: "stk", fixed: "left", width: 160 },
              { title: "Ngân hàng", dataIndex: "ten_ngan_hang", width: 200 },
              { title: "Chi nhánh", dataIndex: "ten_chi_nhanh", width: 180 },
              { title: "Ngày mở thẻ", dataIndex: "ngay_mo_the", width: 140, render: formatDate },
              { title: "Trạng thái", dataIndex: "trang_thai", width: 130, render: renderStatus },
            ]}
          />
        </Card>

        <Card title="Thân nhân" style={cardStyle}>
          <Table
            rowKey={(record: any) => record.ma_dinh_danh || record.cccd || record.ho_ten}
            size="small"
            dataSource={profile?.than_nhan || []}
            locale={{ emptyText: <Empty description="Chưa có thông tin thân nhân" /> }}
            scroll={{ x: 760 }}
            columns={[
              { title: "Họ tên", dataIndex: "ho_ten", fixed: "left", width: 190 },
              { title: "Quan hệ", dataIndex: "quan_he", width: 130 },
              { title: "Ngày sinh", dataIndex: "ngay_sinh", width: 130, render: formatDate },
              { title: "Mã định danh", dataIndex: "ma_dinh_danh", width: 150 },
              { title: "Phụ thuộc", dataIndex: "la_nguoi_phu_thuoc", width: 120, render: (value) => <Tag color={value ? "green" : "default"}>{value ? "Có" : "Không"}</Tag> },
              { title: "Ghi chú", dataIndex: "ghi_chu", ellipsis: true },
            ]}
          />
        </Card>

        <Card title="Lịch sử nhân sự" style={cardStyle}>
          <Table
            rowKey={(record: any) => record.so_quyet_dinh || `${record.ngay_hieu_luc}-${record.vi_tri_moi}`}
            size="small"
            dataSource={profile?.lich_su_nhan_su || []}
            locale={{ emptyText: <Empty description="Chưa có lịch sử nhân sự" /> }}
            scroll={{ x: 1050 }}
            columns={[
              { title: "Số quyết định", dataIndex: "so_quyet_dinh", fixed: "left", width: 170 },
              { title: "Loại quyết định", dataIndex: "loai_quyet_dinh", width: 180 },
              { title: "Phòng ban", dataIndex: "phong_ban_moi", width: 170 },
              { title: "Chức vụ", dataIndex: "vi_tri_moi", width: 170 },
              { title: "Hiệu lực", dataIndex: "ngay_hieu_luc", width: 130, render: formatDate },
              { title: "Hết hạn", dataIndex: "ngay_het_han", width: 130, render: formatDate },
              { title: "Trạng thái", dataIndex: "trang_thai", width: 130, render: renderStatus },
              { title: "Người ký", dataIndex: "nguoi_ky", width: 160 },
            ]}
          />
        </Card>

        <Card title="Lịch sử lương" style={cardStyle}>
          <Table
            rowKey={(record: any) => record.so_quyet_dinh || `${record.ngay_ap_dung}-${record.id_bang_luong_cv}`}
            size="small"
            dataSource={profile?.lich_su_luong || []}
            locale={{ emptyText: <Empty description="Chưa có lịch sử lương" /> }}
            scroll={{ x: 980 }}
            columns={[
              { title: "Số quyết định", dataIndex: "so_quyet_dinh", fixed: "left", width: 170 },
              { title: "Loại quyết định", dataIndex: "loai_quyet_dinh", width: 180 },
              { title: "Chức vụ", dataIndex: "ten_chuc_vu", width: 170 },
              { title: "Bậc", dataIndex: "bac", width: 90 },
              { title: "Tỷ lệ", dataIndex: "ty_le", width: 90 },
              { title: "Lương P1", dataIndex: "luong_p1", width: 150, render: (value) => formatMoney(value) },
              { title: "Áp dụng", dataIndex: "ngay_ap_dung", width: 130, render: formatDate },
              { title: "Hết hạn", dataIndex: "ngay_het_han", width: 130, render: formatDate },
            ]}
          />
        </Card>

        <Row gutter={[16, 16]}>
          <Col xs={24} lg={12}>
            <Card title="Thưởng" style={cardStyle}>
              <Table
                rowKey={(record: any) => record.id_qd_tp || record.so_quyet_dinh || record.ten_muc}
                size="small"
                dataSource={profile?.thuong || []}
                locale={{ emptyText: <Empty description="Chưa có quyết định thưởng" /> }}
                scroll={{ x: 760 }}
                columns={[
                  { title: "Tên mức", dataIndex: "ten_muc", fixed: "left", width: 180 },
                  { title: "Loại", dataIndex: "loai_thuong_phat", width: 150 },
                  { title: "Hình thức", dataIndex: "hinh_thuc_ap_dung", width: 130 },
                  { title: "Giá trị", dataIndex: "gia_tri_ap_dung", width: 140, render: (value) => formatMoney(value) },
                  { title: "Hiệu lực", dataIndex: "ngay_hieu_luc", width: 130, render: formatDate },
                  { title: "Trạng thái", dataIndex: "trang_thai", width: 130, render: renderStatus },
                ]}
              />
            </Card>
          </Col>
          <Col xs={24} lg={12}>
            <Card title="Phạt" style={cardStyle}>
              <Table
                rowKey={(record: any) => record.id_qd_tp || record.so_quyet_dinh || record.ten_muc}
                size="small"
                dataSource={profile?.phat || []}
                locale={{ emptyText: <Empty description="Chưa có quyết định phạt" /> }}
                scroll={{ x: 760 }}
                columns={[
                  { title: "Tên mức", dataIndex: "ten_muc", fixed: "left", width: 180 },
                  { title: "Loại", dataIndex: "loai_thuong_phat", width: 150 },
                  { title: "Hình thức", dataIndex: "hinh_thuc_ap_dung", width: 130 },
                  { title: "Giá trị", dataIndex: "gia_tri_ap_dung", width: 140, render: (value) => formatMoney(value) },
                  { title: "Hiệu lực", dataIndex: "ngay_hieu_luc", width: 130, render: formatDate },
                  { title: "Trạng thái", dataIndex: "trang_thai", width: 130, render: renderStatus },
                ]}
              />
            </Card>
          </Col>
        </Row>

        <Card title="Chế độ đặc biệt" style={cardStyle}>
          <Table
            rowKey={(record: any) => record.id_nv_doi_tuong || record.ma_doi_tuong}
            size="small"
            dataSource={profile?.doi_tuong_dac_biet || []}
            locale={{ emptyText: <Empty description="Chưa có chế độ đặc biệt" /> }}
            scroll={{ x: 860 }}
            columns={[
              { title: "Mã đối tượng", dataIndex: "ma_doi_tuong", fixed: "left", width: 150 },
              { title: "Tên đối tượng", dataIndex: "ten_doi_tuong", width: 220 },
              { title: "Ngày bắt đầu", dataIndex: "ngay_bat_dau", width: 140, render: formatDate },
              { title: "Ngày kết thúc", dataIndex: "ngay_ket_thuc", width: 140, render: formatDate },
              { title: "Trạng thái", dataIndex: "trang_thai", width: 130, render: renderStatus },
              { title: "Ghi chú", dataIndex: "ghi_chu", ellipsis: true },
            ]}
          />
        </Card>

        <Card title="Lịch sử nghỉ phép" style={cardStyle}>
          <Table
            rowKey={(record: any) => record.id_don_nghi || `${record.tu_ngay}-${record.loai_nghi_phep}`}
            size="small"
            dataSource={profile?.lich_su_nghi_phep || []}
            locale={{ emptyText: <Empty description="Chưa có lịch sử nghỉ phép" /> }}
            scroll={{ x: 1050 }}
            columns={[
              { title: "Loại nghỉ", dataIndex: "loai_nghi_phep", fixed: "left", width: 170 },
              { title: "Từ ngày", dataIndex: "tu_ngay", width: 130, render: formatDate },
              { title: "Đến ngày", dataIndex: "den_ngay", width: 130, render: formatDate },
              { title: "Ngày yêu cầu", dataIndex: "so_ngay_yeu_cau", width: 130 },
              { title: "Ngày duyệt", dataIndex: "so_ngay_duyet", width: 120, render: (value) => value ?? "--" },
              { title: "Trạng thái", dataIndex: "trang_thai", width: 130, render: renderStatus },
              { title: "Lý do", dataIndex: "ly_do", ellipsis: true },
            ]}
          />
        </Card>

        <Card title="Hạn mức nghỉ phép" style={cardStyle}>
          <Table
            rowKey={(record: any) => record.id_han_muc || `${record.nam}-${record.loai_nghi_phep}`}
            size="small"
            dataSource={profile?.han_muc_nghi_phep || []}
            locale={{ emptyText: <Empty description="Chưa có hạn mức nghỉ phép" /> }}
            scroll={{ x: 820 }}
            columns={[
              { title: "Năm", dataIndex: "nam", fixed: "left", width: 100 },
              { title: "Loại nghỉ", dataIndex: "loai_nghi_phep", width: 220 },
              { title: "Được nghỉ", dataIndex: "so_ngay_duoc_nghi", width: 130 },
              { title: "Đã nghỉ", dataIndex: "so_ngay_da_nghi", width: 120 },
              { title: "Còn lại", dataIndex: "so_ngay_con_lai", width: 120 },
              { title: "Ghi chú", dataIndex: "ghi_chu", ellipsis: true },
            ]}
          />
        </Card>

        <Card title="Lịch sử thuế TNCN" style={cardStyle}>
          <Table
            rowKey={(record: any) => record.id_lich_su_thue || `${record.thang}-${record.nam}`}
            size="small"
            dataSource={profile?.lich_su_thue_tncn || []}
            locale={{ emptyText: <Empty description="Chưa có lịch sử thuế TNCN" /> }}
            scroll={{ x: 1120 }}
            columns={[
              { title: "Kỳ", fixed: "left", width: 110, render: (_: any, record: any) => `${record.thang}/${record.nam}` },
              { title: "Tổng thu nhập", dataIndex: "tong_thu_nhap", width: 150, render: (value) => formatMoney(value) },
              { title: "Thu nhập chịu thuế", dataIndex: "thu_nhap_chiu_thue", width: 170, render: (value) => formatMoney(value) },
              { title: "Tổng giảm trừ", dataIndex: "tong_giam_tru", width: 150, render: (value) => formatMoney(value) },
              { title: "Thu nhập tính thuế", dataIndex: "thu_nhap_tinh_thue", width: 170, render: (value) => formatMoney(value) },
              { title: "Thuế phải nộp", dataIndex: "so_thue_phai_nop", width: 150, render: (value) => formatMoney(value) },
              { title: "Giảm trừ bản thân", dataIndex: "giam_tru_ban_than", width: 170, render: (value) => formatMoney(value) },
              { title: "Giảm trừ phụ thuộc", dataIndex: "giam_tru_nguoi_phu_thuoc", width: 180, render: (value) => formatMoney(value) },
            ]}
          />
        </Card>

        <Row gutter={[16, 16]}>
          <Col xs={24} lg={12}>
            <Card title="Lịch sử bảo hiểm" style={cardStyle}>
              <Table
                rowKey={(record: any) => record.id_lich_su_bh || `${record.thang}-${record.nam}-${record.ten_bao_hiem}`}
                size="small"
                dataSource={profile?.lich_su_bao_hiem || []}
                locale={{ emptyText: <Empty description="Chưa có lịch sử bảo hiểm" /> }}
                scroll={{ x: 720 }}
                columns={[
                  { title: "Kỳ", fixed: "left", width: 100, render: (_: any, record: any) => `${record.thang}/${record.nam}` },
                  { title: "Bảo hiểm", dataIndex: "ten_bao_hiem", width: 190 },
                  { title: "NLĐ đóng", dataIndex: "so_tien_nld", width: 140, render: (value) => formatMoney(value) },
                  { title: "Công ty đóng", dataIndex: "so_tien_cong_ty", width: 150, render: (value) => formatMoney(value) },
                ]}
              />
            </Card>
          </Col>
          <Col xs={24} lg={12}>
            <Card title="Lịch sử khấu trừ khác" style={cardStyle}>
              <Table
                rowKey={(record: any) => record.id_lich_su_khau_tru || `${record.thang}-${record.nam}-${record.ten_khau_tru}`}
                size="small"
                dataSource={profile?.lich_su_khau_tru_khac || []}
                locale={{ emptyText: <Empty description="Chưa có lịch sử khấu trừ" /> }}
                scroll={{ x: 720 }}
                columns={[
                  { title: "Kỳ", fixed: "left", width: 100, render: (_: any, record: any) => `${record.thang}/${record.nam}` },
                  { title: "Khoản khấu trừ", dataIndex: "ten_khau_tru", width: 190 },
                  { title: "Số tiền", dataIndex: "so_tien_ap_dung", width: 140, render: (value) => formatMoney(value) },
                  { title: "Ghi chú", dataIndex: "ghi_chu", ellipsis: true },
                ]}
              />
            </Card>
          </Col>
        </Row>
      </Space>
    </div>
  );
}

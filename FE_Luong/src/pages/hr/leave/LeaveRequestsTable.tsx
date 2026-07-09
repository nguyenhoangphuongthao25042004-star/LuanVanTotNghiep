import { useEffect, useMemo, useState } from "react";
import { CSVLink } from "react-csv";
import {
  Button,
  Col,
  Descriptions,
  Drawer,
  Input,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import { DownloadOutlined, EyeOutlined, ReloadOutlined } from "@ant-design/icons";
import { LeaveAPI } from "../../../services/api.nghiphep";
import { getLeaveErrorMessage } from "../../../utils/leaveErrorMap";
import { LeaveStatusBadge } from "../../../components/leave/statusMaps";
import EmptyState from "../../../components/common/EmptyState";

const { Text } = Typography;
const formatDate = (value?: string) => {
  if (!value) return "--";
  if (String(value).includes("/")) return value;
  return new Date(value).toLocaleDateString("vi-VN");
};

const ALL_STATUS_OPTIONS = [
  { value: "", label: "Tất cả trạng thái" },
  { value: "CHO_DUYET", label: "Chờ trưởng phòng duyệt" },
  { value: "CHO_HR_DUYET", label: "Chờ HR duyệt" },
  { value: "DA_DUYET", label: "Đã duyệt" },
  { value: "TU_CHOI", label: "Từ chối" },
  { value: "HUY", label: "Đã hủy" },
];

interface Props {
  mode: "active" | "history";
}

// Phase 7: HR chỉ theo dõi — không còn hành động duyệt/từ chối ở đây (đơn được
// nhân viên tạo và trưởng phòng/HR-với-vai-trò-duyệt xử lý ở trang Duyệt nghỉ
// phép riêng). Bảng này chỉ xem danh sách + chi tiết.
export default function LeaveRequestsTable({ mode }: Props) {
  const [messageApi, contextHolder] = message.useMessage();
  const [requests, setRequests] = useState<any[]>([]);
  const [leaveTypes, setLeaveTypes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [keyword, setKeyword] = useState("");
  const [selected, setSelected] = useState<any>(null);
  const [drawerLoading, setDrawerLoading] = useState(false);

  const historyStatuses = ["DA_DUYET", "TU_CHOI", "HUY"];

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = {
        ...(statusFilter ? { trang_thai: statusFilter as any } : {}),
        ...(typeFilter ? { id_loai_nghi: typeFilter } : {}),
      };
      const [requestRes, typeRes] = await Promise.all([
        LeaveAPI.listManageLeaveRequests(params),
        LeaveAPI.listLeaveTypes(),
      ]);
      setRequests(requestRes.data?.data || []);
      setLeaveTypes(typeRes.data?.data || []);
    } catch (error) {
      messageApi.error(getLeaveErrorMessage(error, "Không tải được danh sách đơn nghỉ phép"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, typeFilter]);

  const baseRows = useMemo(() => {
    if (mode === "history") {
      return requests.filter((item) => historyStatuses.includes(item.trang_thai));
    }
    return requests;
  }, [requests, mode]);

  const filteredRequests = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return baseRows;
    return baseRows.filter((item) =>
      [
        item.id_don_nghi,
        item.nhan_vien?.ho_ten,
        item.nhan_vien?.cccd,
        item.loai_nghi_phep?.ten_loai,
        item.loai_nghi_phep?.ma_loai,
        item.doi_tuong_nghi_phep?.ten_doi_tuong,
        item.ly_do,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q)),
    );
  }, [baseRows, keyword]);

  const typeOptions = leaveTypes.map((item) => ({
    value: item.id_loai_nghi,
    label: `${item.ten_loai}${item.ma_loai ? ` (${item.ma_loai})` : ""}`,
  }));

  const csvData = useMemo(
    () =>
      filteredRequests.map((item) => ({
        ma_don: item.id_don_nghi,
        nhan_vien: item.nhan_vien?.ho_ten,
        cccd: item.nhan_vien?.cccd,
        loai_nghi: item.loai_nghi_phep?.ten_loai,
        tu_ngay: formatDate(item.tu_ngay),
        den_ngay: formatDate(item.den_ngay),
        so_ngay: item.so_ngay_yeu_cau,
        trang_thai: item.trang_thai,
        ly_do: item.ly_do,
      })),
    [filteredRequests],
  );

  const openDetail = async (record: any) => {
    setSelected(record);
    setDrawerLoading(true);
    try {
      const res = await LeaveAPI.getManageLeaveDetail(record.id_don_nghi);
      setSelected(res.data?.data || record);
    } catch {
      // fall back to the row data already shown
    } finally {
      setDrawerLoading(false);
    }
  };

  return (
    <div>
      {contextHolder}
      <Space direction="vertical" size={14} style={{ width: "100%" }}>
        <Row gutter={[12, 12]}>
          <Col xs={24} md={8}>
            <Input.Search
              allowClear
              placeholder="Tìm nhân viên, CCCD, mã đơn..."
              onSearch={setKeyword}
              onChange={(event) => setKeyword(event.target.value)}
            />
          </Col>
          <Col xs={24} md={8}>
            <Select
              allowClear
              showSearch
              placeholder="Lọc theo loại nghỉ"
              value={typeFilter || undefined}
              onChange={(value) => setTypeFilter(value || "")}
              options={typeOptions}
              style={{ width: "100%" }}
              filterOption={(input, option) => String(option?.label || "").toLowerCase().includes(input.toLowerCase())}
            />
          </Col>
          <Col xs={24} md={5}>
            <Select
              value={statusFilter}
              onChange={setStatusFilter}
              style={{ width: "100%" }}
              options={mode === "history" ? ALL_STATUS_OPTIONS.filter((o) => !o.value || historyStatuses.includes(o.value)) : ALL_STATUS_OPTIONS}
            />
          </Col>
          <Col xs={24} md={3}>
            <Space>
              <Button icon={<ReloadOutlined />} onClick={fetchData} loading={loading} />
              <CSVLink data={csvData} filename={`don-nghi-phep-${mode}.csv`} target="_blank">
                <Button icon={<DownloadOutlined />}>Export</Button>
              </CSVLink>
            </Space>
          </Col>
        </Row>

        <Table
          rowKey="id_don_nghi"
          loading={loading}
          dataSource={filteredRequests}
          locale={{ emptyText: <EmptyState message="Không có đơn nghỉ phép" /> }}
          scroll={{ x: 1200 }}
          pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (t) => `Tổng ${t} đơn` }}
          columns={[
            {
              title: "Mã đơn",
              dataIndex: "id_don_nghi",
              render: (value, record: any) => (
                <Space direction="vertical" size={2}>
                  <Text>{value}</Text>
                  {record.tao_thay ? <Tag color="purple">Tạo thay</Tag> : null}
                </Space>
              ),
            },
            { title: "Nhân viên", render: (_, r: any) => r.nhan_vien?.ho_ten || "--" },
            { title: "CCCD", render: (_, r: any) => r.nhan_vien?.cccd || "--" },
            { title: "Loại nghỉ", render: (_, r: any) => r.loai_nghi_phep?.ten_loai || "--" },
            { title: "Đối tượng", render: (_, r: any) => r.doi_tuong_nghi_phep?.ten_doi_tuong || "Thường" },
            { title: "Từ ngày", dataIndex: "tu_ngay", render: formatDate },
            { title: "Đến ngày", dataIndex: "den_ngay", render: formatDate },
            { title: "Số ngày", dataIndex: "so_ngay_yeu_cau" },
            {
              title: "Trạng thái",
              dataIndex: "trang_thai",
              render: (value: string) => <LeaveStatusBadge kind="request" value={value} />,
            },
            {
              title: "Thao tác",
              fixed: "right",
              width: 90,
              render: (_, record: any) => (
                <Button icon={<EyeOutlined />} onClick={() => openDetail(record)}>
                  Xem
                </Button>
              ),
            },
          ]}
        />
      </Space>

      <Drawer
        open={Boolean(selected)}
        width={520}
        title="Chi tiết đơn nghỉ phép"
        onClose={() => setSelected(null)}
        loading={drawerLoading}
      >
        {selected && (
          <Descriptions bordered column={1} size="small">
            <Descriptions.Item label="Mã đơn">
              <Space>
                <Text>{selected.id_don_nghi}</Text>
                {selected.tao_thay ? <Tag color="purple">Tạo thay</Tag> : null}
              </Space>
            </Descriptions.Item>
            <Descriptions.Item label="Nhân viên">
              {selected.nhan_vien?.ho_ten || "--"} - {selected.nhan_vien?.cccd || "--"}
            </Descriptions.Item>
            <Descriptions.Item label="Loại nghỉ">{selected.loai_nghi_phep?.ten_loai || "--"}</Descriptions.Item>
            <Descriptions.Item label="Đối tượng">{selected.doi_tuong_nghi_phep?.ten_doi_tuong || "Thường"}</Descriptions.Item>
            <Descriptions.Item label="Thời gian">
              {formatDate(selected.tu_ngay)} - {formatDate(selected.den_ngay)}
            </Descriptions.Item>
            <Descriptions.Item label="Số ngày yêu cầu">{selected.so_ngay_yeu_cau}</Descriptions.Item>
            <Descriptions.Item label="Lý do">{selected.ly_do || "--"}</Descriptions.Item>
            {selected.tao_thay ? (
              <Descriptions.Item label="Lý do tạo thay">{selected.ly_do_tao_thay || "--"}</Descriptions.Item>
            ) : null}
            <Descriptions.Item label="Trạng thái">
              <LeaveStatusBadge kind="request" value={selected.trang_thai} />
            </Descriptions.Item>
            <Descriptions.Item label="Trưởng phòng duyệt (bước 1)">
              {selected.nguoi_quan_ly_duyet
                ? `${typeof selected.nguoi_quan_ly_duyet === "string" ? selected.nguoi_quan_ly_duyet : selected.nguoi_quan_ly_duyet.ho_ten} - ${formatDate(selected.ngay_quan_ly_duyet)}${
                    selected.ghi_chu_quan_ly_duyet ? ` (${selected.ghi_chu_quan_ly_duyet})` : ""
                  }`
                : "--"}
            </Descriptions.Item>
            <Descriptions.Item label="HR duyệt (bước 2) / Ghi chú">{selected.ghi_chu_duyet || "--"}</Descriptions.Item>
          </Descriptions>
        )}
      </Drawer>
    </div>
  );
}

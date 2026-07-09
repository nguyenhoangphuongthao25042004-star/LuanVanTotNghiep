import { useEffect, useMemo, useState } from "react";
import { CSVLink } from "react-csv";
import { Button, Col, Empty, Input, Row, Select, Space, Table, message } from "antd";
import { DownloadOutlined, EyeOutlined, ReloadOutlined } from "@ant-design/icons";
import { useTheme } from "../../../context/giaodiencontext";
import { PayrollAPI } from "../../../services/api.bangluong";
import { getPayrollErrorMessage } from "../../../utils/payrollErrorMap";
import { PayrollStatusBadge } from "../../../components/payroll/statusMaps";
import PayrollDetailDrawer from "./PayrollDetailDrawer";
import type { KyLuong } from "./PayrollManagementPage";

const money = (value?: number) => new Intl.NumberFormat("vi-VN").format(Number(value || 0));

interface Props {
  period?: KyLuong;
}

export default function PayrollListTab({ period }: Props) {
  const { isDark } = useTheme();
  const [messageApi, contextHolder] = message.useMessage();
  const [payslips, setPayslips] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selected, setSelected] = useState<any>(null);

  const load = async () => {
    if (!period?.id_ky_luong) {
      setPayslips([]);
      return;
    }
    setLoading(true);
    try {
      const res = await PayrollAPI.listPayslips({ id_ky_luong: period.id_ky_luong });
      setPayslips(res.data?.data || []);
    } catch (error) {
      messageApi.error(getPayrollErrorMessage(error, "Không tải được bảng lương"));
      setPayslips([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period?.id_ky_luong]);

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return payslips.filter((item) => {
      const matchesKeyword =
        !q || [item.ten_nhan_vien, item.cccd_nv, item.ten_phong_ban].some((v) => String(v || "").toLowerCase().includes(q));
      const matchesStatus = !statusFilter || item.trang_thai_ky_luong === statusFilter;
      return matchesKeyword && matchesStatus;
    });
  }, [payslips, keyword, statusFilter]);

  const csvData = useMemo(
    () =>
      filtered.map((item) => ({
        nhan_vien: item.ten_nhan_vien,
        phong_ban: item.ten_phong_ban,
        chuc_vu: item.ten_chuc_vu,
        so_ngay_cong: item.so_ngay_cong_thuc_te,
        p1: item.p1,
        p2: item.p2,
        p3: item.p3,
        phu_cap: item.tong_phu_cap,
        khau_tru: item.tong_khau_tru,
        bao_hiem: item.tien_bao_hiem,
        thue: item.thue_tncn,
        thuc_linh: item.luong_thuc_linh,
        trang_thai: item.trang_thai_ky_luong,
      })),
    [filtered],
  );

  const periodLabel = period ? `Tháng ${period.thang}/${period.nam}` : "";

  return (
    <div>
      {contextHolder}
      <Space direction="vertical" size={14} style={{ width: "100%" }}>
        <Row gutter={[12, 12]}>
          <Col xs={24} md={8}>
            <Input.Search allowClear placeholder="Tìm nhân viên, phòng ban..." value={keyword} onChange={(e) => setKeyword(e.target.value)} />
          </Col>
          <Col xs={24} md={6}>
            <Select
              allowClear
              placeholder="Tất cả trạng thái"
              value={statusFilter || undefined}
              onChange={(v) => setStatusFilter(v || "")}
              style={{ width: "100%" }}
              options={[
                { value: "DRAFT", label: "Đang tạo" },
                { value: "GENERATED", label: "Đã sinh bảng lương" },
                { value: "SENT", label: "Đã gửi phiếu tạm" },
                { value: "EMPLOYEE_REVIEWING", label: "NV đang xem/phản hồi" },
                { value: "ADJUSTED", label: "Đã điều chỉnh" },
                { value: "LOCKED", label: "Đã khóa" },
              ]}
            />
          </Col>
          <Col xs={24} md={10}>
            <Space>
              <Button icon={<ReloadOutlined />} onClick={load} loading={loading}>Tải lại</Button>
              <CSVLink data={csvData} filename="bang-luong.csv" target="_blank">
                <Button icon={<DownloadOutlined />}>Export</Button>
              </CSVLink>
            </Space>
          </Col>
        </Row>

        <Table
          rowKey="id_phieu_luong"
          loading={loading}
          dataSource={filtered}
          scroll={{ x: 1500 }}
          pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (t) => `Tổng ${t} phiếu lương` }}
          locale={{ emptyText: <Empty description="Chưa có phiếu lương nào cho kỳ này" /> }}
          columns={[
            { title: "Nhân viên", dataIndex: "ten_nhan_vien", fixed: "left", width: 180, render: (v, r: any) => v || r.cccd_nv },
            { title: "Phòng ban", dataIndex: "ten_phong_ban", width: 130, render: (v) => v || "--" },
            { title: "Chức vụ", dataIndex: "ten_chuc_vu", width: 130, render: (v) => v || "--" },
            { title: "Ngày công", dataIndex: "so_ngay_cong_thuc_te", width: 100, align: "center" },
            { title: "P1", dataIndex: "p1", width: 110, align: "right", render: money },
            { title: "P2", dataIndex: "p2", width: 110, align: "right", render: money },
            { title: "P3", dataIndex: "p3", width: 110, align: "right", render: money },
            { title: "Phụ cấp", dataIndex: "tong_phu_cap", width: 110, align: "right", render: money },
            { title: "Khấu trừ", dataIndex: "tong_khau_tru", width: 110, align: "right", render: money },
            { title: "Bảo hiểm", dataIndex: "tien_bao_hiem", width: 110, align: "right", render: money },
            { title: "Thuế", dataIndex: "thue_tncn", width: 110, align: "right", render: money },
            { title: "Thực lĩnh", dataIndex: "luong_thuc_linh", width: 130, align: "right", render: (v) => <b>{money(v)}</b> },
            {
              title: "Trạng thái",
              dataIndex: "trang_thai_ky_luong",
              width: 170,
              render: (v) => <PayrollStatusBadge kind="period" value={v} />,
            },
            {
              title: "Thao tác",
              fixed: "right",
              width: 90,
              render: (_, record: any) => (
                <Button size="small" icon={<EyeOutlined />} onClick={() => setSelected(record)}>
                  Xem
                </Button>
              ),
            },
          ]}
        />
      </Space>

      <PayrollDetailDrawer
        open={Boolean(selected)}
        payslip={selected}
        periodLabel={periodLabel}
        isDark={isDark}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}

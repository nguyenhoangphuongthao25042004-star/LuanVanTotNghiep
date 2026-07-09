import { Table, Tag, Typography } from "antd";

const { Text } = Typography;
const money = (value?: number) => new Intl.NumberFormat("vi-VN").format(Number(value || 0));

interface DiffField {
  gia_tri_cu: number;
  gia_tri_moi: number;
  chenh_lech: number;
  thay_doi: boolean;
}

interface DiffShape {
  p1: DiffField;
  p2: DiffField;
  p3: DiffField;
  attendance: {
    so_ngay_cong_chuan: DiffField;
    so_ngay_cong_thuc_te: DiffField;
    so_gio_ot_thuc_te: DiffField;
    thay_doi: boolean;
  };
  allowance: DiffField;
  deduction: DiffField;
  insurance: DiffField;
  tax: DiffField;
  net_salary: DiffField;
  cac_truong_thay_doi: string[];
  co_thay_doi: boolean;
}

const FIELD_LABEL: Record<string, string> = {
  p1: "P1 - Vị trí",
  p2: "P2 - Năng lực",
  p3: "P3 - Hiệu suất",
  allowance: "Phụ cấp",
  deduction: "Khấu trừ khác",
  insurance: "Bảo hiểm",
  tax: "Thuế TNCN",
  net_salary: "Thực lĩnh",
};

const ATTENDANCE_LABEL: Record<string, string> = {
  so_ngay_cong_chuan: "Ngày công chuẩn",
  so_ngay_cong_thuc_te: "Ngày công thực tế",
  so_gio_ot_thuc_te: "Giờ OT thực tế",
};

// Renders the diffPayrollSnapshots() shape returned by both the
// preview-adjustment endpoint (Payroll Adjustment tab) and the
// compare-versions endpoint (Payroll Version tab / detail Drawer) — same
// backend shape, one shared renderer.
export default function PayrollVersionCompare({ result }: { result: { so_sanh: DiffShape } }) {
  const soSanh = result?.so_sanh;
  if (!soSanh) return null;

  const rows = [
    { key: "p1", ...soSanh.p1 },
    { key: "p2", ...soSanh.p2 },
    { key: "p3", ...soSanh.p3 },
    { key: "so_ngay_cong_chuan", ...soSanh.attendance.so_ngay_cong_chuan },
    { key: "so_ngay_cong_thuc_te", ...soSanh.attendance.so_ngay_cong_thuc_te },
    { key: "so_gio_ot_thuc_te", ...soSanh.attendance.so_gio_ot_thuc_te },
    { key: "allowance", ...soSanh.allowance },
    { key: "deduction", ...soSanh.deduction },
    { key: "insurance", ...soSanh.insurance },
    { key: "tax", ...soSanh.tax },
    { key: "net_salary", ...soSanh.net_salary },
  ];

  return (
    <div>
      <Tag color={soSanh.co_thay_doi ? "orange" : "default"} style={{ marginBottom: 10 }}>
        {soSanh.co_thay_doi ? `Có ${soSanh.cac_truong_thay_doi.length} trường thay đổi` : "Không có thay đổi"}
      </Tag>
      <Table
        rowKey="key"
        dataSource={rows}
        pagination={false}
        size="small"
        columns={[
          { title: "Trường", render: (_, r: any) => FIELD_LABEL[r.key] || ATTENDANCE_LABEL[r.key] || r.key },
          { title: "Giá trị cũ", dataIndex: "gia_tri_cu", align: "right", render: money },
          { title: "Giá trị mới", dataIndex: "gia_tri_moi", align: "right", render: money },
          {
            title: "Chênh lệch",
            dataIndex: "chenh_lech",
            align: "right",
            render: (v: number, r: any) =>
              r.thay_doi ? (
                <Text style={{ color: v >= 0 ? "#15803d" : "#dc2626" }}>
                  {v >= 0 ? "+" : ""}
                  {money(v)}
                </Text>
              ) : (
                <Text type="secondary">--</Text>
              ),
          },
        ]}
      />
    </div>
  );
}

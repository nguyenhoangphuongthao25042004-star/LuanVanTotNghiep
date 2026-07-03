import { Drawer, Card, Col, Descriptions, Empty, Row, Space, Table, Tag, Typography } from "antd";

const { Title, Text } = Typography;

const money = (value?: number) =>
  `${new Intl.NumberFormat("vi-VN").format(Number(value || 0))} VND`;

const percent = (value?: number) => `${Number(value || 0).toLocaleString("vi-VN")}%`;

const statusColor: Record<string, string> = {
  DRAFT: "default",
  GENERATED: "blue",
  SENT_TEMP: "cyan",
  SUBMITTED: "gold",
  LOCKED: "purple",
};

function AmountRow({
  label,
  value,
  tone = "default",
  strong = false,
}: {
  label: string;
  value: number;
  tone?: "default" | "positive" | "negative";
  strong?: boolean;
}) {
  const color = tone === "positive" ? "#15803d" : tone === "negative" ? "#dc2626" : undefined;
  return (
    <Row justify="space-between" align="middle" wrap={false} style={{ padding: "9px 0", borderBottom: "1px dashed #dbe3ee" }}>
      <Col><Text strong={strong}>{label}</Text></Col>
      <Col><Text strong={strong} style={{ color }}>{money(value)}</Text></Col>
    </Row>
  );
}

export default function PayslipDrawer({
  open,
  payslip,
  periodLabel,
  isDark,
  onClose,
}: {
  open: boolean;
  payslip: any;
  periodLabel: string;
  isDark: boolean;
  onClose: () => void;
}) {
  const card = isDark ? "#111827" : "#ffffff";
  const page = isDark ? "#020617" : "#f3f6fa";
  const border = isDark ? "#334155" : "#dbe3ee";
  const muted = isDark ? "#94a3b8" : "#64748b";
  const pTotal = Number(payslip?.p1 || 0) + Number(payslip?.p2 || 0) + Number(payslip?.p3 || 0);

  return (
    <Drawer
      open={open}
      onClose={onClose}
      width="min(1240px, calc(100vw - 48px))"
      rootClassName="payroll-drawer"
      zIndex={99950}
      title={payslip ? `Phiếu lương - ${payslip.ten_nhan_vien || payslip.cccd_nv}` : "Phiếu lương"}
      styles={{
        header: { borderBottom: `1px solid ${border}` },
        body: { background: page, padding: 24 },
      }}
    >
      {payslip ? (
        <Space direction="vertical" size={16} style={{ width: "100%" }}>
          <Card style={{ borderRadius: 16, background: card, borderColor: border }}>
            <Row gutter={[24, 20]} align="middle">
              <Col xs={24} lg={15}>
                <Text style={{ color: muted, textTransform: "uppercase", letterSpacing: 1 }}>Phiếu lương nhân viên</Text>
                <Title level={2} style={{ margin: "6px 0 4px" }}>{payslip.ten_nhan_vien || payslip.cccd_nv}</Title>
                <Space wrap>
                  <Text>{payslip.cccd_nv}</Text>
                  <Text style={{ color: muted }}>•</Text>
                  <Text>{payslip.ten_phong_ban || "Chưa có phòng ban"}</Text>
                  <Text style={{ color: muted }}>•</Text>
                  <Text>{payslip.ten_chuc_vu || "Chưa có chức vụ"}</Text>
                </Space>
                <Space wrap style={{ marginTop: 12 }}>
                  <Tag color={statusColor[payslip.trang_thai]}>{payslip.trang_thai}</Tag>
                  <Tag>{periodLabel}</Tag>
                  <Tag>Mã phiếu: {payslip.id_phieu_luong}</Tag>
                </Space>
              </Col>
              <Col xs={24} lg={9}>
                <div style={{ borderRadius: 14, padding: 20, background: isDark ? "#052e16" : "#ecfdf3", border: "1px solid #86efac", textAlign: "right" }}>
                  <Text strong style={{ color: "#15803d" }}>THỰC LĨNH</Text>
                  <Title level={2} style={{ color: "#15803d", margin: "4px 0 0" }}>{money(payslip.luong_thuc_linh)}</Title>
                  <Text style={{ color: muted }}>Sau bảo hiểm, thuế, khấu trừ và tiền phạt</Text>
                </div>
              </Col>
            </Row>
          </Card>

          <Row gutter={[16, 16]}>
            <Col xs={24} xl={8}>
              <Card title="Cấu phần lương" style={{ height: "100%", borderRadius: 14, background: card, borderColor: border }}>
                <AmountRow label="P1 - Vị trí" value={payslip.p1} />
                <AmountRow label="P2 - Năng lực" value={payslip.p2} />
                <AmountRow label="P3 - Hiệu suất" value={payslip.p3} />
                <AmountRow label="Tổng P1 + P2 + P3" value={pTotal} strong />
              </Card>
            </Col>
            <Col xs={24} xl={8}>
              <Card title="Dữ liệu công" style={{ height: "100%", borderRadius: 14, background: card, borderColor: border }}>
                <Descriptions column={1} size="small" colon={false}>
                  <Descriptions.Item label="Ngày công chuẩn">{payslip.so_ngay_cong_chuan || 0} ngày</Descriptions.Item>
                  <Descriptions.Item label="Ngày công thực tế">{payslip.so_ngay_cong_thuc_te || 0} ngày</Descriptions.Item>
                  <Descriptions.Item label="Nghỉ thai sản">{payslip.so_ngay_nghi_thai_san || 0} ngày</Descriptions.Item>
                  <Descriptions.Item label="OT thực tế">{payslip.so_gio_ot_thuc_te || 0} giờ</Descriptions.Item>
                </Descriptions>
              </Card>
            </Col>
            <Col xs={24} xl={8}>
              <Card title="Căn cứ tính lương" style={{ height: "100%", borderRadius: 14, background: card, borderColor: border }}>
                <AmountRow label="Lương thời gian" value={payslip.luong_thoi_gian} strong />
                <Text style={{ color: muted }}>
                  BE tính theo tổng P1, P2, P3, ngày công chuẩn và số ngày được trả lương trong kỳ.
                </Text>
              </Card>
            </Col>
          </Row>

          <Row gutter={[16, 16]}>
            <Col xs={24} xl={12}>
              <Card title="Các khoản cộng" style={{ height: "100%", borderRadius: 14, background: card, borderColor: border }}>
                <AmountRow label="Lương thời gian" value={payslip.luong_thoi_gian} />
                <AmountRow label={`Tiền OT (${payslip.so_gio_ot_thuc_te || 0} giờ)`} value={payslip.tong_tien_ot} />
                <AmountRow label="Phụ cấp / trợ cấp" value={payslip.tong_phu_cap} />
                <AmountRow label="Thưởng" value={payslip.tong_thuong} />
                <AmountRow label="Điều chỉnh kỳ trước tăng" value={payslip.dieu_chinh_ky_truoc_tang} />
                <AmountRow label="Tổng thu nhập" value={payslip.tong_thu_nhap} tone="positive" strong />
              </Card>
            </Col>
            <Col xs={24} xl={12}>
              <Card title="Các khoản trừ" style={{ height: "100%", borderRadius: 14, background: card, borderColor: border }}>
                <AmountRow label="Bảo hiểm người lao động" value={payslip.tien_bao_hiem} tone="negative" />
                <AmountRow label="Thuế TNCN" value={payslip.thue_tncn} tone="negative" />
                <AmountRow label="Khấu trừ khác" value={payslip.tong_khau_tru} tone="negative" />
                <AmountRow label="Tiền phạt" value={payslip.tong_tien_phat} tone="negative" />
                <AmountRow label="Điều chỉnh kỳ trước giảm" value={payslip.dieu_chinh_ky_truoc_giam} tone="negative" />
                <AmountRow
                  label="Tổng khoản trừ"
                  value={Number(payslip.tien_bao_hiem || 0) + Number(payslip.thue_tncn || 0) + Number(payslip.tong_khau_tru || 0) + Number(payslip.tong_tien_phat || 0) + Number(payslip.dieu_chinh_ky_truoc_giam || 0)}
                  tone="negative"
                  strong
                />
              </Card>
            </Col>
          </Row>

          {(Number(payslip.dieu_chinh_ky_truoc_tang || 0) > 0 || Number(payslip.dieu_chinh_ky_truoc_giam || 0) > 0 || payslip.ly_do_dieu_chinh_ky_truoc) ? (
            <Card title="Điều chỉnh kỳ trước" style={{ borderRadius: 14, background: card, borderColor: border }}>
              <Descriptions column={1} size="small" bordered>
                <Descriptions.Item label="Tăng">{money(payslip.dieu_chinh_ky_truoc_tang)}</Descriptions.Item>
                <Descriptions.Item label="Giảm">{money(payslip.dieu_chinh_ky_truoc_giam)}</Descriptions.Item>
                <Descriptions.Item label="Lý do">{payslip.ly_do_dieu_chinh_ky_truoc || "--"}</Descriptions.Item>
              </Descriptions>
            </Card>
          ) : null}

          <Card title="Phụ cấp / trợ cấp" style={{ borderRadius: 14, background: card, borderColor: border }}>
            <Row gutter={[12, 12]} style={{ marginBottom: 14 }}>
              <Col xs={12} lg={6}><Text type="secondary">Tổng phụ cấp</Text><Title level={5}>{money(payslip.tong_phu_cap)}</Title></Col>
              <Col xs={12} lg={6}><Text type="secondary">Chịu thuế</Text><Title level={5}>{money(payslip.phu_cap_chiu_thue)}</Title></Col>
              <Col xs={12} lg={6}><Text type="secondary">Tính BHXH</Text><Title level={5}>{money(payslip.phu_cap_tinh_bhxh)}</Title></Col>
              <Col xs={12} lg={6}><Text type="secondary">Không tính BHXH</Text><Title level={5}>{money(payslip.phu_cap_khong_tinh_bhxh)}</Title></Col>
            </Row>
            <Table
              rowKey={(row: any) => row.id_pc || row.ten_pc}
              pagination={false}
              size="small"
              dataSource={payslip.chi_tiet_phu_cap || []}
              locale={{ emptyText: <Empty description="Không có phụ cấp" /> }}
              columns={[
                { title: "Khoản phụ cấp", dataIndex: "ten_pc" },
                { title: "Phạm vi", dataIndex: "pham_vi_ap_dung", render: (value) => value || "--" },
                { title: "Tỷ lệ hưởng", dataIndex: "ty_le_huong", align: "center", render: (value) => percent(Number(value || 0) * 100) },
                { title: "Thuế", dataIndex: "co_tinh_thue", align: "center", render: (value) => <Tag color={value ? "orange" : "green"}>{value ? "Chịu thuế" : "Miễn thuế"}</Tag> },
                { title: "BHXH", dataIndex: "co_tinh_bhxh", align: "center", render: (value) => <Tag color={value ? "blue" : "default"}>{value ? "Có tính" : "Không tính"}</Tag> },
                { title: "Số tiền", dataIndex: "so_tien", align: "right", render: money },
              ]}
            />
          </Card>

          <Row gutter={[16, 16]}>
            <Col xs={24} xl={12}>
              <Card title="Bảo hiểm" style={{ height: "100%", borderRadius: 14, background: card, borderColor: border }}>
                <Descriptions column={1} size="small" bordered style={{ marginBottom: 12 }}>
                  <Descriptions.Item label="Lương đóng BHXH">{money(payslip.luong_dong_bao_hiem)}</Descriptions.Item>
                  <Descriptions.Item label="Tỷ lệ người lao động">{percent(payslip.tong_ty_le_bao_hiem)}</Descriptions.Item>
                  <Descriptions.Item label="Tiền bảo hiểm">{money(payslip.tien_bao_hiem)}</Descriptions.Item>
                </Descriptions>
                {Number(payslip.so_ngay_nghi_thai_san || 0) >= 14 ? (
                  <Tag color="purple">Thai sản từ 14 ngày: nền đóng BHXH kỳ này bằng 0</Tag>
                ) : null}
                <Table
                  rowKey={(row: any) => row.id_bao_hiem}
                  pagination={false}
                  size="small"
                  style={{ marginTop: 12 }}
                  dataSource={payslip.chi_tiet_bao_hiem || []}
                  locale={{ emptyText: <Empty description="Không có bảo hiểm" /> }}
                  columns={[
                    { title: "Khoản bảo hiểm", dataIndex: "ten_bao_hiem" },
                    { title: "Tỷ lệ", dataIndex: "ty_le", align: "center", render: percent },
                    { title: "Số tiền", dataIndex: "so_tien", align: "right", render: money },
                  ]}
                />
              </Card>
            </Col>
            <Col xs={24} xl={12}>
              <Card title="Thuế TNCN và giảm trừ" style={{ height: "100%", borderRadius: 14, background: card, borderColor: border }}>
                <AmountRow label="Thu nhập chịu thuế" value={payslip.thu_nhap_chiu_thue} />
                <AmountRow label="Giảm trừ bản thân" value={payslip.giam_tru_ban_than} />
                <AmountRow label={`Người phụ thuộc (${payslip.so_nguoi_phu_thuoc || 0})`} value={payslip.giam_tru_nguoi_phu_thuoc} />
                <AmountRow label="Tổng giảm trừ gia cảnh" value={payslip.tong_giam_tru_gia_canh} />
                <AmountRow label="Thu nhập tính thuế" value={payslip.thu_nhap_tinh_thue} strong />
                <AmountRow label="Thuế TNCN" value={payslip.thue_tncn} tone="negative" strong />
              </Card>
            </Col>
          </Row>

          <Row gutter={[16, 16]}>
            <Col xs={24} xl={12}>
              <Card title="Thưởng / phạt" style={{ height: "100%", borderRadius: 14, background: card, borderColor: border }}>
                <Table
                  rowKey={(row: any, index?: number) => row.id_qd_tp || index}
                  pagination={false}
                  size="small"
                  dataSource={payslip.chi_tiet_thuong || []}
                  locale={{ emptyText: <Empty description="Không có thưởng hoặc phạt" /> }}
                  columns={[
                    { title: "Loại", dataIndex: "loai_ap_dung", render: (value) => <Tag color={value === "THUONG" ? "green" : "red"}>{value}</Tag> },
                    { title: "Quyết định", dataIndex: "id_qd_tp" },
                    { title: "Số tiền", dataIndex: "gia_tri_ap_dung", align: "right", render: money },
                  ]}
                />
              </Card>
            </Col>
            <Col xs={24} xl={12}>
              <Card title="Khấu trừ khác" style={{ height: "100%", borderRadius: 14, background: card, borderColor: border }}>
                <Table
                  rowKey={(row: any) => row.id_khau_tru}
                  pagination={false}
                  size="small"
                  dataSource={payslip.chi_tiet_khau_tru || []}
                  locale={{ emptyText: <Empty description="Không có khấu trừ khác" /> }}
                  columns={[
                    { title: "Khoản khấu trừ", dataIndex: "ten_khau_tru" },
                    { title: "Nguồn", dataIndex: "nguon_du_lieu", render: (value) => value || "--" },
                    { title: "Bắt buộc", dataIndex: "bat_buoc", align: "center", render: (value) => <Tag color={value ? "red" : "default"}>{value ? "Có" : "Không"}</Tag> },
                    { title: "Số tiền", dataIndex: "so_tien", align: "right", render: money },
                  ]}
                />
              </Card>
            </Col>
          </Row>

          <Card style={{ borderRadius: 16, background: isDark ? "#052e16" : "#ecfdf3", borderColor: "#86efac" }}>
            <Row justify="space-between" align="middle" gutter={[16, 12]}>
              <Col>
                <Text strong>Công thức thực lĩnh</Text><br />
                <Text style={{ color: muted }}>Tổng thu nhập - bảo hiểm - thuế TNCN - khấu trừ khác - tiền phạt</Text>
              </Col>
              <Col><Title level={2} style={{ margin: 0, color: "#15803d" }}>{money(payslip.luong_thuc_linh)}</Title></Col>
            </Row>
          </Card>
        </Space>
      ) : null}
    </Drawer>
  );
}

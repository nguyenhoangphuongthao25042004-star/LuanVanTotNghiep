import { useMemo, useState } from "react";
import { CSVLink } from "react-csv";
import { Alert, Button, Col, DatePicker, Empty, Form, Input, Modal, Row, Select, Space, Table, message } from "antd";
import { DownloadOutlined, PlusOutlined, SendOutlined, SyncOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useTheme } from "../../../context/giaodiencontext";
import { PayrollAPI } from "../../../services/api.bangluong";
import { getPayrollErrorMessage } from "../../../utils/payrollErrorMap";
import { PayrollStatusBadge } from "../../../components/payroll/statusMaps";
import PayrollLifecycleSteps from "../../../components/payroll/PayrollLifecycleSteps";
import ConfirmationDialog from "../../../components/common/ConfirmationDialog";
import type { KyLuong } from "./PayrollManagementPage";

const formatDate = (value?: string | null) => (value ? dayjs(value).format("DD/MM/YYYY") : "--");

interface Props {
  periods: KyLuong[];
  period?: KyLuong;
  onPeriodsChanged: (preferId?: string) => void;
}

type ConfirmKind = "generate" | "send-temp" | "lock" | null;

export default function PayrollPeriodTab({ periods, period, onPeriodsChanged }: Props) {
  const { isDark } = useTheme();
  const [messageApi, contextHolder] = message.useMessage();
  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm] = Form.useForm();
  const [saving, setSaving] = useState(false);
  const [confirmKind, setConfirmKind] = useState<ConfirmKind>(null);

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return periods.filter((item) => {
      const matchesKeyword = !q || `${item.ten_ky_luong} ${item.thang}/${item.nam}`.toLowerCase().includes(q);
      const matchesStatus = !statusFilter || item.trang_thai === statusFilter;
      return matchesKeyword && matchesStatus;
    });
  }, [periods, keyword, statusFilter]);

  const csvData = useMemo(
    () =>
      filtered.map((item) => ({
        ky: `${item.thang}/${item.nam}`,
        ten_ky_luong: item.ten_ky_luong,
        trang_thai: item.trang_thai,
        han_dieu_chinh: formatDate(item.han_dieu_chinh),
        created_at: formatDate(item.created_at),
        created_by: item.ten_hr_tao,
      })),
    [filtered],
  );

  const submitCreate = async (values: any) => {
    setSaving(true);
    try {
      const month = dayjs(values.thang_nam);
      const res = await PayrollAPI.createPeriod({
        thang: month.month() + 1,
        nam: month.year(),
        ten_ky_luong: values.ten_ky_luong || undefined,
        ngay_khoa_luong: values.ngay_khoa_luong ? values.ngay_khoa_luong.format("YYYY-MM-DD") : undefined,
        han_dieu_chinh: values.han_dieu_chinh ? values.han_dieu_chinh.format("YYYY-MM-DD") : undefined,
      });
      messageApi.success("Đã tạo kỳ lương mới");
      setCreateOpen(false);
      createForm.resetFields();
      onPeriodsChanged(res.data?.data?.id_ky_luong);
    } catch (error) {
      messageApi.error(getPayrollErrorMessage(error, "Không tạo được kỳ lương"));
    } finally {
      setSaving(false);
    }
  };

  const runAction = async (kind: Exclude<ConfirmKind, null>) => {
    if (!period) return;
    setSaving(true);
    try {
      if (kind === "generate") {
        await PayrollAPI.generatePayroll(period.id_ky_luong);
        messageApi.success("Đã sinh bảng lương");
      } else if (kind === "send-temp") {
        await PayrollAPI.sendTemporaryPayslips(period.id_ky_luong);
        messageApi.success("Đã gửi phiếu lương tạm cho nhân viên");
      } else if (kind === "lock") {
        await PayrollAPI.lockPeriod(period.id_ky_luong);
        messageApi.success("Đã khóa kỳ lương");
      }
      onPeriodsChanged(period.id_ky_luong);
    } catch (error) {
      messageApi.error(getPayrollErrorMessage(error, "Không thực hiện được thao tác"));
    } finally {
      setSaving(false);
      setConfirmKind(null);
    }
  };

  const status = period?.trang_thai;
  const canGenerate = status === "DRAFT" || status === "GENERATED";
  const canSendTemp = status === "GENERATED";
  const canLock = status === "SENT" || status === "EMPLOYEE_REVIEWING" || status === "ADJUSTED";

  const confirmCopy: Record<Exclude<ConfirmKind, null>, { title: string; message: string }> = {
    generate: {
      title: "Sinh bảng lương",
      message: "Hệ thống sẽ tính lương cho toàn bộ nhân viên dựa trên công, P1/P2/P3, phụ cấp, khấu trừ, bảo hiểm và thuế. Tiếp tục?",
    },
    "send-temp": {
      title: "Gửi phiếu lương tạm",
      message: "Nhân viên sẽ xem được phiếu lương tạm và có thể gửi phản hồi điều chỉnh. Tiếp tục?",
    },
    lock: {
      title: "Khóa kỳ lương",
      message: "Sau khi khóa, kỳ lương không thể chỉnh sửa thêm và nhân viên không còn gửi được phản hồi. Nếu còn phản hồi chưa xử lý, hệ thống sẽ từ chối khóa. Tiếp tục?",
    },
  };

  return (
    <div>
      {contextHolder}
      <Space direction="vertical" size={14} style={{ width: "100%" }}>
        {period && <PayrollLifecycleSteps status={status} />}

        <Row gutter={[12, 12]}>
          <Col xs={24} md={8}>
            <Input.Search allowClear placeholder="Tìm theo tên/tháng kỳ lương..." value={keyword} onChange={(e) => setKeyword(e.target.value)} />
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
            <Space wrap>
              <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateOpen(true)}>
                Create Payroll Period
              </Button>
              <CSVLink data={csvData} filename="ky-luong.csv" target="_blank">
                <Button icon={<DownloadOutlined />}>Export</Button>
              </CSVLink>
            </Space>
          </Col>
        </Row>

        {period && (
          <Space wrap>
            <Button type="primary" icon={<SyncOutlined />} disabled={!canGenerate} loading={saving} onClick={() => setConfirmKind("generate")}>
              Generate Payroll
            </Button>
            <Button icon={<SendOutlined />} disabled={!canSendTemp} loading={saving} onClick={() => setConfirmKind("send-temp")}>
              Gửi phiếu tạm
            </Button>
            <Button danger disabled={!canLock} loading={saving} onClick={() => setConfirmKind("lock")}>
              Lock Payroll
            </Button>
          </Space>
        )}

        <Table
          rowKey="id_ky_luong"
          dataSource={filtered}
          locale={{ emptyText: <Empty description="Chưa có kỳ lương nào" /> }}
          scroll={{ x: 1100 }}
          pagination={{ pageSize: 10, showSizeChanger: true }}
          columns={[
            { title: "Kỳ lương", render: (_, r: any) => `Tháng ${r.thang}/${r.nam}` },
            { title: "Tên kỳ", dataIndex: "ten_ky_luong" },
            { title: "Kỳ công liên kết", render: (_, r: any) => `Tháng ${r.thang}/${r.nam}` },
            { title: "Trạng thái", dataIndex: "trang_thai", render: (v) => <PayrollStatusBadge kind="period" value={v} /> },
            { title: "Hạn điều chỉnh", dataIndex: "han_dieu_chinh", render: formatDate },
            { title: "Ngày tạo", dataIndex: "created_at", render: formatDate },
            { title: "Người tạo", dataIndex: "ten_hr_tao", render: (v) => v || "--" },
            { title: "Số phiếu lương", dataIndex: "tong_phieu_luong", render: (v) => v ?? 0 },
          ]}
        />
      </Space>

      <Modal title="Tạo kỳ lương mới" open={createOpen} onCancel={() => setCreateOpen(false)} footer={null} width={620}>
        <Form form={createForm} layout="vertical" onFinish={submitCreate}>
          <Alert
            type="info"
            showIcon
            message="Yêu cầu: kỳ công tháng này đã Chốt, bảng công tháng đã Khóa, tổng hợp thu nhập đã Khóa và có dữ liệu KPI (P3)."
            style={{ marginBottom: 16 }}
          />
          <Form.Item name="thang_nam" label="Tháng/Năm" rules={[{ required: true, message: "Chọn tháng" }]}>
            <DatePicker picker="month" format="MM/YYYY" style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="ten_ky_luong" label="Tên kỳ lương (tuỳ chọn)">
            <Input placeholder="VD: Bảng lương tháng 07/2026" />
          </Form.Item>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="ngay_khoa_luong" label="Ngày khóa lương">
                <DatePicker format="DD/MM/YYYY" style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="han_dieu_chinh" label="Hạn điều chỉnh">
                <DatePicker format="DD/MM/YYYY" style={{ width: "100%" }} />
              </Form.Item>
            </Col>
          </Row>
          <Space style={{ width: "100%", justifyContent: "flex-end" }}>
            <Button onClick={() => setCreateOpen(false)}>Hủy</Button>
            <Button type="primary" htmlType="submit" loading={saving}>
              Tạo kỳ lương
            </Button>
          </Space>
        </Form>
      </Modal>

      {confirmKind && (
        <ConfirmationDialog
          open={Boolean(confirmKind)}
          setOpen={(v) => setConfirmKind(v ? confirmKind : null)}
          isDark={isDark}
          title={confirmCopy[confirmKind].title}
          message={confirmCopy[confirmKind].message}
          confirmText="Xác nhận"
          loading={saving}
          onConfirm={() => runAction(confirmKind)}
        />
      )}
    </div>
  );
}

import { useEffect, useState } from "react";
import { Alert, Button, Space, Steps, Table, Tabs, message } from "antd";
import { ReloadOutlined } from "@ant-design/icons";
import { LeaveAPI } from "../../../services/api.nghiphep";
import { getLeaveErrorMessage } from "../../../utils/leaveErrorMap";
import { LeaveStatusBadge } from "../../../components/leave/statusMaps";
import EmptyState from "../../../components/common/EmptyState";

function TypesPanel() {
  const [messageApi, contextHolder] = message.useMessage();
  const [types, setTypes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await LeaveAPI.listLeaveTypes();
      setTypes(res.data?.data || []);
    } catch (error) {
      messageApi.error(getLeaveErrorMessage(error, "Không tải được loại nghỉ phép"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  return (
    <div>
      {contextHolder}
      <Alert
        type="info"
        showIcon
        message="Chỉ Admin mới có quyền thêm/sửa loại nghỉ phép — HR xem để tra cứu."
        style={{ marginBottom: 14 }}
      />
      <Space style={{ marginBottom: 14 }}>
        <Button icon={<ReloadOutlined />} onClick={load} loading={loading}>Tải lại</Button>
      </Space>
      <Table
        rowKey="id_loai_nghi"
        loading={loading}
        dataSource={types}
        locale={{ emptyText: <EmptyState message="Chưa có loại nghỉ" /> }}
        columns={[
          { title: "Mã", dataIndex: "id_loai_nghi" },
          { title: "Tên loại", dataIndex: "ten_loai" },
          { title: "Mã loại", dataIndex: "ma_loai" },
          { title: "Hưởng lương", dataIndex: "huong_luong", render: (v: boolean) => (v ? "Có" : "Không") },
          { title: "Trạng thái", dataIndex: "trang_thai", render: (v) => <LeaveStatusBadge kind="config" value={v} /> },
        ]}
      />
    </div>
  );
}

function TargetsPanel() {
  const [messageApi, contextHolder] = message.useMessage();
  const [targets, setTargets] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await LeaveAPI.listLeaveTargets();
      setTargets(res.data?.data || []);
    } catch (error) {
      messageApi.error(getLeaveErrorMessage(error, "Không tải được đối tượng nghỉ phép"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  return (
    <div>
      {contextHolder}
      <Alert
        type="info"
        showIcon
        message="Chỉ Admin mới có quyền thêm/sửa đối tượng nghỉ phép — HR xem để tra cứu."
        style={{ marginBottom: 14 }}
      />
      <Space style={{ marginBottom: 14 }}>
        <Button icon={<ReloadOutlined />} onClick={load} loading={loading}>
          Tải lại
        </Button>
      </Space>
      <Table
        rowKey="id_doi_tuong_nghi"
        loading={loading}
        dataSource={targets}
        locale={{ emptyText: <EmptyState message="Chưa có đối tượng nghỉ" /> }}
        columns={[
          { title: "Mã", dataIndex: "id_doi_tuong_nghi" },
          { title: "Đối tượng", dataIndex: "ten_doi_tuong" },
          { title: "Mã đối tượng", dataIndex: "ma_doi_tuong" },
          { title: "Loại nghỉ", render: (_, r: any) => r.loai_nghi_phep?.ten_loai || "--" },
          { title: "Trạng thái", dataIndex: "trang_thai", render: (v) => <LeaveStatusBadge kind="config" value={v} /> },
        ]}
      />
    </div>
  );
}

function ApprovalFlowPanel() {
  return (
    <div>
      <Alert
        type="info"
        showIcon
        message="Quy trình duyệt 2 bước theo đúng luồng đang triển khai ở backend"
        description="Trưởng phòng duyệt bước 1 (nếu người xin nghỉ là trưởng phòng, chỉ HR/Ban giám đốc mới được duyệt bước này); HR (hoặc Admin/Ban giám đốc) duyệt bước cuối cùng. Ở mỗi bước, người duyệt có thể Từ chối trực tiếp. Nhân viên có thể Hủy đơn khi đơn còn đang chờ ở bước 1 hoặc bước 2."
        style={{ marginBottom: 24 }}
      />
      <Steps
        direction="vertical"
        items={[
          {
            title: "CHO_DUYET — Chờ trưởng phòng duyệt",
            description: "Trưởng phòng phê duyệt bước 1. Có thể Từ chối (→ TU_CHOI) hoặc nhân viên Hủy đơn (→ HUY).",
          },
          {
            title: "CHO_HR_DUYET — Chờ HR duyệt",
            description:
              "Chỉ HR/Admin/Ban giám đốc được duyệt bước cuối. Duyệt sẽ trừ hạn mức nghỉ phép và tính lại công cho những ngày thuộc kỳ công đang mở.",
          },
          {
            title: "DA_DUYET — Đã duyệt",
            status: "finish",
            description: "Trạng thái cuối cùng, không thể chỉnh sửa hoặc hủy thêm.",
          },
          {
            title: "TU_CHOI / HUY — Từ chối hoặc đã hủy",
            description: "Trạng thái kết thúc khác — đơn không còn hiệu lực.",
          },
        ]}
      />
    </div>
  );
}

export default function LeavePoliciesTab() {
  return (
    <Tabs
      items={[
        { key: "types", label: "Loại nghỉ phép", children: <TypesPanel /> },
        { key: "targets", label: "Đối tượng nghỉ phép", children: <TargetsPanel /> },
        { key: "flow", label: "Quy trình duyệt", children: <ApprovalFlowPanel /> },
      ]}
    />
  );
}

import HomeIcon from "@mui/icons-material/Home";
import PeopleIcon from "@mui/icons-material/People";
import ApartmentIcon from "@mui/icons-material/Apartment";
import ClusterIcon from "@mui/icons-material/AccountTree";
import AutoGraphIcon from "@mui/icons-material/AutoGraph";
import AssessmentIcon from "@mui/icons-material/Assessment";
import RequestQuoteIcon from "@mui/icons-material/RequestQuote";
import PaidIcon from "@mui/icons-material/Paid";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import BeachAccessIcon from "@mui/icons-material/BeachAccess";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import FactCheckIcon from "@mui/icons-material/FactCheck";

// Menu được nhóm theo nghiệp vụ (không theo module kỹ thuật) để đúng thứ tự
// thao tác thực tế: Nhân sự -> Lương (P1) -> Đánh giá (P2) -> KPI (P3) ->
// Chấm công -> Nghỉ phép -> OT -> Bảng lương -> Báo cáo.
export const MenuConfig: Record<string, any[]> = {
  hr: [
    {
      text: "Trang chủ",
      icon: HomeIcon,
      path: "/dashboard/hr",
    },
    {
      text: "Quản lý nhân sự",
      icon: PeopleIcon,
      children: [
        { text: "Hồ sơ nhân viên", path: "/dashboard/hr/employees" },
        { text: "Phòng ban", path: "/dashboard/hr/departments" },
        { text: "Chức vụ và cấp bậc", path: "/dashboard/hr/levels" },
        { text: "Quyết định nhân sự", path: "/dashboard/hr/personnel-decisions" },
      ],
    },
    {
      text: "Quản lý lương vị trí (P1)",
      icon: ClusterIcon,
      children: [
        { text: "Nhập bậc lương vị trí", path: "/dashboard/hr/position-salary-bands" },
        { text: "Xem bảng bậc vị trí", path: "/dashboard/hr/position-salary-band-view" },
      ],
    },
    {
      text: "Quản lý đánh giá (P2)",
      icon: AutoGraphIcon,
      children: [
        { text: "Kỳ đánh giá", path: "/dashboard/hr/evaluation/periods" },
        { text: "Mẫu đánh giá", path: "/dashboard/hr/evaluation/templates" },
        { text: "Phiếu đánh giá", path: "/dashboard/hr/evaluation/forms" },
        { text: "Phản hồi kết quả", path: "/dashboard/hr/evaluation/feedback" },
      ],
    },
    {
      text: "Kết quả KPI (P3)",
      icon: AssessmentIcon,
      path: "/dashboard/hr/p3-kpi",
    },
    {
      text: "Quản lý chấm công",
      icon: AccessTimeIcon,
      children: [
        { text: "Cấu hình chấm công", path: "/dashboard/hr/attendance-config" },
        { text: "Bảng chấm công", path: "/dashboard/hr/attendances" },
      ],
    },
    {
      text: "Quản lý nghỉ phép",
      icon: BeachAccessIcon,
      children: [
        { text: "Đơn nghỉ phép", path: "/dashboard/hr/leave-management" },
        { text: "Ngày nghỉ lễ", path: "/dashboard/hr/holidays" },
      ],
    },
    {
      text: "Quản lý OT",
      icon: EventAvailableIcon,
      children: [{ text: "Đơn OT", path: "/dashboard/hr/ot" }],
    },
    {
      text: "Quản lý bảng lương",
      icon: RequestQuoteIcon,
      children: [
        { text: "Bảng lương", path: "/dashboard/hr/payroll-management" },
        { text: "Bảng kê thu nhập", path: "/dashboard/hr/income-summary" },
        { text: "Phụ cấp / trợ cấp", path: "/dashboard/hr/allowances" },
        { text: "Khấu trừ", path: "/dashboard/hr/deductions" },
        { text: "Thưởng", path: "/dashboard/hr/bonuses" },
        { text: "Phạt", path: "/dashboard/hr/punishments" },
        { text: "Xét đề xuất thưởng/phạt", path: "/dashboard/hr/reward-penalty-proposals" },
      ],
    },
  ],

  emp: [
    { text: "Trang chủ", icon: HomeIcon, path: "/dashboard/emp" },
    {
      text: "Cá nhân",
      icon: PeopleIcon,
      children: [{ text: "Thông tin cá nhân", path: "/dashboard/emp/profile" }],
    },
    {
      text: "Đánh giá của tôi (P2)",
      icon: AutoGraphIcon,
      children: [
        { text: "Phiếu đánh giá", path: "/dashboard/emp/evaluation/forms" },
        { text: "Phản hồi kết quả", path: "/dashboard/emp/evaluation/feedback" },
      ],
    },
    {
      text: "KPI của tôi (P3)",
      icon: AssessmentIcon,
      path: "/dashboard/emp/p3-kpi",
    },
    {
      text: "Chấm công",
      icon: AccessTimeIcon,
      children: [
        { text: "Chấm công", path: "/dashboard/emp/attendances" },
        { text: "Đăng ký OT", path: "/dashboard/emp/attendance-requests" },
      ],
    },
    {
      text: "Nghỉ phép",
      icon: BeachAccessIcon,
      path: "/dashboard/emp/leave",
    },
    {
      text: "Phiếu lương",
      icon: RequestQuoteIcon,
      children: [
        { text: "Bảng lương của tôi", path: "/dashboard/emp/payslips" },
        { text: "Bảng kê thu nhập", path: "/dashboard/emp/income-summary" },
      ],
    },
  ],

  manager: [
    { text: "Trang chủ", icon: HomeIcon, path: "/dashboard/manager" },
    {
      text: "Cá nhân của tôi",
      icon: PeopleIcon,
      children: [
        { text: "Chấm công của tôi", path: "/dashboard/manager/my-attendance" },
        { text: "Đăng ký OT", path: "/dashboard/manager/my-attendance-requests" },
        { text: "Đơn nghỉ của tôi", path: "/dashboard/manager/my-leave" },
        { text: "KPI của tôi", path: "/dashboard/manager/my-kpi" },
        { text: "Phiếu lương của tôi", path: "/dashboard/manager/payslips" },
        { text: "Bảng kê thu nhập của tôi", path: "/dashboard/manager/income-summary" },
      ],
    },
    {
      text: "Duyệt đánh giá (P2)",
      icon: AutoGraphIcon,
      children: [
        { text: "Phiếu đánh giá cần chấm", path: "/dashboard/manager/evaluation/forms" },
        { text: "Phản hồi kết quả", path: "/dashboard/manager/evaluation/feedback" },
      ],
    },
    {
      text: "Quản lý KPI (P3)",
      icon: AssessmentIcon,
      children: [
        { text: "Giao KPI cho nhân viên", path: "/dashboard/manager/p3-kpi-manage" },
        { text: "Chấm điểm cuối tháng", path: "/dashboard/manager/p3-evaluations" },
      ],
    },
    {
      text: "Quản lý phòng ban",
      icon: FactCheckIcon,
      children: [
        { text: "Chấm công phòng ban", path: "/dashboard/manager/attendances" },
        { text: "Duyệt nghỉ phép nhân viên", path: "/dashboard/manager/leave-approvals" },
        { text: "Đề xuất thưởng/phạt", path: "/dashboard/manager/reward-penalty-proposals" },
      ],
    },
  ],

  board: [
    { text: "Trang chủ", icon: HomeIcon, path: "/dashboard/board/p2-approvals" },
    {
      text: "Duyệt đánh giá (P2)",
      icon: AutoGraphIcon,
      children: [
        { text: "Phiếu đánh giá", path: "/dashboard/board/p2-approvals" },
        { text: "Phản hồi kết quả", path: "/dashboard/board/evaluation/feedback" },
      ],
    },
    {
      text: "Duyệt KPI (P3)",
      icon: AssessmentIcon,
      path: "/dashboard/board/p3-approvals",
    },
    {
      text: "Duyệt OT trưởng phòng",
      icon: EventAvailableIcon,
      path: "/dashboard/board/ot-approvals",
    },
    {
      text: "Duyệt nghỉ phép trưởng phòng",
      icon: BeachAccessIcon,
      path: "/dashboard/board/leave-approvals",
    },
    {
      text: "Duyệt thưởng/phạt",
      icon: PaidIcon,
      path: "/dashboard/board/reward-penalty-approvals",
    },
  ],

  admin: [
    { text: "Trang chủ", icon: HomeIcon, path: "/dashboard/admin" },
    {
      text: "Cơ cấu tổ chức",
      icon: ApartmentIcon,
      children: [
        { text: "Phòng ban", path: "/dashboard/admin/departments" },
        { text: "Chức vụ", path: "/dashboard/admin/positions" },
      ],
    },
    {
      text: "Cấu hình lương vị trí (P1)",
      icon: ClusterIcon,
      path: "/dashboard/admin/salary-config",
    },
    {
      text: "Cấu hình đánh giá (P2)",
      icon: AutoGraphIcon,
      children: [
        { text: "Danh mục tiêu chí", path: "/dashboard/admin/evaluation/criteria" },
        { text: "Khung năng lực", path: "/dashboard/admin/evaluation/frameworks" },
        { text: "Mẫu đánh giá", path: "/dashboard/hr/evaluation/templates" },
        { text: "Tạo mẫu đánh giá", path: "/dashboard/admin/evaluation/templates/new" },
      ],
    },
    {
      text: "Cấu hình KPI (P3)",
      icon: AssessmentIcon,
      path: "/dashboard/admin/p3-config",
    },
    {
      text: "Cấu hình chấm công",
      icon: AccessTimeIcon,
      path: "/dashboard/hr/attendance-config",
    },
    {
      text: "Cấu hình nghỉ phép",
      icon: BeachAccessIcon,
      children: [
        { text: "Loại nghỉ phép", path: "/dashboard/admin/leave-config" },
        { text: "Ngày nghỉ lễ", path: "/dashboard/admin/holidays" },
      ],
    },
    {
      text: "Cấu hình OT",
      icon: EventAvailableIcon,
      path: "/dashboard/admin/ot-config",
    },
    {
      text: "Cấu hình khoản lương",
      icon: PaidIcon,
      children: [
        { text: "Phụ cấp", path: "/dashboard/admin/allowances" },
        { text: "Khấu trừ", path: "/dashboard/admin/deductions" },
        { text: "Thưởng / Phạt", path: "/dashboard/admin/rewards-penalties" },
      ],
    },
  ],
};

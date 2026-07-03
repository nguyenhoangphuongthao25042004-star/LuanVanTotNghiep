import HomeIcon from "@mui/icons-material/Home";
import PeopleIcon from "@mui/icons-material/People";
import AutoGraphIcon from "@mui/icons-material/AutoGraph";;
import RequestQuoteIcon from "@mui/icons-material/RequestQuote";
import PaidIcon from "@mui/icons-material/Paid";
import {
  HomeOutlined,
  TeamOutlined,
  CalendarOutlined,
  SafetyCertificateOutlined,
  AuditOutlined,
  BarChartOutlined,
  DollarCircleOutlined,
} from "@ant-design/icons";
import {
  ApartmentOutlined,
  SolutionOutlined,
  ScheduleOutlined,
  ClusterOutlined,
} from "@ant-design/icons";

import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import FactCheckIcon from "@mui/icons-material/FactCheck";

export const MenuConfig: Record<string, any[]> = {
  hr: [
    {
      text: "Trang chủ",
      icon: HomeOutlined,
      path: "/dashboard/hr",
    },
    {
      text: "Quản trị nhân sự",
      icon: TeamOutlined,

      children: [
        {
          text: "Hồ sơ nhân viên",
          path: "/dashboard/hr/employees",
        },

        {
          text: "Quản lý phòng ban",
          path: "/dashboard/hr/departments",
        },

        {
          text: "Chức vụ và cấp bậc",
          path: "/dashboard/hr/levels",
        },
        {
          text: "Quyết định nhân sự",
          path: "/dashboard/hr/personnel-decisions",
        },
      ],
    },
    {
      text: "Chấm công & nghỉ phép",
      icon: CalendarOutlined,

      children: [
        {
          text: "Cấu hình chấm công",
          path: "/dashboard/hr/attendance-config",
        },
        {
          text: "Bảng công tháng",
          path: "/dashboard/hr/attendances",
        },
        {
          text: "Đơn từ giải trình chấm công",
          path: "/dashboard/hr/attendance-amendments",
        },
        {
          text: "Tăng ca (OT)",
          path: "/dashboard/hr/ot",
        },
        {
          text: "Ngày nghỉ lễ",
          path: "/dashboard/hr/holidays",
        },
        {
          text: "Quản lý nghỉ phép",
          path: "/dashboard/hr/leave",
        },
      ],
    },
    {
      text: "Đánh giá lương vị trí (P1)",
      icon: SafetyCertificateOutlined,

      children: [
        {
          text: "Nhập bậc lương vị trí",
          path: "/dashboard/hr/position-salary-bands",
        },
        {
          text: "Xem bảng bậc vị trí",
          path: "/dashboard/hr/position-salary-band-view",
        },
      ],
    },
    {
      text: "Quản trị năng lực (P2)",
      icon: AuditOutlined,

      children: [
        {
          text: "Kỳ đánh giá P2",
          path: "/dashboard/hr/p2-periods",
        },
      ],
    },
    {
      text: "Quản trị hiệu suất (P3)",
      icon: BarChartOutlined,

      children: [
        {
          text: "KPI P3 phòng ban",
          path: "/dashboard/hr/p3-kpi",
        },
      ],
    },
    {
      text: "Quản trị đãi ngộ & lương ",
      icon: DollarCircleOutlined,

      children: [
        {
          text: "Phụ cấp / trợ cấp",
          path: "/dashboard/hr/allowances",
        },
        {
          text: "Khấu trừ",
          path: "/dashboard/hr/deductions",
        },
        {
          text: "Thưởng",
          path: "/dashboard/hr/bonuses",
        },
        {
          text: "Phạt",
          path: "/dashboard/hr/punishments",
        },
        {
          text: "Xét đề xuất thưởng/phạt",
          path: "/dashboard/hr/reward-penalty-proposals",
        },
        {
          text: "Tổng hợp thu nhập",
          path: "/dashboard/hr/income-summary",
        },
        {
          text: "Bảng lương",
          path: "/dashboard/hr/salary",
        },
      ],
    },
    // {
    //   text: "Đánh giá",
    //   icon: PsychologyIcon,

    //   children: [
    //     {
    //       text: "KPI",
    //       path: "/dashboard/hr/kpi",
    //     },

    //     {
    //       text: "Năng lực",
    //       path: "/dashboard/hr/competencies",
    //     },
    //     {
    //       text: "Khung KPI P3",
    //       path: "/dashboard/hr/p3-kpi",
    //     },
    //     {
    //       text: "Xếp loại",
    //       path: "/dashboard/hr/ratings",
    //     },
    //   ],
    // },
  ],

  "nhân viên": [
    {
      text: "Trang chủ",
      icon: HomeIcon,
      path: "/dashboard/emp",
    },
    {
      text: "Cá nhân",
      icon: PeopleIcon,
      children: [
        {
          text: "Thông tin cá nhân",
          path: "/dashboard/emp/profile",
        },
        {
          text: "Phiếu lương",
          path: "/dashboard/emp/payslips",
        },
        {
          text: "Bảng kê thu nhập",
          path: "/dashboard/emp/income-summary",
        },
        {
          text: "KPI P3 của tôi",
          path: "/dashboard/emp/p3-kpi",
        },
      ],
    },
    {
      text: "Chấm công & nghỉ phép",
      icon: EventAvailableIcon,
      children: [
        {
          text: "Bảng chấm công",
          path: "/dashboard/emp/attendances",
        },
        {
          text: "Đơn OT / Bổ sung công",
          path: "/dashboard/emp/attendance-requests",
        },
        {
          text: "Nghỉ phép",
          path: "/dashboard/emp/leave",
        },
      ],
    },
  ],

  emp: [
    {
      text: "Trang chủ",
      icon: HomeIcon,
      path: "/dashboard/emp",
    },
    {
      text: "Cá nhân",
      icon: PeopleIcon,
      children: [
        {
          text: "Thông tin cá nhân",
          path: "/dashboard/emp/profile",
        },
        {
          text: "Phiếu lương tạm",
          path: "/dashboard/emp/payslips",
        },
        {
          text: "Phiếu lương chính thức",
          path: "/dashboard/emp/payslips-official",
        },
        {
          text: "Bảng kê thu nhập",
          path: "/dashboard/emp/income-summary",
        },
        {
          text: "KPI P3 của tôi",
          path: "/dashboard/emp/p3-kpi",
        },
      ],
    },
    {
      text: "Chấm công & nghỉ phép",
      icon: EventAvailableIcon,
      children: [
        {
          text: "Bảng chấm công",
          path: "/dashboard/emp/attendances",
        },
        {
          text: "Bảng công hằng ngày",
          path: "/dashboard/emp/my-attendance",
        },
        {
          text: "Đơn OT / Bổ sung công",
          path: "/dashboard/emp/attendance-requests",
        },
        {
          text: "Nghỉ phép",
          path: "/dashboard/emp/leave",
        },
      ],
    },
  ],

  "trưởng phòng": [
    {
      text: "Trang chủ",
      icon: HomeIcon,
      path: "/dashboard/manager",
    },
    {
      text: "Cá nhân của tôi",
      icon: PeopleIcon,
      children: [
        {
          text: "Bảng công của tôi",
          path: "/dashboard/manager/my-attendance",
        },
        {
          text: "Log chấm công của tôi",
          path: "/dashboard/manager/my-attendance-logs",
        },
        {
          text: "Đơn OT / bổ sung công",
          path: "/dashboard/manager/my-attendance-requests",
        },
        {
          text: "Đơn nghỉ của tôi",
          path: "/dashboard/manager/my-leave",
        },
        {
          text: "KPI của tôi",
          path: "/dashboard/manager/my-kpi",
        },
        {
          text: "Bảng lương của tôi",
          path: "/dashboard/manager/payslips",
        },
        {
          text: "Bảng kê thu nhập của tôi",
          path: "/dashboard/manager/income-summary",
        },
      ],
    },
    {
      text: "Quản lý phòng ban",
      icon: FactCheckIcon,
      children: [
        {
          text: "Chấm công phòng ban",
          path: "/dashboard/manager/attendances",
        },
        {
          text: "Duyệt nghỉ phép nhân viên",
          path: "/dashboard/manager/leave-approvals",
        },
        {
          text: "Đề xuất thưởng/phạt",
          path: "/dashboard/manager/reward-penalty-proposals",
        },
      ],
    },
    {
      text: "Đánh giá",
      icon: AutoGraphIcon,
      children: [
        {
          text: "Đánh giá P2",
          path: "/dashboard/manager/p2-evaluations",
        },
        {
          text: "Xem đánh giá P2",
          path: "/dashboard/manager/p2-view",
        },
        {
          text: "Đánh giá P3",
          path: "/dashboard/manager/p3-evaluations",
        },
      ],
    },
  ],

  manager: [
    {
      text: "Trang chủ",
      icon: HomeIcon,
      path: "/dashboard/manager",
    },
    {
      text: "Cá nhân của tôi",
      icon: PeopleIcon,
      children: [
        {
          text: "Bảng công của tôi",
          path: "/dashboard/manager/my-attendance",
        },
        {
          text: "Log chấm công của tôi",
          path: "/dashboard/manager/my-attendance-logs",
        },
        {
          text: "Đơn OT / bổ sung công",
          path: "/dashboard/manager/my-attendance-requests",
        },
        {
          text: "Đơn nghỉ của tôi",
          path: "/dashboard/manager/my-leave",
        },
        {
          text: "KPI của tôi",
          path: "/dashboard/manager/my-kpi",
        },
        {
          text: "Bảng lương của tôi",
          path: "/dashboard/manager/payslips",
        },
        {
          text: "Bảng kê thu nhập của tôi",
          path: "/dashboard/manager/income-summary",
        },
      ],
    },
    {
      text: "Quản lý phòng ban",
      icon: FactCheckIcon,
      children: [
        {
          text: "Chấm công phòng ban",
          path: "/dashboard/manager/attendances",
        },
        {
          text: "Duyệt nghỉ phép nhân viên",
          path: "/dashboard/manager/leave-approvals",
        },
        {
          text: "Đề xuất thưởng/phạt",
          path: "/dashboard/manager/reward-penalty-proposals",
        },
      ],
    },
    {
      text: "Đánh giá",
      icon: AutoGraphIcon,
      children: [
        {
          text: "Đánh giá P2",
          path: "/dashboard/manager/p2-evaluations",
        },
        {
          text: "Xem đánh giá P2",
          path: "/dashboard/manager/p2-view",
        },
        {
          text: "Đánh giá P3",
          path: "/dashboard/manager/p3-evaluations",
        },
      ],
    },
  ],

  "giám đốc": [
    {
      text: "Duyệt P2",
      icon: FactCheckIcon,
      path: "/dashboard/board/p2-approvals",
    },
    {
      text: "Duyệt P3",
      icon: AutoGraphIcon,
      path: "/dashboard/board/p3-approvals",
    },
    {
      text: "Duyệt OT trưởng phòng",
      icon: EventAvailableIcon,
      path: "/dashboard/board/ot-approvals",
    },
    {
      text: "Duyệt nghỉ phép trưởng phòng",
      icon: CalendarOutlined,
      path: "/dashboard/board/leave-approvals",
    },
    {
      text: "Duyệt bảng lương",
      icon: RequestQuoteIcon,
      path: "/dashboard/board/payroll-approvals",
    },
    {
      text: "Duyệt thưởng/phạt",
      icon: PaidIcon,
      path: "/dashboard/board/reward-penalty-approvals",
    },
  ],

  board: [
    {
      text: "Duyệt P2",
      icon: FactCheckIcon,
      path: "/dashboard/board/p2-approvals",
    },
    {
      text: "Duyệt P3",
      icon: AutoGraphIcon,
      path: "/dashboard/board/p3-approvals",
    },
    {
      text: "Duyệt OT trưởng phòng",
      icon: EventAvailableIcon,
      path: "/dashboard/board/ot-approvals",
    },
    {
      text: "Duyệt nghỉ phép trưởng phòng",
      icon: CalendarOutlined,
      path: "/dashboard/board/leave-approvals",
    },
    {
      text: "Duyệt bảng lương",
      icon: RequestQuoteIcon,
      path: "/dashboard/board/payroll-approvals",
    },
    {
      text: "Duyệt thưởng/phạt",
      icon: PaidIcon,
      path: "/dashboard/board/reward-penalty-approvals",
    },
  ],

  admin: [
    {
      text: "Trang chủ",
      icon: HomeOutlined,
      path: "/dashboard/admin",
    },

    {
      text: "Cơ cấu tổ chức",
      icon: ApartmentOutlined,

      children: [
        {
          text: "Phòng ban",
          path: "/dashboard/admin/departments",
        },

        {
          text: "Chức vụ",
          path: "/dashboard/admin/positions",
        },

        // {
        //   text: "Cấp bậc",
        //   path: "/dashboard/admin/levels",
        // },
      ],
    },
    {
      text: "Cấu hình P1",
      icon: ClusterOutlined,

      children: [
        {
          text: "Bậc lương P1",
          path: "/dashboard/admin/salary-config",
        },
      ],
    },
    {
      text: "Cấu hình P2",
      icon: SolutionOutlined,

      children: [
        {
          text: "Cấu hình P2",
          path: "/dashboard/admin/p2-config",
        },
      ],
    },
    {
      text: "Cấu hình P3",
      icon: BarChartOutlined,

      children: [
        {
          text: "Cấu hình P3",
          path: "/dashboard/admin/p3-config",
        },
      ],
    },
    {
      text: "Cấu hình khoản lương",
      icon: DollarCircleOutlined,

      children: [
        {
          text: "Phụ cấp",
          path: "/dashboard/admin/allowances",
        },

        {
          text: "Khấu trừ",
          path: "/dashboard/admin/deductions",
        },
        {
          text: "Thưởng / Phạt",
          path: "/dashboard/admin/rewards-penalties",
        },
      ],
    },

    {
      text: "Chấm công & nghỉ phép",
      icon: ScheduleOutlined,

      children: [
        {
          text: "Nghỉ phép",
          path: "/dashboard/admin/leave-config",
        },
        {
          text: "Ngày nghỉ lễ",
          path: "/dashboard/admin/holidays",
        },
        {
          text: "OT",
          path: "/dashboard/admin/ot-config",
        },
      ],
    },

    {
      text: "Quyền hệ thống",
      icon: SafetyCertificateOutlined,

      children: [
        {
          text: "Vai trò",
          path: "/dashboard/admin/vaitros",
        },

        {
          text: "Phân quyền",
          path: "/dashboard/admin/permissions",
        },
      ],
    },
  ],
};

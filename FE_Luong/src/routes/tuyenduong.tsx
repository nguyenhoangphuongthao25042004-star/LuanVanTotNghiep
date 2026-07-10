import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import Login from "../pages/login/dangnhap";
import ProtectedRoute from "./tuyenbaove";
import HRDashboard from "../pages/hr/bangdieukhiennhansu";
import MainLayout from "../layout/bocucchinh";
import HoSoNhanVien from "../pages/hr/hosonhanvien";
import ThietLapKhauTru from "../pages/admin/thietlapkhautru";
import HoSoChitiet from "../pages/hr/nhanvienchitiet";
import ADTrangChu from "../pages/admin/trangchu";
import QuanLyPhongBan from "../pages/admin/phongban";
import ThietLapPhuCap from "../pages/admin/thietlapphucap";
import ThietLapThuongPhat from "../pages/admin/thietlapthuongphat";
import ThietLapNghiPhep from "../pages/admin/thietlapnghiphep";
import ThietLapNgayNghiLe from "../pages/admin/thietlapngaynghile";
import ThietLapOT from "../pages/admin/thietlapot";
import QuanLyPhongBanHR from "../pages/hr/chitietphongban";
import ChucVuCapBacHR from "../pages/hr/chucvucapbac";
import AttendanceManagementPage from "../pages/hr/attendance/AttendanceManagementPage";
import HRChamCongConfigPage from "../pages/hr/cauhinhchamcong";
import QuanLyChucVu from "../pages/admin/chucVu";
import PayrollManagementPage from "../pages/hr/payroll/PayrollManagementPage";
import HRIncomeSummaryPage from "../pages/hr/tonghopthunhap";
import HRPhuCapPage from "../pages/hr/phucap";
import HRKhauTruPage from "../pages/hr/khautru";
import HROTPage from "../pages/hr/ot";
import LeaveManagementPage from "../pages/hr/leave/LeaveManagementPage";
import HRNgayNghiLePage from "../pages/hr/ngaynghile";
import HRThuongPage from "../pages/hr/thuong";
import HRPhatPage from "../pages/hr/phat";
import HRBacLuongViTri from "../pages/hr/bacluongvitri";
import HRXemBacLuongP1 from "../pages/hr/xembacluongp1";
import HRPersonnelDecisionPage from "../pages/hr/quyetdinhnhansu";
import CauHinhLuongDanhGia from "../pages/admin/cauhinhluongdanhgia";
import EmployeeDashboard from "../pages/employee/bangdieukhiennhanvien";
import EmployeeLeavePage from "../pages/employee/nghiphep";
import EmployeeProfilePage from "../pages/employee/hosocanhan";
import EmployeeAttendanceHubPage from "../pages/employee/attendance/EmployeeAttendanceHubPage";
import EmployeePayslipPage from "../pages/employee/phieuluong";
import EmployeeIncomeSummaryPage from "../pages/employee/tonghopthunhap";
import EmployeeP3KpiPage from "../pages/employee/p3kpi";
import EmployeeAttendanceRequestPage from "../pages/employee/donchamcong";
import ManagerDashboard from "../pages/manager/bangdieukhienquanly";
import ManagerAttendancePage from "../pages/manager/bangchamcong";
import ManagerLeaveApprovalPage from "../pages/manager/nghiphepduyet";
import AdminP3ConfigPage from "../pages/admin/thietlapp3";
import HRP3KpiPage from "../pages/hr/p3khungkpi";
import P3ListPage from "../pages/manager/p3/P3ListPage";
import P3WizardPage from "../pages/manager/p3/P3WizardPage";
import ManagerP3EvaluationPage from "../pages/manager/p3danhgia";
import BoardP3ApprovalPage from "../pages/board/p3duyet";
import BoardOtApprovalPage from "../pages/board/otduyet";
import {
  BoardRewardProposalApprovalPage,
  HRRewardProposalReviewPage,
  ManagerRewardProposalPage,
} from "../pages/shared/dexuatthuongphat";
import EmployeeAllowancePage from "../pages/employee/tonghopthunhap";
import TemplateListPage from "../pages/hr/evaluation/TemplateListPage";
import TemplateDetailPage from "../pages/hr/evaluation/TemplateDetailPage";
import TemplateCreatePage from "../pages/admin/evaluation/TemplateCreatePage";
import PeriodListPage from "../pages/hr/evaluation/PeriodListPage";
import PeriodDetailPage from "../pages/hr/evaluation/PeriodDetailPage";
import PeriodWizardPage from "../pages/hr/evaluation/PeriodWizardPage";
import FormListPage from "../pages/hr/evaluation/FormListPage";
import FormDetailPage from "../pages/hr/evaluation/FormDetailPage";
import FeedbackListPage from "../pages/hr/evaluation/FeedbackListPage";
import FeedbackDetailPage from "../pages/hr/evaluation/FeedbackDetailPage";
import FrameworkListPage from "../pages/admin/evaluation/FrameworkListPage";
import CriteriaListPage from "../pages/admin/evaluation/CriteriaListPage";


export default function AppRoutes() {
  return (
    <Routes>
      {/* Auth */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />

      {/* Dashboard */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      > 

        <Route
          path="hr"
          element={
            <ProtectedRoute allowedRoles={["hr"]}>
              <Outlet />
            </ProtectedRoute>
          }
        >
            <Route index element={<HRDashboard />} />
            <Route path="employees" element={<HoSoNhanVien />} />
            <Route path="employees/:id" element={<HoSoChitiet />} />
            <Route path="salary-data" element={<Navigate to="/dashboard/hr/payroll-management" replace />} />
            <Route path="departments" element={<QuanLyPhongBanHR />} />
            <Route path="levels" element={<ChucVuCapBacHR />} />
            <Route path="personnel-decisions" element={<HRPersonnelDecisionPage />} />
            <Route  path="attendances" element={<AttendanceManagementPage />} />
            <Route  path="attendance-config" element={<HRChamCongConfigPage />} />
            <Route  path="attendance-periods" element={<Navigate to="/dashboard/hr/attendances" replace />} />
            <Route  path="attendance-days" element={<Navigate to="/dashboard/hr/attendances" replace />} />
            <Route  path="attendance-amendments" element={<Navigate to="/dashboard/hr/attendances" replace />} />
            <Route  path="salary" element={<Navigate to="/dashboard/hr/payroll-management" replace />} />
            <Route  path="salary-feedbacks" element={<Navigate to="/dashboard/hr/payroll-management" replace />} />
            <Route  path="payroll-management" element={<PayrollManagementPage />} />
            <Route path="income-summary" element={<HRIncomeSummaryPage />} />
            <Route path="allowances" element={<HRPhuCapPage />} />
            <Route path="deductions" element={<HRKhauTruPage />} />
            <Route path="ot" element={<HROTPage />} />
            <Route path="leave" element={<Navigate to="/dashboard/hr/leave-management" replace />} />
            <Route path="leave-management" element={<LeaveManagementPage />} />
            <Route path="holidays" element={<HRNgayNghiLePage />} />
            <Route path="bonuses" element={<HRThuongPage />} />
            <Route path="punishments" element={<HRPhatPage />} />
            <Route path="reward-penalty-proposals" element={<HRRewardProposalReviewPage />} />
            <Route path="position-salary-bands" element={<HRBacLuongViTri />} />
            <Route path="position-salary-band-view" element={<HRXemBacLuongP1 />} />
            <Route path="p3-kpi" element={<HRP3KpiPage />} />

            {/* Employee Evaluation module (new, approved contract) */}
            <Route path="evaluation/templates" element={<TemplateListPage />} />
            <Route path="evaluation/templates/:id" element={<TemplateDetailPage />} />
            <Route path="evaluation/periods" element={<PeriodListPage />} />
            <Route path="evaluation/periods/new" element={<PeriodWizardPage />} />
            <Route path="evaluation/periods/:id" element={<PeriodDetailPage />} />
            <Route path="evaluation/forms" element={<FormListPage />} />
            <Route path="evaluation/forms/:id" element={<FormDetailPage />} />
            <Route path="evaluation/feedback" element={<FeedbackListPage />} />
            <Route path="evaluation/feedback/:id" element={<FeedbackDetailPage />} />
        </Route>



       <Route
        path="admin"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <Outlet />
          </ProtectedRoute>
        }
       >
        <Route  index element={<ADTrangChu />} />
        <Route  path="deductions" element={<ThietLapKhauTru />} />
        <Route  path="rewards-penalties" element={<ThietLapThuongPhat />} />
        <Route  path="leave-config" element={<ThietLapNghiPhep />} />
        <Route  path="holidays" element={<ThietLapNgayNghiLe />} />
        <Route  path="ot-config" element={<ThietLapOT />} />
        <Route  path="departments" element={<QuanLyPhongBan />} />
        <Route  path="allowances" element={<ThietLapPhuCap />} />
        <Route  path="salary-config" element={<CauHinhLuongDanhGia />} />
        <Route  path="positions" element={<QuanLyChucVu />} />
        <Route  path="p3-config" element={<AdminP3ConfigPage />} />

        {/* Employee Evaluation module (new, approved contract) */}
        <Route path="evaluation/templates/new" element={<TemplateCreatePage />} />
        <Route path="evaluation/frameworks" element={<FrameworkListPage />} />
        <Route path="evaluation/criteria" element={<CriteriaListPage />} />
       </Route>


        <Route
          path="emp"
          element={
            <ProtectedRoute allowedRoles={["emp"]}>
              <Outlet />
            </ProtectedRoute>
          }
        >
          <Route index element={<EmployeeDashboard />} />
          <Route path="profile" element={<EmployeeProfilePage />} />
          <Route path="leave" element={<EmployeeLeavePage />} />
          <Route path="attendances" element={<EmployeeAttendanceHubPage />} />
          <Route path="attendance-requests" element={<EmployeeAttendanceRequestPage />} />
          <Route path="payslips" element={<EmployeePayslipPage />} />
          <Route path="income-summary" element={<EmployeeAllowancePage />} />
          <Route path="p3-kpi" element={<EmployeeP3KpiPage />} />
          <Route path="my-attendance" element={<EmployeeAttendanceHubPage />} />

          {/* Employee Evaluation module (new, approved contract) */}
          <Route path="evaluation/forms" element={<FormListPage />} />
          <Route path="evaluation/forms/:id" element={<FormDetailPage />} />
          <Route path="evaluation/feedback" element={<FeedbackListPage />} />
          <Route path="evaluation/feedback/:id" element={<FeedbackDetailPage />} />
        </Route>

        <Route
          path="manager"
          element={
            <ProtectedRoute allowedRoles={["manager"]}>
              <Outlet />
            </ProtectedRoute>
          }
        >
          <Route index element={<ManagerDashboard />} />
          <Route path="attendances" element={<ManagerAttendancePage />} />
          <Route path="leave-approvals" element={<ManagerLeaveApprovalPage />} />
          <Route path="my-attendance" element={<EmployeeAttendanceHubPage />} />
          <Route path="my-attendance-logs" element={<EmployeeAttendanceHubPage />} />
          <Route path="my-attendance-requests" element={<EmployeeAttendanceRequestPage />} />
          <Route path="my-leave" element={<EmployeeLeavePage />} />
          <Route path="my-kpi" element={<EmployeeP3KpiPage />} />
          <Route path="payslips" element={<EmployeePayslipPage />} />
          <Route path="income-summary" element={<EmployeeIncomeSummaryPage />} />
          <Route path="p3-kpi-manage" element={<P3ListPage />} />
          <Route path="p3-kpi-manage/new" element={<P3WizardPage />} />
          <Route path="p3-evaluations" element={<ManagerP3EvaluationPage />} />
          <Route path="reward-penalty-proposals" element={<ManagerRewardProposalPage />} />

          {/* Employee Evaluation module (new, approved contract) */}
          <Route path="evaluation/forms" element={<FormListPage />} />
          <Route path="evaluation/forms/:id" element={<FormDetailPage />} />
          <Route path="evaluation/feedback" element={<FeedbackListPage />} />
          <Route path="evaluation/feedback/:id" element={<FeedbackDetailPage />} />
        </Route>

        <Route
          path="board"
          element={
            <ProtectedRoute allowedRoles={["board"]}>
              <Outlet />
            </ProtectedRoute>
          }
        >
          <Route index element={<FormListPage />} />
          <Route path="p2-approvals" element={<FormListPage />} />
          <Route path="p3-approvals" element={<BoardP3ApprovalPage />} />
          <Route path="ot-approvals" element={<BoardOtApprovalPage />} />
          <Route path="leave-approvals" element={<ManagerLeaveApprovalPage />} />
          <Route path="reward-penalty-approvals" element={<BoardRewardProposalApprovalPage />} />

          {/* Employee Evaluation module (new, approved contract) */}
          <Route path="evaluation/forms" element={<FormListPage />} />
          <Route path="evaluation/forms/:id" element={<FormDetailPage />} />
          <Route path="evaluation/feedback" element={<FeedbackListPage />} />
          <Route path="evaluation/feedback/:id" element={<FeedbackDetailPage />} />
        </Route>
      </Route>
    </Routes>
  );
}

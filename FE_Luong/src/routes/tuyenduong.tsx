import { Routes, Route, Navigate } from "react-router-dom";
import Login from "../pages/login/dangnhap";
import ProtectedRoute from "./tuyenbaove";
import HRDashboard from "../pages/hr/bangdieukhiennhansu";
import MainLayout from "../layout/bocucchinh";
import HoSoNhanVien from "../pages/hr/hosonhanvien";
import ThietLapKhauTru from "../pages/admin/thietlapkhautru";
import HoSoChitiet from "../pages/hr/nhanvienchitiet";
import ADTrangChu from "../pages/admin/trangchu";
import QuanLyPhongBan from "../pages/admin/phongban";
import CauHinhKPI from "../pages/admin/thietlapKPI";
import ThietLapPhuCap from "../pages/admin/thietlapphucap";
import ThietLapThuongPhat from "../pages/admin/thietlapthuongphat";
import ThietLapNghiPhep from "../pages/admin/thietlapnghiphep";
import ThietLapNgayNghiLe from "../pages/admin/thietlapngaynghile";
import ThietLapOT from "../pages/admin/thietlapot";
import QuanLyPhongBanHR from "../pages/hr/chitietphongban";
import ChucVuCapBacHR from "../pages/hr/chucvucapbac";
import DanhGiaNangLucHR from "../pages/hr/danhgianangluc";
import KPIHRDashboard from "../pages/hr/kpi";
import BangChamCongHR from "../pages/hr/bangchamcong";
import HRChamCongConfigPage from "../pages/hr/cauhinhchamcong";
import HRBoSungCongPage from "../pages/hr/bosungcong";
import QuanLyChucVu from "../pages/admin/chucVu";
import BangLuong from "../pages/hr/bangLuong";
import HRPayrollFeedbackPage from "../pages/hr/phanhoiluong";
import HRIncomeSummaryPage from "../pages/hr/tonghopthunhap";
import HRPhuCapPage from "../pages/hr/phucap";
import HRKhauTruPage from "../pages/hr/khautru";
import HROTPage from "../pages/hr/ot";
import HRNghiPhepPage from "../pages/hr/nghiphep";
import HRNgayNghiLePage from "../pages/hr/ngaynghile";
import HRThuongPage from "../pages/hr/thuong";
import HRPhatPage from "../pages/hr/phat";
import HRBacLuongViTri from "../pages/hr/bacluongvitri";
import HRXemBacLuongP1 from "../pages/hr/xembacluongp1";
import HRPersonnelDecisionPage from "../pages/hr/quyetdinhnhansu";
import HRP2EvaluationPeriodsPage from "../pages/hr/p2kydanhgia";
import CauHinhLuongDanhGia from "../pages/admin/cauhinhluongdanhgia";
import EmployeeDashboard from "../pages/employee/bangdieukhiennhanvien";
import EmployeeLeavePage from "../pages/employee/nghiphep";
import EmployeeProfilePage from "../pages/employee/hosocanhan";
import EmployeeAttendancePage from "../pages/employee/bangchamcong";
import EmployeePayslipPage from "../pages/employee/phieuluong";
import EmployeeIncomeSummaryPage from "../pages/employee/tonghopthunhap";
import EmployeeP3KpiPage from "../pages/employee/p3kpi";
import EmployeeAttendanceRequestPage from "../pages/employee/donchamcong";
import ManagerDashboard from "../pages/manager/bangdieukhienquanly";
import ManagerAttendancePage from "../pages/manager/bangchamcong";
import ManagerLeaveApprovalPage from "../pages/manager/nghiphepduyet";
import BoardP2ApprovalPage from "../pages/board/p2duyet";
import ThietLapP2 from "../pages/admin/thietlapp2";
import ManagerP2EvaluationPage from "../pages/manager/p2danhgia";
import ManagerP2ViewPage from "../pages/manager/p2xem";
import AdminP3ConfigPage from "../pages/admin/thietlapp3";
import HRP3KpiPage from "../pages/hr/p3khungkpi";
import ManagerP3EvaluationPage from "../pages/manager/p3danhgia";
import BoardP3ApprovalPage from "../pages/board/p3duyet";
import BoardOtApprovalPage from "../pages/board/otduyet";
import BoardPayrollApprovalPage from "../pages/board/bangluongduyet";
import {
  BoardRewardProposalApprovalPage,
  HRRewardProposalReviewPage,
  ManagerRewardProposalPage,
} from "../pages/shared/dexuatthuongphat";
import AttendanceLogPage from "../pages/employee/ccongngay";
import OfficialPayslipPage from "../pages/employee/phieuluongdacongbo";
import EmployeeAllowancePage from "../pages/employee/tonghopthunhap";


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

        <Route path="hr">
            <Route index element={<HRDashboard />} />
            <Route path="employees" element={<HoSoNhanVien />} />
            <Route path="employees/:id" element={<HoSoChitiet />} />
            <Route path="salary-data" element={<Navigate to="/dashboard/hr/salary" replace />} />
            <Route path="departments" element={<QuanLyPhongBanHR />} />
            <Route path="competencies" element={<DanhGiaNangLucHR />} />
            <Route path="levels" element={<ChucVuCapBacHR />} />
            <Route path="personnel-decisions" element={<HRPersonnelDecisionPage />} />
            <Route path="kpi" element={<KPIHRDashboard />} />
            <Route  path="attendances" element={<BangChamCongHR />} />
            <Route  path="attendance-config" element={<HRChamCongConfigPage />} />
            <Route  path="attendance-periods" element={<Navigate to="/dashboard/hr/attendances" replace />} />
            <Route  path="attendance-days" element={<Navigate to="/dashboard/hr/attendances" replace />} />
            <Route  path="attendance-amendments" element={<HRBoSungCongPage />} />
            <Route  path="salary" element={<BangLuong />} />
            <Route  path="salary-feedbacks" element={<HRPayrollFeedbackPage />} />
            <Route path="income-summary" element={<HRIncomeSummaryPage />} />
            <Route path="allowances" element={<HRPhuCapPage />} />
            <Route path="deductions" element={<HRKhauTruPage />} />
            <Route path="ot" element={<HROTPage />} />
            <Route path="leave" element={<HRNghiPhepPage />} />
            <Route path="holidays" element={<HRNgayNghiLePage />} />
            <Route path="bonuses" element={<HRThuongPage />} />
            <Route path="punishments" element={<HRPhatPage />} />
            <Route path="reward-penalty-proposals" element={<HRRewardProposalReviewPage />} />
            <Route path="position-salary-bands" element={<HRBacLuongViTri />} />
            <Route path="position-salary-band-view" element={<HRXemBacLuongP1 />} />
            <Route path="p2-periods" element={<HRP2EvaluationPeriodsPage />} />
            <Route path="p2-approvals" element={<BoardP2ApprovalPage />} />
            <Route path="p3-kpi" element={<HRP3KpiPage />} />
        </Route>



       <Route path="admin">
        <Route  index element={<ADTrangChu />} />
        <Route  path="deductions" element={<ThietLapKhauTru />} />
        <Route  path="rewards-penalties" element={<ThietLapThuongPhat />} />
        <Route  path="leave-config" element={<ThietLapNghiPhep />} />
        <Route  path="holidays" element={<ThietLapNgayNghiLe />} />
        <Route  path="ot-config" element={<ThietLapOT />} />
        <Route  path="departments" element={<QuanLyPhongBan />} />
        <Route  path="kpi" element={<CauHinhKPI />} />
        <Route  path="allowances" element={<ThietLapPhuCap />} />
        <Route  path="salary-config" element={<CauHinhLuongDanhGia />} />
        <Route  path="positions" element={<QuanLyChucVu />} />
        <Route  path="p2-config" element={<ThietLapP2 />} />
        <Route  path="p3-config" element={<AdminP3ConfigPage />} />
       </Route>


        <Route path="emp">
          <Route index element={<EmployeeDashboard />} />
          <Route path="profile" element={<EmployeeProfilePage />} />
          <Route path="leave" element={<EmployeeLeavePage />} />
          <Route path="attendances" element={<EmployeeAttendancePage />} />
          <Route path="attendance-requests" element={<EmployeeAttendanceRequestPage />} />
          <Route path="payslips" element={<EmployeePayslipPage />} />
          <Route path="income-summary" element={<EmployeeAllowancePage />} />
          <Route path="p3-kpi" element={<EmployeeP3KpiPage />} />
          <Route path="my-attendance" element={<AttendanceLogPage  />} />
          <Route path="payslips-official" element={<OfficialPayslipPage />} />
        </Route>

        <Route path="manager">
          <Route index element={<ManagerDashboard />} />
          <Route path="attendances" element={<ManagerAttendancePage />} />
          <Route path="leave-approvals" element={<ManagerLeaveApprovalPage />} />
          <Route path="my-attendance" element={<EmployeeAttendancePage key="manager-attendance-days" initialTab="days" />} />
          <Route path="my-attendance-logs" element={<EmployeeAttendancePage key="manager-attendance-logs" initialTab="logs" />} />
          <Route path="my-attendance-requests" element={<EmployeeAttendanceRequestPage />} />
          <Route path="my-leave" element={<EmployeeLeavePage />} />
          <Route path="my-kpi" element={<EmployeeP3KpiPage />} />
          <Route path="payslips" element={<EmployeePayslipPage />} />
          <Route path="income-summary" element={<EmployeeIncomeSummaryPage />} />
          <Route path="p2-evaluations" element={<ManagerP2EvaluationPage />} />
          <Route path="p2-view" element={<ManagerP2ViewPage />} />
          <Route path="p3-evaluations" element={<ManagerP3EvaluationPage />} />
          <Route path="reward-penalty-proposals" element={<ManagerRewardProposalPage />} />
        </Route>

        <Route path="board">
          <Route index element={<BoardP2ApprovalPage />} />
          <Route path="p2-approvals" element={<BoardP2ApprovalPage />} />
          <Route path="p3-approvals" element={<BoardP3ApprovalPage />} />
          <Route path="ot-approvals" element={<BoardOtApprovalPage />} />
          <Route path="leave-approvals" element={<ManagerLeaveApprovalPage />} />
          <Route path="payroll-approvals" element={<BoardPayrollApprovalPage />} />
          <Route path="reward-penalty-approvals" element={<BoardRewardProposalApprovalPage />} />
        </Route>
      </Route>
    </Routes>
  );
}

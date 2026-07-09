import dayjs from "dayjs";
import { dashboardRepository } from "../repositories/dashboardRepository";

const PROBATION_WINDOW_DAYS = 60;
const CHART_MONTHS = 6;
const KPI_PERIODS_BACK = 2;

const getSummary = async (query: any) => {
  const year = query?.nam ? Number(query.nam) : dayjs().year();

  const [
    hrOverview,
    attendance,
    leave,
    evaluation,
    payroll,
    employeesByDepartment,
    attendanceByMonth,
    leaveByMonth,
    payrollCostByMonth,
    kpiAverageByDepartment,
  ] = await Promise.all([
    dashboardRepository.getEmployeeOverviewData(PROBATION_WINDOW_DAYS),
    dashboardRepository.getAttendanceOverviewData(),
    dashboardRepository.getLeaveOverviewData(year),
    dashboardRepository.getEvaluationOverviewData(),
    dashboardRepository.getPayrollOverviewData(),
    dashboardRepository.getEmployeesByDepartmentChart(),
    dashboardRepository.getAttendanceByMonthChart(CHART_MONTHS),
    dashboardRepository.getLeaveByMonthChart(CHART_MONTHS),
    dashboardRepository.getPayrollCostByMonthChart(CHART_MONTHS),
    dashboardRepository.getKpiAverageByDepartmentChart(KPI_PERIODS_BACK),
  ]);

  return {
    hrOverview,
    attendance,
    leave: { ...leave, year },
    evaluation,
    payroll,
    charts: {
      employeesByDepartment,
      attendanceByMonth,
      leaveByMonth,
      payrollCostByMonth,
      kpiAverageByDepartment,
    },
  };
};

export const dashboardService = {
  getSummary,
};

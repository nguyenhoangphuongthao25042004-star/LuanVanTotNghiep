import API from "./api";

const getDashboardSummary = (params?: { nam?: number }) =>
  API.get("/hr/dashboard/summary", { params });

export { getDashboardSummary };

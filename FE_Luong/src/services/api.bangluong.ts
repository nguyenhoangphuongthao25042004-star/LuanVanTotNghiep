import API from "./api";

const listPeriods = (params?: any) => API.get("/bang-luong/ky-luong", { params });
const createPeriod = (payload: any) => API.post("/bang-luong/ky-luong", payload);
const getPeriodDetail = (id: string, params?: any) => API.get(`/bang-luong/ky-luong/${id}`, { params });
const generatePayroll = (id: string, payload?: any) => API.post(`/bang-luong/ky-luong/${id}/sinh-bang-luong`, payload || {});
const sendTemporaryPayslips = (id: string) => API.post(`/bang-luong/ky-luong/${id}/gui-phieu-tam`);
const submitPeriod = (id: string) => API.post(`/bang-luong/ky-luong/${id}/gui-duyet`);
const approvePeriod = (id: string) => API.post(`/bang-luong/ky-luong/${id}/duyet`);
const rejectPeriod = (id: string, payload: any) => API.post(`/bang-luong/ky-luong/${id}/tu-choi`, payload);
const publishPeriod = (id: string) => API.post(`/bang-luong/ky-luong/${id}/cong-bo`);
const lockPeriod = (id: string) => API.post(`/bang-luong/ky-luong/${id}/khoa`);
const listPayslips = (params?: any) => API.get("/bang-luong/phieu-luong", { params });
const listMyPayslips = (params?: any) => API.get("/bang-luong/me", { params });
const feedbackPayslip = (id: string, payload: any) => API.post(`/bang-luong/phieu-luong/${id}/phan-hoi`, payload);
const listSalaryFeedbacks = (params?: any) => API.get("/bang-luong/phan-hoi-luong", { params });
const resolveSalaryFeedback = (id: string, payload: any) => API.post(`/bang-luong/phan-hoi-luong/${id}/xu-ly`, payload);

export const PayrollAPI = {
  listPeriods,
  createPeriod,
  getPeriodDetail,
  generatePayroll,
  sendTemporaryPayslips,
  submitPeriod,
  approvePeriod,
  rejectPeriod,
  publishPeriod,
  lockPeriod,
  listPayslips,
  listMyPayslips,
  feedbackPayslip,
  listSalaryFeedbacks,
  resolveSalaryFeedback,
};

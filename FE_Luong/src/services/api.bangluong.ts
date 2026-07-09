import API from "./api";

const listPeriods = (params?: any) => API.get("/bang-luong/ky-luong", { params });
const createPeriod = (payload: any) => API.post("/bang-luong/ky-luong", payload);
const getPeriodDetail = (id: string, params?: any) => API.get(`/bang-luong/ky-luong/${id}`, { params });
const generatePayroll = (id: string, payload?: any) => API.post(`/bang-luong/ky-luong/${id}/sinh-bang-luong`, payload || {});
const sendTemporaryPayslips = (id: string) => API.post(`/bang-luong/ky-luong/${id}/gui-phieu-tam`);
const lockPeriod = (id: string) => API.post(`/bang-luong/ky-luong/${id}/khoa`);
const listPayslips = (params?: any) => API.get("/bang-luong/phieu-luong", { params });
const listMyPayslips = (params?: any) => API.get("/bang-luong/me", { params });
const feedbackPayslip = (id: string, payload: any) => API.post(`/bang-luong/phieu-luong/${id}/phan-hoi`, payload);
const listSalaryFeedbacks = (params?: any) => API.get("/bang-luong/phan-hoi-luong", { params });
const getSalaryFeedbackDetail = (id: string) => API.get(`/bang-luong/phan-hoi-luong/${id}`);
const resolveSalaryFeedback = (id: string, payload: any) => API.post(`/bang-luong/phan-hoi-luong/${id}/xu-ly`, payload);
const previewSalaryFeedback = (id: string, payload: any) =>
  API.post(`/bang-luong/phan-hoi-luong/${id}/xem-truoc`, payload);
const adjustSalaryFeedback = (id: string, payload: any) =>
  API.post(`/bang-luong/phan-hoi-luong/${id}/dieu-chinh`, payload);
const getPhienBanList = (idPhieuLuong: string) =>
  API.get(`/bang-luong/phieu-luong/${idPhieuLuong}/phien-ban`);
const comparePhienBan = (a: string, b: string) =>
  API.get("/bang-luong/phieu-luong/phien-ban/so-sanh", { params: { a, b } });

export const PayrollAPI = {
  listPeriods,
  createPeriod,
  getPeriodDetail,
  generatePayroll,
  sendTemporaryPayslips,
  lockPeriod,
  listPayslips,
  listMyPayslips,
  feedbackPayslip,
  listSalaryFeedbacks,
  getSalaryFeedbackDetail,
  resolveSalaryFeedback,
  previewSalaryFeedback,
  adjustSalaryFeedback,
  getPhienBanList,
  comparePhienBan,
};

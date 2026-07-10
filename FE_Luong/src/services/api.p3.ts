import API from "./api";

const listHeSo = () => API.get("/p3/he-so");
const createHeSo = (payload: any) => API.post("/p3/he-so", payload);
const updateHeSo = (id: string, payload: any) => API.put(`/p3/he-so/${id}`, payload);
const deleteHeSo = (id: string) => API.delete(`/p3/he-so/${id}`);

const listKpi = () => API.get("/p3/kpi");
const createKpi = (payload: any) => API.post("/p3/kpi", payload);
const updateKpi = (id: string, payload: any) => API.put(`/p3/kpi/${id}`, payload);
const deleteKpi = (id: string) => API.delete(`/p3/kpi/${id}`);

const listGanKpi = (params?: any) => API.get("/p3/gan-kpi", { params });
const getGanKpiDetail = (id: string) => API.get(`/p3/gan-kpi/${id}`);
const getFormGanKpi = (cccd: string, params?: any) => API.get(`/p3/form/${cccd}`, { params });
const createGanKpi = (payload: any) => API.post("/p3/gan-kpi", payload);
const createGanKpiBatch = (payload: any) => API.post("/p3/gan-kpi/batch", payload);
const updateGanKpi = (id: string, payload: any) => API.put(`/p3/gan-kpi/${id}`, payload);
const submitGanKpi = (id: string) => API.post(`/p3/gan-kpi/${id}/submit`);
const submitGanKpiBatch = (payload: any) => API.post("/p3/gan-kpi/batch/submit", payload);
const approveGanKpi = (id: string) => API.post(`/p3/gan-kpi/${id}/approve`);
const approveGanKpiBatch = (payload: any) => API.post("/p3/gan-kpi/batch/approve", payload);
const rejectGanKpi = (id: string, payload?: any) => API.post(`/p3/gan-kpi/${id}/reject`, payload);
const rejectGanKpiBatch = (payload: any) => API.post("/p3/gan-kpi/batch/reject", payload);
const evaluateGanKpi = (id: string, payload: any) => API.post(`/p3/gan-kpi/${id}/evaluate`, payload);
const feedbackGanKpi = (id: string, payload: any) => API.post(`/p3/gan-kpi/${id}/phan-hoi`, payload);
const resolveFeedback = (id: string, payload: any) => API.post(`/p3/phan-hoi/${id}/xu-ly`, payload);

const getHistory = (cccd: string) => API.get(`/p3/lich-su/${cccd}`);
const getMonthlyReport = (params?: any) => API.get("/p3/bao-cao-cuoi-thang", { params });
const listNhomChucDanh = () => API.get("/p3/nhom-chuc-danh");
const createNhomChucDanh = (payload: any) => API.post("/p3/nhom-chuc-danh", payload);
const updateNhomChucDanhP3 = (id: string, payload: any) =>
  API.put(`/p3/nhom-chuc-danh/${id}`, payload);
const deleteNhomChucDanh = (id: string) => API.delete(`/p3/nhom-chuc-danh/${id}`);

export const P3API = {
  listHeSo,
  createHeSo,
  updateHeSo,
  deleteHeSo,
  listKpi,
  createKpi,
  updateKpi,
  deleteKpi,
  listGanKpi,
  getGanKpiDetail,
  getFormGanKpi,
  createGanKpi,
  createGanKpiBatch,
  updateGanKpi,
  submitGanKpi,
  submitGanKpiBatch,
  approveGanKpi,
  approveGanKpiBatch,
  rejectGanKpi,
  rejectGanKpiBatch,
  evaluateGanKpi,
  feedbackGanKpi,
  resolveFeedback,
  getHistory,
  getMonthlyReport,
  listNhomChucDanh,
  createNhomChucDanh,
  updateNhomChucDanhP3,
  deleteNhomChucDanh,
};

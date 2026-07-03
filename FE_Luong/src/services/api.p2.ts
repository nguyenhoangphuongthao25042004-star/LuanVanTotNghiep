import API from "./api";

const listEvaluationPeriods = (params?: { trang_thai?: string }) =>
  API.get("/p2/ky-danh-gia", { params });

const createEvaluationPeriod = (payload: any) =>
  API.post("/p2/ky-danh-gia", payload);

const deleteEvaluationPeriod = (id: string) =>
  API.delete(`/p2/ky-danh-gia/${id}`);

const listManagerNotifications = () => API.get("/p2/thong-bao-danh-gia");

const listJobGroups = () => API.get("/p2/nhom-chuc-danh");

const createJobGroup = (payload: any) => API.post("/p2/nhom-chuc-danh", payload);

const updateJobGroup = (id: string, payload: any) =>
  API.put(`/p2/nhom-chuc-danh/${id}`, payload);

const deleteJobGroup = (id: string) => API.delete(`/p2/nhom-chuc-danh/${id}`);

const listEvaluationGroups = () => API.get("/p2/nhom-danh-gia-p2");

const createEvaluationGroup = (payload: any) =>
  API.post("/p2/nhom-danh-gia-p2", payload);

const updateEvaluationGroup = (id: string, payload: any) =>
  API.put(`/p2/nhom-danh-gia-p2/${id}`, payload);

const deleteEvaluationGroup = (id: string) =>
  API.delete(`/p2/nhom-danh-gia-p2/${id}`);

const listCriteria = () => API.get("/p2/tieu-chi");

const createCriteria = (payload: any) => API.post("/p2/tieu-chi", payload);

const updateCriteria = (id: string, payload: any) =>
  API.put(`/p2/tieu-chi/${id}`, payload);

const deleteCriteria = (id: string) => API.delete(`/p2/tieu-chi/${id}`);

const listPositions = () => API.get("/chuc-vu");

const updatePositionP2 = (id: string, payload: any) =>
  API.put(`/p2/chuc-vu/${id}`, payload);

const getPositionCriteriaConfig = (id: string) =>
  API.get(`/p2/cau-hinh-tieu-chi/${id}`);

const replacePositionCriteriaConfig = (
  id: string,
  payload: { tieu_chi: Array<{ id_tieu_chi: string; trong_so: number }> },
) => API.put(`/p2/cau-hinh-tieu-chi/${id}`, payload);

const getJobGroupCriteriaConfig = (id: string) =>
  API.get(`/p2/cau-hinh-tieu-chi-nhom/${id}`);

const replaceJobGroupCriteriaConfig = (
  id: string,
  payload: { tieu_chi: Array<{ id_tieu_chi: string; trong_so: number }> },
) => API.put(`/p2/cau-hinh-tieu-chi-nhom/${id}`, payload);

const getEvaluationForm = (cccdNv: string) => API.get(`/p2/form/${cccdNv}`);

const listP2Forms = (params?: {
  cccd_nv?: string;
  cccd_manager?: string;
  ky_danh_gia?: string;
  trang_thai?: string;
  trang_thai_ky?: string;
}) => API.get("/p2/phieu", { params });

const getP2FormDetail = (id: string) => API.get(`/p2/phieu/${id}`);

const createP2Form = (payload: any) => API.post("/p2/phieu", payload);

const updateP2Form = (id: string, payload: any) =>
  API.put(`/p2/phieu/${id}`, payload);

const submitP2Form = (id: string) => API.post(`/p2/phieu/${id}/submit`);

const approveP2Form = (id: string) => API.post(`/p2/phieu/${id}/approve`);

const rejectP2Form = (id: string) => API.post(`/p2/phieu/${id}/reject`);

export const P2API = {
  listEvaluationPeriods,
  createEvaluationPeriod,
  deleteEvaluationPeriod,
  listManagerNotifications,
  listJobGroups,
  createJobGroup,
  updateJobGroup,
  deleteJobGroup,
  listEvaluationGroups,
  createEvaluationGroup,
  updateEvaluationGroup,
  deleteEvaluationGroup,
  listCriteria,
  createCriteria,
  updateCriteria,
  deleteCriteria,
  listPositions,
  updatePositionP2,
  getPositionCriteriaConfig,
  replacePositionCriteriaConfig,
  getJobGroupCriteriaConfig,
  replaceJobGroupCriteriaConfig,
  getEvaluationForm,
  listP2Forms,
  getP2FormDetail,
  createP2Form,
  updateP2Form,
  submitP2Form,
  approveP2Form,
  rejectP2Form,
};

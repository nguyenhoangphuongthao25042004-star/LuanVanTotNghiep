import API from "./api";

export const PersonnelDecisionAPI = {
  getAll: (params?: any) => API.get("/quyet-dinh-nhan-su", { params }),
  getHistory: (params?: any) => API.get("/quyet-dinh-nhan-su/lich-su", { params }),
  getDetail: (id: string) => API.get(`/quyet-dinh-nhan-su/${id}`),
  getOptions: (cccd: string, params?: any) => API.get(`/quyet-dinh-nhan-su/options/${cccd}`, { params }),
  preview: (payload: any) =>
    API.post("/quyet-dinh-nhan-su/preview", Array.isArray(payload) ? { decisions: payload } : payload),
  create: (payload: any) =>
    API.post("/quyet-dinh-nhan-su", Array.isArray(payload) ? { decisions: payload } : payload),
  applyDue: () => API.post("/quyet-dinh-nhan-su/ap-dung-den-han"),
};

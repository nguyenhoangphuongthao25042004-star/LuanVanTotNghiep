import API from "./api";

const list = (params?: any) => API.get("/tong-hop-thu-nhap", { params });
const listMine = (params?: any) => API.get("/tong-hop-thu-nhap/cua-toi/danh-sach", { params });
const create = (payload: any) => API.post("/tong-hop-thu-nhap", payload);
const detail = (id: string) => API.get(`/tong-hop-thu-nhap/${id}`);
const updateDetails = (id: string, payload: any) => API.put(`/tong-hop-thu-nhap/${id}/chi-tiet`, payload);
const publicize = (id: string) => API.post(`/tong-hop-thu-nhap/${id}/cong-khai`);
const lock = (id: string) => API.post(`/tong-hop-thu-nhap/${id}/khoa`);
const mine = (id: string) => API.get(`/tong-hop-thu-nhap/${id}/cua-toi`);
const feedback = (id: string, payload: any) => API.post(`/tong-hop-thu-nhap/${id}/phan-hoi`, payload);
const resolveFeedback = (id: string, payload: any) => API.post(`/tong-hop-thu-nhap/phan-hoi/${id}/xu-ly`, payload);

export const IncomeSummaryAPI = {
  list,
  listMine,
  create,
  detail,
  updateDetails,
  publicize,
  lock,
  mine,
  feedback,
  resolveFeedback,
};

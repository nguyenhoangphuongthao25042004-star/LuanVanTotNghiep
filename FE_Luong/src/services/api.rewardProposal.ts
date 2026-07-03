import API from "./api";

const listMyDepartment = (params?: any) =>
  API.get("/de-xuat-thuong-phat/phong-ban-cua-toi", { params });

const listAll = (params?: any) => API.get("/de-xuat-thuong-phat", { params });

const getDetail = (id: string) => API.get(`/de-xuat-thuong-phat/${id}`);

const create = (payload: any) => API.post("/de-xuat-thuong-phat", payload);

const submitToHr = (id: string) => API.post(`/de-xuat-thuong-phat/${id}/nop-hr`);

const hrSubmitToDirector = (id: string) =>
  API.post(`/de-xuat-thuong-phat/${id}/hr-gui-duyet`);

const hrReject = (id: string, payload: any) =>
  API.post(`/de-xuat-thuong-phat/${id}/hr-tu-choi`, payload);

const directorApprove = (id: string, payload: any) =>
  API.post(`/de-xuat-thuong-phat/${id}/giam-doc-duyet`, payload);

const directorReject = (id: string, payload: any) =>
  API.post(`/de-xuat-thuong-phat/${id}/giam-doc-tu-choi`, payload);

const listRewardPenaltyLevels = () => API.get("/muc-thuong-phat");

export const RewardProposalAPI = {
  listMyDepartment,
  listAll,
  getDetail,
  create,
  submitToHr,
  hrSubmitToDirector,
  hrReject,
  directorApprove,
  directorReject,
  listRewardPenaltyLevels,
};

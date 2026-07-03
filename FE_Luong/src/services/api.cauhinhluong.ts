import API from "./api";

export type CrudEndpoint =
  | "loai-khau-tru"
  | "bao-hiem"
  | "khau-tru-khac"
  | "bac-thue-tncn"
  | "giam-tru-gia-canh"
  | "loai-thuong-phat"
  | "muc-thuong-phat"
  | "loai-nghi-phep"
  | "doi-tuong-nghi-phep"
  | "chinh-sach-nghi-phep"
  | "ngay-nghi-le"
  | "cau-hinh-ot";

const getList = (endpoint: CrudEndpoint) => API.get(`/${endpoint}/`);

const getDetail = (endpoint: CrudEndpoint, id: string) =>
  API.get(`/${endpoint}/${id}`);

const createItem = (endpoint: CrudEndpoint, payload: Record<string, unknown>) =>
  API.post(`/${endpoint}/create`, payload);

const updateItem = (
  endpoint: CrudEndpoint,
  id: string,
  payload: Record<string, unknown>,
) => API.put(`/${endpoint}/update/${id}`, payload);

const deleteItem = (endpoint: CrudEndpoint, id: string) =>
  API.delete(`/${endpoint}/delete/${id}`);

export const CauHinhLuongAPI = {
  getList,
  getDetail,
  createItem,
  updateItem,
  deleteItem,
};

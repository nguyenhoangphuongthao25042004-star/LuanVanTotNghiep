import API from "../api";
import type { ApiEnvelope, CreateKhungDto, KhungResponse } from "../../types/evaluation";

export interface KhungListFilters {
  id_pb?: string;
  id_chuc_vu?: string;
}

export const KhungApi = {
  list: (filters?: KhungListFilters) =>
    API.get<ApiEnvelope<KhungResponse[]>>("/khung-nang-luc", { params: filters }),
  detail: (id: string) => API.get<ApiEnvelope<KhungResponse>>(`/khung-nang-luc/${id}`),
  create: (payload: CreateKhungDto) =>
    API.post<ApiEnvelope<KhungResponse>>("/khung-nang-luc", payload),
  update: (id: string, payload: Partial<CreateKhungDto> & { trang_thai?: string }) =>
    API.put<ApiEnvelope<KhungResponse>>(`/khung-nang-luc/${id}`, payload),
  remove: (id: string) => API.delete<ApiEnvelope<null>>(`/khung-nang-luc/${id}`),
};

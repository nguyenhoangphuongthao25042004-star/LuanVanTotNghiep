import API from "../api";
import type { ApiEnvelope, TieuChiResponse, CreateTieuChiDto, UpdateTieuChiDto } from "../../types/evaluation";

export const TieuChiApi = {
  list: () => API.get<ApiEnvelope<TieuChiResponse[]>>("/tieu-chi-nang-luc"),
  create: (payload: CreateTieuChiDto) =>
    API.post<ApiEnvelope<TieuChiResponse>>("/tieu-chi-nang-luc", payload),
  update: (id: string, payload: UpdateTieuChiDto) =>
    API.put<ApiEnvelope<TieuChiResponse>>(`/tieu-chi-nang-luc/${id}`, payload),
  remove: (id: string) => API.delete<ApiEnvelope<null>>(`/tieu-chi-nang-luc/${id}`),
};

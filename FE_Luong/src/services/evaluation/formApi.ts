import API from "../api";
import type {
  ApiEnvelope,
  ManagerEvaluateDto,
  PhieuDetailResponse,
  PhieuListResponse,
  SelfEvaluateDto,
} from "../../types/evaluation";

export interface FormListFilters {
  id_ky?: string;
  cccd_nv?: string;
  cccd_manager?: string;
  trang_thai?: string;
}

export const FormApi = {
  list: (filters?: FormListFilters) =>
    API.get<ApiEnvelope<PhieuListResponse[]>>("/evaluation-forms", { params: filters }),
  detail: (id: string) => API.get<ApiEnvelope<PhieuDetailResponse>>(`/evaluation-forms/${id}`),
  selfEvaluate: (id: string, payload: SelfEvaluateDto) =>
    API.post<ApiEnvelope<PhieuDetailResponse>>(`/evaluation-forms/${id}/self-evaluate`, payload),
  managerEvaluate: (id: string, payload: ManagerEvaluateDto) =>
    API.post<ApiEnvelope<PhieuDetailResponse>>(`/evaluation-forms/${id}/manager-evaluate`, payload),
  calculate: (id: string) =>
    API.post<ApiEnvelope<PhieuDetailResponse>>(`/evaluation-forms/${id}/calculate`),
  publish: (id: string) =>
    API.post<ApiEnvelope<PhieuDetailResponse>>(`/evaluation-forms/${id}/publish`),
  reopen: (id: string) =>
    API.post<ApiEnvelope<PhieuDetailResponse>>(`/evaluation-forms/${id}/reopen`),
};

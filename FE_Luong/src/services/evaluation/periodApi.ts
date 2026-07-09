import API from "../api";
import type {
  ApiEnvelope,
  CreateEvaluationPeriodDto,
  GenerateEmployeeListResult,
  KyResponse,
  UpdateEvaluationPeriodDto,
} from "../../types/evaluation";

export interface PeriodListFilters {
  trang_thai?: string;
}

export const PeriodApi = {
  list: (filters?: PeriodListFilters) =>
    API.get<ApiEnvelope<KyResponse[]>>("/evaluation-periods", { params: filters }),
  detail: (id: string) => API.get<ApiEnvelope<KyResponse>>(`/evaluation-periods/${id}`),
  create: (payload: CreateEvaluationPeriodDto) =>
    API.post<ApiEnvelope<KyResponse>>("/evaluation-periods", payload),
  update: (id: string, payload: UpdateEvaluationPeriodDto) =>
    API.put<ApiEnvelope<KyResponse>>(`/evaluation-periods/${id}`, payload),
  remove: (id: string) => API.delete<ApiEnvelope<null>>(`/evaluation-periods/${id}`),
  generateEmployeeList: (id: string) =>
    API.post<ApiEnvelope<GenerateEmployeeListResult>>(
      `/evaluation-periods/${id}/generate-employee-list`,
    ),
  generateForms: (id: string) =>
    API.post<ApiEnvelope<KyResponse>>(`/evaluation-periods/${id}/generate-forms`),
  open: (id: string) => API.post<ApiEnvelope<KyResponse>>(`/evaluation-periods/${id}/open`),
  close: (id: string) => API.post<ApiEnvelope<KyResponse>>(`/evaluation-periods/${id}/close`),
  lock: (id: string) => API.post<ApiEnvelope<KyResponse>>(`/evaluation-periods/${id}/lock`),
};

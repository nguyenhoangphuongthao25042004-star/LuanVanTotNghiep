import API from "../api";
import type {
  ApiEnvelope,
  CreateEvaluationTemplateDto,
  MauResponse,
} from "../../types/evaluation";

export const TemplateApi = {
  list: () => API.get<ApiEnvelope<MauResponse[]>>("/evaluation-templates"),
  detail: (id: string) =>
    API.get<ApiEnvelope<MauResponse>>(`/evaluation-templates/${id}`),
  create: (payload: CreateEvaluationTemplateDto) =>
    API.post<ApiEnvelope<MauResponse>>("/evaluation-templates", payload),
};

import API from "../api";
import type {
  ApiEnvelope,
  CreateFeedbackDto,
  FeedbackResponse,
  ProcessFeedbackDto,
} from "../../types/evaluation";

export interface FeedbackListFilters {
  id_phieu?: string;
  cccd_nv?: string;
  trang_thai?: string;
}

export const FeedbackApi = {
  list: (filters?: FeedbackListFilters) =>
    API.get<ApiEnvelope<FeedbackResponse[]>>("/feedback", { params: filters }),
  detail: (id: string) => API.get<ApiEnvelope<FeedbackResponse>>(`/feedback/${id}`),
  create: (payload: CreateFeedbackDto) => API.post<ApiEnvelope<FeedbackResponse>>("/feedback", payload),
  process: (id: string, payload: ProcessFeedbackDto) =>
    API.put<ApiEnvelope<FeedbackResponse>>(`/feedback/${id}/process`, payload),
};

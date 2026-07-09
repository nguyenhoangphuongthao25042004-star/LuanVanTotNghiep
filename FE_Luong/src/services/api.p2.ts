import API from "./api";

// Các hàm P2 đánh giá năng lực cũ (tiêu chí/vị trí/kỳ/phiếu) đã bị xoá khỏi file này ở Phase 3 —
// route `/p2/*` tương ứng không còn tồn tại trên backend (xem docs/backend-gap-p2.md, mục 6).
// Hai hàm dưới đây phục vụ Dashboard quản lý và Thiết lập P3 (KPI), KHÔNG thuộc module P2 đánh
// giá năng lực — vẫn gọi route `/p2/*` đã chết, nằm ngoài phạm vi refactor P2 lần này.
const listManagerNotifications = () => API.get("/p2/thong-bao-danh-gia");

const listJobGroups = () => API.get("/p2/nhom-chuc-danh");

const createJobGroup = (payload: any) => API.post("/p2/nhom-chuc-danh", payload);

const updateJobGroup = (id: string, payload: any) =>
  API.put(`/p2/nhom-chuc-danh/${id}`, payload);

const deleteJobGroup = (id: string) => API.delete(`/p2/nhom-chuc-danh/${id}`);

export const P2API = {
  listManagerNotifications,
  listJobGroups,
  createJobGroup,
  updateJobGroup,
  deleteJobGroup,
};

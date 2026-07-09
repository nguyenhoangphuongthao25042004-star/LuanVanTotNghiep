import API from "./api";
import type { P1ApplyRequest, P1PreviewRowInput } from "../types/p1";

// Các hàm nhóm/tiêu chí/hệ số đánh giá cũ (`/danh-gia/nhom`, `/danh-gia/tieu-chi`,
// `/danh-gia/cau-hinh-he-so`, `/danh-gia/hr/form-danh-gia-chuc-vu`) đã bị xoá khỏi file này ở
// Phase 3 — các route đó không còn tồn tại trên backend (xem docs/backend-gap-p2.md, mục 7).
export const DanhGiaAPI = {
  getCauHinhLuong: () => API.get("/danh-gia/cau-hinh-luong"),
  createCauHinhLuong: (data: any) => API.post("/danh-gia/cau-hinh-luong", data),
  updateCauHinhLuong: (id: string, data: any) =>
    API.put(`/danh-gia/cau-hinh-luong/${id}`, data),
  deleteCauHinhLuong: (id: string) =>
    API.delete(`/danh-gia/cau-hinh-luong/${id}`),

  getDanhGiaChucVu: (params?: { id_chuc_vu?: string }) =>
    API.get("/danh-gia/chuc-vu-danh-gia", { params }),
  getChiTietDanhGiaChucVu: (id: string) =>
    API.get(`/danh-gia/chuc-vu-danh-gia/${id}`),
  recalculateDanhGiaChucVu: (id: string) =>
    API.post(`/danh-gia/chuc-vu-danh-gia/${id}/recalculate`),
  recalculateAllDanhGiaChucVu: () =>
    API.post("/danh-gia/chuc-vu-danh-gia/recalculate"),
  createDanhGiaChucVu: (data: {
    id_chuc_vu: string;
    luong_muc_giua?: number;
    id_cau_hinh_luong?: string;
    lua_chon?: { ma_tieu_chi: string; cap_do: number }[];
  }) => API.post("/danh-gia/chuc-vu-danh-gia", data),
  getBangBacLuongPreview: (id?: string) =>
    API.get(id ? `/danh-gia/bac-luong/preview/${id}` : "/danh-gia/bac-luong/preview"),
  getP1TemplatePositions: () => API.get("/danh-gia/p1/chuc-vu-mau"),
  previewP1SalaryDraft: (rows: P1PreviewRowInput[]) =>
    API.post("/danh-gia/p1/bang-luong/preview", { rows }),
  createP1SalaryDraft: (rows: P1PreviewRowInput[]) =>
    API.post("/danh-gia/p1/bang-luong", { rows }),
  applyP1SalaryDraft: (data?: P1ApplyRequest) =>
    API.post("/danh-gia/p1/bang-luong/ap-dung", data || {}),
};

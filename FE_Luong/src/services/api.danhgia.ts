import API from "./api";

export const DanhGiaAPI = {
  getNhom: () => API.get("/danh-gia/nhom"),
  createNhom: (data: any) => API.post("/danh-gia/nhom", data),
  updateNhom: (id: string, data: any) => API.put(`/danh-gia/nhom/${id}`, data),
  deleteNhom: (id: string) => API.delete(`/danh-gia/nhom/${id}`),

  getTieuChi: (params?: { id_nhom?: string }) =>
    API.get("/danh-gia/tieu-chi", { params }),
  createTieuChi: (data: any) => API.post("/danh-gia/tieu-chi", data),
  updateTieuChi: (id: string, data: any) =>
    API.put(`/danh-gia/tieu-chi/${id}`, data),
  deleteTieuChi: (id: string) => API.delete(`/danh-gia/tieu-chi/${id}`),

  getCauHinhHeSo: () => API.get("/danh-gia/cau-hinh-he-so"),
  createCauHinhHeSo: (data: any) => API.post("/danh-gia/cau-hinh-he-so", data),
  updateCauHinhHeSo: (id: string, data: any) =>
    API.put(`/danh-gia/cau-hinh-he-so/${id}`, data),
  deleteCauHinhHeSo: (id: string) =>
    API.delete(`/danh-gia/cau-hinh-he-so/${id}`),

  getCauHinhLuong: () => API.get("/danh-gia/cau-hinh-luong"),
  createCauHinhLuong: (data: any) => API.post("/danh-gia/cau-hinh-luong", data),
  updateCauHinhLuong: (id: string, data: any) =>
    API.put(`/danh-gia/cau-hinh-luong/${id}`, data),
  deleteCauHinhLuong: (id: string) =>
    API.delete(`/danh-gia/cau-hinh-luong/${id}`),

  getFormDanhGiaChucVu: () => API.get("/danh-gia/hr/form-danh-gia-chuc-vu"),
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
  previewP1SalaryDraft: (rows: any[]) => API.post("/danh-gia/p1/bang-luong/preview", { rows }),
  createP1SalaryDraft: (rows: any[]) => API.post("/danh-gia/p1/bang-luong", { rows }),
  applyP1SalaryDraft: (data?: { ids?: string[]; ngay_ap_dung?: string; ly_do?: string; bac_mapping?: Array<{ id_chuc_vu: string; tu_bac: number; den_bac: number }> }) =>
    API.post("/danh-gia/p1/bang-luong/ap-dung", data || {}),
};

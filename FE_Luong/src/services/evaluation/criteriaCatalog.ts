import { TemplateApi } from "./templateApi";
import { KhungApi } from "./khungApi";
import type { TieuChiOption } from "../../types/evaluation";

// Backend chưa có API liệt kê danh_muc_tieu_chi (xem docs/backend-gap-p2.md, mục 1).
// Tổng hợp (dedupe) các tiêu chí đã từng được dùng trong Mẫu đánh giá / Khung năng lực hiện có
// để làm nguồn tuỳ chọn — đây là dữ liệu thật, không phải danh mục đầy đủ.
export const getKnownCriteriaOptions = async (): Promise<TieuChiOption[]> => {
  const [templatesRes, frameworksRes] = await Promise.all([TemplateApi.list(), KhungApi.list()]);
  const map = new Map<string, TieuChiOption>();
  for (const template of templatesRes.data.data || []) {
    for (const item of template.chi_tiet || []) {
      if (item.id_tieu_chi && !map.has(item.id_tieu_chi)) {
        map.set(item.id_tieu_chi, { id: item.id_tieu_chi, ten_tieu_chi: item.ten_tieu_chi || item.id_tieu_chi });
      }
    }
  }
  for (const framework of frameworksRes.data.data || []) {
    for (const item of framework.chi_tiet || []) {
      if (item.id_tieu_chi && !map.has(item.id_tieu_chi)) {
        map.set(item.id_tieu_chi, { id: item.id_tieu_chi, ten_tieu_chi: item.ten_tieu_chi || item.id_tieu_chi });
      }
    }
  }
  return Array.from(map.values());
};

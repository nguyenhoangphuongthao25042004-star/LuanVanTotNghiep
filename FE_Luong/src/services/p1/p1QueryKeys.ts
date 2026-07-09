export const p1Keys = {
  templatePositions: ["p1", "template-positions"] as const,
  danhGiaChucVu: <T extends object>(filters?: T) => ["p1", "chuc-vu-danh-gia", filters ?? {}] as const,
  cauHinhLuong: ["p1", "cau-hinh-luong"] as const,
};

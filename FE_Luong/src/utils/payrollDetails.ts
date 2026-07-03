export const money = (value: any) => `${Number(value || 0).toLocaleString("vi-VN")} VND`;

const firstText = (...values: any[]) => {
  for (const value of values) {
    if (value === null || value === undefined) continue;
    const text = String(value).trim();
    if (text) return text;
  }
  return "--";
};

export const payrollDetailRows = (value: any) => {
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
};

export const payrollDetailKey = (record: any, index?: number) =>
  firstText(
    record?.id,
    record?.id_pc,
    record?.id_khau_tru,
    record?.id_bao_hiem,
    record?.id_qd_tp,
    record?.ma_khoan,
    record?.ten_pc,
    record?.ten_khau_tru,
    record?.ten_bao_hiem,
    record?.ten,
    record?.name,
    index,
  );

export const payrollDetailName = (_value: any, record: any) =>
  firstText(
    record?.ten,
    record?.name,
    record?.ten_khoan,
    record?.ten_pc,
    record?.ten_phu_cap,
    record?.ten_khau_tru,
    record?.ten_bao_hiem,
    record?.ten_thue,
    record?.loai,
    record?.loai_phu_cap?.ten_loai,
    record?.loai_khau_tru?.ten_loai,
    record?.mo_ta,
    record?.description,
    record?.id_qd_tp,
    record?.ma_khoan,
  );

export const payrollDetailNote = (value: any, record: any) =>
  firstText(
    value,
    record?.note,
    record?.ly_do,
    record?.ghi_chu_he_thong,
    record?.pham_vi_ap_dung,
    record?.nguon_du_lieu,
    record?.doi_tuong_ap_dung?.ten,
    record?.loai_phu_cap?.ten_loai,
    record?.loai_khau_tru?.ten_loai,
  );

export const payrollDetailAmount = (value: any, record: any) =>
  money(
    value ??
      record?.amount ??
      record?.gia_tri ??
      record?.gia_tri_ap_dung ??
      record?.so_tien_ap_dung ??
      record?.tien ??
      record?.muc_tien,
  );

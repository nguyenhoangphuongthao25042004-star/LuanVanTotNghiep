const validateDetails = (details: any[]) => {
  if (!Array.isArray(details) || details.length === 0) {
    throw new Error("DETAIL_REQUIRED");
  }
  details.forEach((item) => {
    if (!item.cccd_nv) throw new Error("EMPLOYEE_REQUIRED");
    if (!item.id_muc_tp) throw new Error("MUC_THUONG_PHAT_REQUIRED");
    if (item.gia_tri_de_xuat !== undefined && Number(item.gia_tri_de_xuat) < 0) {
      throw new Error("GIA_TRI_INVALID");
    }
  });
};

const validateCreate = (body: any) => {
  if (!body.tieu_de || !String(body.tieu_de).trim()) throw new Error("TIEU_DE_REQUIRED");
  validateDetails(body.chi_tiet);
};

const validateReject = (body: any, field: string) => {
  if (!body[field] || !String(body[field]).trim()) throw new Error("REJECT_REASON_REQUIRED");
};

export const dexuatthuongphatValidation = {
  validateCreate,
  validateReject,
};

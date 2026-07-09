// Nguon chan ly duy nhat cho vai tro he thong: dung dung 5 vai tro theo Business Requirement.
export const VAI_TRO = {
  ADMIN: "admin",
  HR: "hr",
  TRUONG_PHONG: "truong_phong",
  NHAN_VIEN: "nhan_vien",
  GIAM_DOC: "giam_doc",
} as const;

export type VaiTroCode = (typeof VAI_TRO)[keyof typeof VAI_TRO];

const normalizeRole = (value: any): string =>
  String(value || "")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .trim()
    .toLowerCase();

// Chuan hoa moi bien the (co dau, khong dau, viet tat, tieng Anh cu) ve dung 1 trong 5 ma vai tro.
// Khong con giu cac chuoi mojibake vá tam thoi - du lieu vai_tro trong DB da sach (xem prisma/seed.ts).
const canonicalRole = (value: any): string => {
  const normalized = normalizeRole(value);

  if (normalized === "admin") return VAI_TRO.ADMIN;
  if (normalized === "hr") return VAI_TRO.HR;
  if (normalized.includes("truong phong") || normalized === "manager") return VAI_TRO.TRUONG_PHONG;
  if (
    normalized.includes("nhan vien") ||
    normalized === "emp" ||
    normalized === "employee"
  ) {
    return VAI_TRO.NHAN_VIEN;
  }
  if (normalized.includes("giam doc") || normalized === "director" || normalized === "board") {
    return VAI_TRO.GIAM_DOC;
  }

  return normalized;
};

const isDepartmentManager = (user: any = {}) =>
  canonicalRole(user.role) === VAI_TRO.TRUONG_PHONG;

const getCurrentDepartmentId = (employee: any) =>
  employee?.nhan_vien?.id_pb ||
  employee?.id_pb ||
  employee?.quyet_dinh_nhan_su?.[0]?.id_pban_moi ||
  employee?.quyet_dinh_nhan_su?.[0]?.phong_ban?.id_pb;

// Nhom vai tro dung chung cho route/middleware, tranh khai bao mang rai rac tung file.
export const NHOM_VAI_TRO = {
  CHI_ADMIN: [VAI_TRO.ADMIN],
  HR: [VAI_TRO.HR, VAI_TRO.ADMIN],
  TRUONG_PHONG: [VAI_TRO.TRUONG_PHONG],
  GIAM_DOC: [VAI_TRO.GIAM_DOC],
  NHAN_VIEN: [VAI_TRO.NHAN_VIEN],
  NHAN_VIEN_VA_TRUONG_PHONG: [VAI_TRO.NHAN_VIEN, VAI_TRO.TRUONG_PHONG],
  TOAN_BO_NHAN_SU: [
    VAI_TRO.NHAN_VIEN,
    VAI_TRO.TRUONG_PHONG,
    VAI_TRO.HR,
    VAI_TRO.ADMIN,
    VAI_TRO.GIAM_DOC,
  ],
};

export { normalizeRole, canonicalRole, isDepartmentManager, getCurrentDepartmentId };

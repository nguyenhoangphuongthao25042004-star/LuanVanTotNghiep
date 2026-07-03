import { tonghopthunhapRepository } from "../repositories/tonghopthunhapRepository";
import { auditTrailService } from "./auditTrailService";

const idTongHop = (thang: number, nam: number) => `THTN${nam}${String(thang).padStart(2, "0")}`;
const idChiTiet = (id: string, index: number) => `CT${id}${String(index + 1).padStart(4, "0")}`.slice(0, 22);
const idPhanHoi = async () => `PHTN${String((await tonghopthunhapRepository.countFeedback()) + 1).padStart(6, "0")}`;

const toNumber = (value: any, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const validateMonth = (body: any) => {
  const thang = Number(body.thang);
  const nam = Number(body.nam);
  if (!Number.isInteger(thang) || thang < 1 || thang > 12) throw new Error("THANG_KHONG_HOP_LE");
  if (!Number.isInteger(nam) || nam < 2000) throw new Error("NAM_KHONG_HOP_LE");
  return { thang, nam };
};

const assertEditable = (item: any) => {
  if (!item) throw new Error("TONG_HOP_THU_NHAP_NOT_FOUND");
  if (item.trang_thai !== "DRAFT") throw new Error("TONG_HOP_THU_NHAP_NOT_EDITABLE");
};

const publicStatuses = ["PUBLICIZED", "PUBLIC", "PUBLISHED"];

const normalizeDetails = (id_tong_hop: string, rows: any[] = []) =>
  rows.map((row, index) => {
    if (!row.cccd_nv) throw new Error("CCCD_REQUIRED");
    if (!row.ten_khoan) throw new Error("TEN_KHOAN_REQUIRED");
    const nhom = String(row.nhom_du_lieu || "").toUpperCase();
    if (!["PHU_CAP", "THUONG", "PHAT"].includes(nhom)) throw new Error("NHOM_DU_LIEU_INVALID");
    return {
      id_chi_tiet: row.id_chi_tiet || idChiTiet(id_tong_hop, index),
      id_tong_hop,
      cccd_nv: String(row.cccd_nv),
      nhom_du_lieu: nhom,
      id_nguon: row.id_nguon || null,
      ten_khoan: String(row.ten_khoan),
      so_tien: toNumber(row.so_tien),
      co_tinh_thue: Boolean(row.co_tinh_thue ?? true),
      co_tinh_bhxh: Boolean(row.co_tinh_bhxh ?? false),
      ghi_chu: row.ghi_chu || null,
    };
  });

const create = async (body: any, user: any = {}) => {
  const { thang, nam } = validateMonth(body);
  const exists = await tonghopthunhapRepository.getByMonth(thang, nam);
  if (exists) throw new Error("DUPLICATE_TONG_HOP_THU_NHAP");
  const id_tong_hop = body.id_tong_hop || idTongHop(thang, nam);
  const chiTiet = normalizeDetails(id_tong_hop, body.chi_tiet || []);
  const data = await tonghopthunhapRepository.create(
    {
      id_tong_hop,
      thang,
      nam,
      ten_danh_sach: body.ten_danh_sach || `Tong hop thu nhap thang ${thang}/${nam}`,
      han_phan_hoi: body.han_phan_hoi ? new Date(body.han_phan_hoi) : null,
      ngay_chot: body.ngay_chot ? new Date(body.ngay_chot) : null,
      ghi_chu: body.ghi_chu || null,
      cccd_hr_tao: user.cccd || null,
    },
    chiTiet,
  );
  await auditTrailService.write({ user, hanh_dong: "CREATE", doi_tuong: "tong_hop_thu_nhap", id_doi_tuong: id_tong_hop, du_lieu_moi: data });
  return data;
};

const updateDetails = async (id: string, body: any, user: any = {}) => {
  const exists = await tonghopthunhapRepository.getById(id);
  assertEditable(exists);
  const data = await tonghopthunhapRepository.replaceDetails(id, normalizeDetails(id, body.chi_tiet || []));
  await auditTrailService.write({ user, hanh_dong: "UPDATE_DETAILS", doi_tuong: "tong_hop_thu_nhap", id_doi_tuong: id, du_lieu_cu: exists, du_lieu_moi: data });
  return data;
};

const getAll = (filters: any = {}) => tonghopthunhapRepository.getAll(filters);

const getMine = (filters: any = {}, user: any = {}) => {
  if (!user.cccd) throw new Error("TONG_HOP_THU_NHAP_SCOPE_DENIED");
  return tonghopthunhapRepository.getMine(user.cccd, filters);
};

const getDetail = async (id: string) => {
  const data = await tonghopthunhapRepository.getById(id);
  if (!data) throw new Error("TONG_HOP_THU_NHAP_NOT_FOUND");
  return data;
};

const publish = async (id: string, user: any = {}) => {
  const exists = await tonghopthunhapRepository.getById(id);
  if (!exists) throw new Error("TONG_HOP_THU_NHAP_NOT_FOUND");
  assertEditable(exists);
  if (!exists.chi_tiet.length) throw new Error("TONG_HOP_THU_NHAP_EMPTY");
  const data = await tonghopthunhapRepository.update(id, { trang_thai: "PUBLICIZED", ngay_cong_khai: new Date() });
  await auditTrailService.write({ user, hanh_dong: "PUBLICIZE", doi_tuong: "tong_hop_thu_nhap", id_doi_tuong: id, du_lieu_cu: exists, du_lieu_moi: data });
  return data;
};

const getMyDetail = async (id: string, user: any = {}) => {
  const data = await tonghopthunhapRepository.getMyDetail(id, user.cccd);
  if (!data) throw new Error("TONG_HOP_THU_NHAP_NOT_VISIBLE");
  return data;
};

const createFeedback = async (id: string, body: any, user: any = {}) => {
  if (!body.noi_dung) throw new Error("NOI_DUNG_REQUIRED");
  const summary = await tonghopthunhapRepository.getById(id);
  if (!summary) throw new Error("TONG_HOP_THU_NHAP_NOT_FOUND");
  if (!publicStatuses.includes(summary.trang_thai)) throw new Error("TONG_HOP_THU_NHAP_NOT_PUBLICIZED");
  if (!summary.chi_tiet.some((item: any) => item.cccd_nv === user.cccd)) throw new Error("TONG_HOP_THU_NHAP_SCOPE_DENIED");
  const data = await tonghopthunhapRepository.createFeedback({
    id_phan_hoi: await idPhanHoi(),
    id_tong_hop: id,
    cccd_nv: user.cccd,
    noi_dung: String(body.noi_dung),
  });
  await auditTrailService.write({ user, hanh_dong: "EMPLOYEE_FEEDBACK", doi_tuong: "phan_hoi_thu_nhap", id_doi_tuong: data.id_phan_hoi, du_lieu_moi: data });
  return data;
};

const resolveFeedback = async (id: string, body: any, user: any = {}) => {
  const exists = await tonghopthunhapRepository.getFeedbackById(id);
  if (!exists) throw new Error("PHAN_HOI_NOT_FOUND");
  if (!publicStatuses.includes(exists.tong_hop.trang_thai)) throw new Error("TONG_HOP_THU_NHAP_NOT_PUBLICIZED");
  const status = String(body.trang_thai || "RESOLVED").toUpperCase();
  if (!["RESOLVED", "REJECTED"].includes(status)) throw new Error("TRANG_THAI_PHAN_HOI_INVALID");
  const data = await tonghopthunhapRepository.updateFeedback(id, {
    trang_thai: status,
    phan_hoi_hr: body.phan_hoi_hr || body.phan_hoi || null,
    cccd_hr_xu_ly: user.cccd || null,
    resolved_at: new Date(),
  });
  await auditTrailService.write({ user, hanh_dong: status, doi_tuong: "phan_hoi_thu_nhap", id_doi_tuong: id, du_lieu_cu: exists, du_lieu_moi: data });
  return data;
};

const lock = async (id: string, user: any = {}) => {
  const exists = await tonghopthunhapRepository.getById(id);
  if (!exists) throw new Error("TONG_HOP_THU_NHAP_NOT_FOUND");
  if (!publicStatuses.includes(exists.trang_thai)) throw new Error("TONG_HOP_THU_NHAP_NOT_PUBLICIZED");
  if (exists.phan_hoi.some((item: any) => item.trang_thai === "OPEN")) throw new Error("CON_PHAN_HOI_CHUA_XU_LY");
  const data = await tonghopthunhapRepository.update(id, { trang_thai: "LOCKED", ngay_khoa: new Date() });
  await auditTrailService.write({ user, hanh_dong: "LOCK", doi_tuong: "tong_hop_thu_nhap", id_doi_tuong: id, du_lieu_cu: exists, du_lieu_moi: data });
  return data;
};

export const tonghopthunhapService = {
  create,
  updateDetails,
  getAll,
  getMine,
  getDetail,
  publish,
  getMyDetail,
  createFeedback,
  resolveFeedback,
  lock,
};

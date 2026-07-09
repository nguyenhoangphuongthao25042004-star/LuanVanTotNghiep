import { chamcongRepository } from "../../repositories/chamcongRepository";
import { chamcongValidation } from "../../validations/chamcongValidation";

const caLamViecFields = [
  "ten_ca",
  "gio_bat_dau",
  "gio_ket_thuc",
  "gio_bat_dau_nghi_trua",
  "gio_ket_thuc_nghi_trua",
  "gio_bat_dau_nua_sang",
  "gio_ket_thuc_nua_sang",
  "gio_bat_dau_nua_chieu",
  "gio_ket_thuc_nua_chieu",
  "so_gio_nghi_trua",
  "so_gio_chuan",
  "nguong_tinh_mot_cong",
  "nguong_tinh_nua_cong",
  "so_phut_cho_phep_di_muon",
  "so_phut_cho_phep_ve_som",
  "trang_thai",
  "ghi_chu",
];

const buildCaLamViecData = (body: any, includeId = false) => {
  const data: any = {};
  if (includeId) data.ma_ca = String(body.ma_ca).trim().toUpperCase();
  for (const field of caLamViecFields) {
    if (body[field] !== undefined) data[field] = body[field];
  }
  return data;
};

export const getCaLamViec = async (filters: any = {}) => chamcongRepository.getCaLamViec(filters);

export const createCaLamViec = async (body: any) => {
  chamcongValidation.validateCaLamViec(body);
  return chamcongRepository.createCaLamViec(buildCaLamViecData(body, true));
};

export const updateCaLamViec = async (maCa: string, body: any) => {
  chamcongValidation.validateCaLamViec(body, true);
  const current = await chamcongRepository.getCaLamViecById(maCa);
  if (!current) throw new Error("CA_LAM_VIEC_NOT_FOUND");
  return chamcongRepository.updateCaLamViec(maCa, buildCaLamViecData(body));
};

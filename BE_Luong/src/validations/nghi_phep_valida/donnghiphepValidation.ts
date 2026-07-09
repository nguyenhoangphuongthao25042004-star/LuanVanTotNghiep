import { isValidDateInput, parseDateInput } from "../../utils/ngaythang";
import { CHAM_CON_OM_TABLE } from "../../utils/quydinhnghiphep";

const isEmpty = (value: any) => value === undefined || value === null || value === "";

const validateId = (id: string, fieldName: string) => {
  const regexID = /^[A-Z0-9_]+$/;
  if (isEmpty(id)) throw new Error(`${fieldName} khong duoc de trong`);
  if (!regexID.test(id)) {
    throw new Error(`${fieldName} chi duoc chua chu in hoa, so va dau gach duoi`);
  }
};

const validateMaternityInputs = (body: any) => {
  const idDoiTuong = String(body.id_doi_tuong_nghi || "").toUpperCase();
  const maDoiTuong = body.ma_doi_tuong_nghi
    ? String(body.ma_doi_tuong_nghi).toUpperCase()
    : null;
  const isKhamThai =
    idDoiTuong === "DT_KHAM" ||
    maDoiTuong === "KHAM_THAI" ||
    (maDoiTuong && maDoiTuong.includes("KHAM_THAI"));

  if (isKhamThai) {
    if (isEmpty(body.lan_kham_thai)) {
      throw new Error("THIEU_LAN_KHAM");
    }
    const lan = Number(body.lan_kham_thai);
    if (!Number.isInteger(lan) || lan < 1 || lan > 5) {
      throw new Error("Lan kham thai phai la so nguyen tu 1 den 5");
    }
  }

  if (idDoiTuong === "DT_TS") {
    if (isEmpty(body.tuoi_thai)) {
      throw new Error("THIEU_TUOI_THAI");
    }
    const tuoi = Number(body.tuoi_thai);
    if (!Number.isInteger(tuoi) || tuoi < 1 || tuoi > 50) {
      throw new Error("Tuoi thai phai la so nguyen tu 1 den 50 (tuan)");
    }
  }
};

/**
 * BHXH 2024 Điều 38 — chăm con ốm (20/15 ngày/năm/con).
 * Yêu cầu loai_ly_do ∈ {CON_OM_DUOI_3, CON_OM_3_7} + id_nguoi_lien_quan (con).
 */
const validateChamConOmInputs = (body: any) => {
  if (isEmpty(body.loai_ly_do)) {
    throw new Error("LOAI_LY_DO_REQUIRED");
  }
  if (!Object.prototype.hasOwnProperty.call(CHAM_CON_OM_TABLE, body.loai_ly_do)) {
    throw new Error("LOAI_LY_DO_KHONG_PH_HOP");
  }
  if (isEmpty(body.id_nguoi_lien_quan)) {
    throw new Error("ID_NGUOI_LIEN_QUAN_INVALID");
  }
  if (String(body.id_nguoi_lien_quan).length !== 12) {
    throw new Error("ID_NGUOI_LIEN_QUAN_INVALID");
  }
};

const BUOI_NGHI_VALUES = ["SANG", "CHIEU", "CA_NGAY"];

const validateBuoiNghi = (body: any) => {
  if (isEmpty(body.buoi_nghi)) return;
  const value = String(body.buoi_nghi).toUpperCase();
  if (!BUOI_NGHI_VALUES.includes(value)) {
    throw new Error("BUOI_NGHI_KHONG_HOP_LE");
  }
  if (
    ["SANG", "CHIEU"].includes(value) &&
    !isEmpty(body.den_ngay) &&
    parseDateInput(body.den_ngay).getTime() !== parseDateInput(body.tu_ngay).getTime()
  ) {
    throw new Error("NGHI_NUA_NGAY_CHI_AP_DUNG_1_NGAY");
  }
};

const validateCreateDonNghiPhep = (body: any) => {
  validateId(body.id_don_nghi, "Ma don nghi");

  if (isEmpty(body.cccd_nv)) throw new Error("CCCD nhan vien khong duoc de trong");
  if (String(body.cccd_nv).length !== 12) throw new Error("CCCD nhan vien phai co 12 ky tu");

  if (isEmpty(body.id_loai_nghi)) throw new Error("Loai nghi phep khong duoc de trong");

  if (body.ma_doi_tuong_nghi && !body.id_doi_tuong_nghi) {
    throw new Error("Vui long dung id_doi_tuong_nghi thay cho ma_doi_tuong_nghi");
  }

  if (isEmpty(body.tu_ngay)) throw new Error("Tu ngay khong duoc de trong");
  if (!isValidDateInput(body.tu_ngay)) {
    throw new Error("Tu ngay khong hop le, vui long nhap dd/mm/yyyy");
  }

  if (body.den_ngay && !isValidDateInput(body.den_ngay)) {
    throw new Error("Den ngay khong hop le, vui long nhap dd/mm/yyyy");
  }

  if (
    body.den_ngay &&
    parseDateInput(body.den_ngay) < parseDateInput(body.tu_ngay)
  ) {
    throw new Error("Den ngay phai lon hon hoac bang tu ngay");
  }

  validateMaternityInputs(body);
  validateBuoiNghi(body);
  // Dispatch theo id_doi_tuong_nghi nếu có — service sẽ gọi validateChamConOmInputs khi phù hợp
  if (body.id_doi_tuong_nghi) {
    const idDoiTuong = String(body.id_doi_tuong_nghi).toUpperCase();
    if (idDoiTuong === "DT_CON_OM") validateChamConOmInputs(body);
  }
};

const validateApproveDonNghiPhep = (body: any) => {
  if (body.nguoi_duyet && String(body.nguoi_duyet).length !== 12) {
    throw new Error("Nguoi duyet phai la CCCD 12 ky tu");
  }
};

const validateRejectDonNghiPhep = (body: any) => {
  if (body.nguoi_duyet && String(body.nguoi_duyet).length !== 12) {
    throw new Error("Nguoi duyet phai la CCCD 12 ky tu");
  }
};

const LOAI_DIEU_CHINH_HAN_MUC = ["GRANT", "DEDUCT", "CORRECTION"];

const validateAdjustHanMuc = (body: any) => {
  if (isEmpty(body.cccd_nv) || String(body.cccd_nv).length !== 12) {
    throw new Error("CCCD nhan vien phai co 12 ky tu");
  }
  if (isEmpty(body.id_loai_nghi)) throw new Error("Loai nghi phep khong duoc de trong");
  if (isEmpty(body.nam) || !Number.isInteger(Number(body.nam))) {
    throw new Error("Nam khong hop le");
  }
  if (!LOAI_DIEU_CHINH_HAN_MUC.includes(String(body.loai_dieu_chinh || "").toUpperCase())) {
    throw new Error("Loai dieu chinh phai la GRANT, DEDUCT hoac CORRECTION");
  }
  const soNgay = Number(body.so_ngay);
  if (isEmpty(body.so_ngay) || Number.isNaN(soNgay) || soNgay === 0) {
    throw new Error("So ngay dieu chinh phai khac 0");
  }
  if (isEmpty(body.ly_do) || !String(body.ly_do).trim()) {
    throw new Error("Ly do dieu chinh han muc khong duoc de trong");
  }
};

export const donnghiphepValidation = {
  validateCreateDonNghiPhep,
  validateApproveDonNghiPhep,
  validateRejectDonNghiPhep,
  validateChamConOmInputs,
  validateAdjustHanMuc,
};

import { isValidDateInput, parseDateInput } from "../../utils/ngaythang";
import {
  CHAM_CON_OM_TABLE,
  DUONG_SUC_OM_TABLE,
  DUONG_SUC_TS_TABLE,
  VIEC_RIENG_TABLE,
} from "../../utils/quydinhnghiphep";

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
 * Luật BLLĐ 2019 Điều 113 — việc riêng (3/3/3/1/1 ngày, có/không hưởng lương).
 * Body phải có loai_ly_do ∈ VIEC_RIENG_TABLE; id_nguoi_lien_quan optional (FK than_nhan).
 */
const validateViecRiengInputs = (body: any) => {
  if (isEmpty(body.loai_ly_do)) {
    throw new Error("LOAI_LY_DO_REQUIRED");
  }
  if (!Object.prototype.hasOwnProperty.call(VIEC_RIENG_TABLE, body.loai_ly_do)) {
    throw new Error("LOAI_LY_DO_KHONG_PH_HOP");
  }
  // id_nguoi_lien_quan optional — có thể để trống cho NV tự khai
  if (body.id_nguoi_lien_quan && String(body.id_nguoi_lien_quan).length !== 12) {
    throw new Error("ID_NGUOI_LIEN_QUAN_INVALID");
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

/**
 * BHXH 2024 Điều 41 — dưỡng sức sau ốm.
 * Yêu cầu loai_ly_do ∈ {BENH_DAI_NGAY, PHU_THUAT, KHAC}.
 * Cross-check ≥30 ngày ốm trong năm do service đảm nhiệm.
 */
const validateDuongSucOmInputs = (body: any) => {
  if (isEmpty(body.loai_ly_do)) {
    throw new Error("LOAI_LY_DO_REQUIRED");
  }
  if (!Object.prototype.hasOwnProperty.call(DUONG_SUC_OM_TABLE, body.loai_ly_do)) {
    throw new Error("LOAI_LY_DO_KHONG_PH_HOP");
  }
};

/**
 * BHXH 2024 Điều 41 — dưỡng sức sau thai sản.
 * Yêu cầu loai_ly_do ∈ {SINH_CON_2, SINH_CON_PT, KHAC}.
 * Cross-check 30 ngày đầu sau thai sản do service đảm nhiệm.
 */
const validateDuongSucThaiSanInputs = (body: any) => {
  if (isEmpty(body.loai_ly_do)) {
    throw new Error("LOAI_LY_DO_REQUIRED");
  }
  if (!Object.prototype.hasOwnProperty.call(DUONG_SUC_TS_TABLE, body.loai_ly_do)) {
    throw new Error("LOAI_LY_DO_KHONG_PH_HOP");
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
  // Dispatch theo id_doi_tuong_nghi nếu có — service sẽ gọi các validateViecRieng/... phù hợp
  // Validation mức body được thực hiện sớm ở controller nếu cần (tránh tạo đơn rồi mới lỗi)
  if (body.id_doi_tuong_nghi) {
    const idDoiTuong = String(body.id_doi_tuong_nghi).toUpperCase();
    if (idDoiTuong === "DT_VR") validateViecRiengInputs(body);
    if (idDoiTuong === "DT_DS_OM") validateDuongSucOmInputs(body);
    if (idDoiTuong === "DT_DS_TS") validateDuongSucThaiSanInputs(body);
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

export const donnghiphepValidation = {
  validateCreateDonNghiPhep,
  validateApproveDonNghiPhep,
  validateRejectDonNghiPhep,
  validateViecRiengInputs,
  validateChamConOmInputs,
  validateDuongSucOmInputs,
  validateDuongSucThaiSanInputs,
};

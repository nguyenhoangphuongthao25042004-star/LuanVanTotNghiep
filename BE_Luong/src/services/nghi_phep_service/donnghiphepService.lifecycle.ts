import dayjs from "dayjs";
import { donnghiphepMapper } from "../../mapper/nghi_phep_map/donnghiphepMapper";
import { donnghiphepRepository } from "../../repositories/nghi_phep_repo/donnghiphepRepository";
import { donnghiphepValidation } from "../../validations/nghi_phep_valida/donnghiphepValidation";
import { getTodayDate } from "../../utils/ngaythang";
import { chamcongPeriodGuard } from "../chamcongPeriodGuard";

const normalizeRole = (value: any) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .trim()
    .toLowerCase();

const isManagerLeaveRequester = (don: any) => {
  const role = normalizeRole(don?.nhan_vien?.tai_khoan?.vai_tro?.ten_vai_tro);
  const position = normalizeRole(don?.nhan_vien?.quyet_dinh_nhan_su?.[0]?.chuc_vu?.ten_chuc_vu);
  return role.includes("truong phong") || role.includes("manager") || position.includes("truong phong");
};

const isDirectorApprover = (user: any = {}) => {
  const role = normalizeRole(user.role);
  return role.includes("giam doc") || role.includes("director") || role.includes("board") || role.includes("admin");
};

const assertLeaveApprover = (don: any, user: any = {}) => {
  if (isManagerLeaveRequester(don) && !isDirectorApprover(user)) {
    throw new Error("TRUONG_PHONG_NGHI_PHEP_CAN_GIAM_DOC_DUYET");
  }
};

/** Approve: tạo nv_doi_tuong (cho event-based) hoặc trừ han_muc (cho quota-based) */
export const approveDonNghiPhep = async (id: string, body: any, user: any = {}) => {
  donnghiphepValidation.validateApproveDonNghiPhep(body);
  const don = await donnghiphepRepository.getDetailDonNghiPhep(id);
  if (!don) throw new Error("NOT_FOUND");
  if (don.trang_thai !== "CHO_DUYET") throw new Error("DON_KHONG_CHO_DUYET");
  await chamcongPeriodGuard.assertDateRangeNotClosed(don.tu_ngay, don.den_ngay);
  assertLeaveApprover(don, user);

  const soNgayDuyet = Number(don.so_ngay_yeu_cau);
  const updateData = {
    trang_thai: "DA_DUYET",
    so_ngay_duyet: soNgayDuyet,
    nguoi_duyet: body.nguoi_duyet || null,
    ngay_duyet: getTodayDate(),
    ghi_chu_duyet: body.ghi_chu_duyet || null,
  };

  let updateHanMuc = null;
  let createNvDoiTuong = null;

  if (don.id_doi_tuong_nghi) {
    const idNvDoiTuong = await donnghiphepRepository.getNextNvDoiTuongId();
    createNvDoiTuong = {
      id_nv_doi_tuong: idNvDoiTuong,
      cccd_nv: don.cccd_nv,
      id_doi_tuong_nghi: don.id_doi_tuong_nghi,
      id_chinh_sach: don.id_chinh_sach,
      ngay_bat_dau: don.tu_ngay,
      ngay_ket_thuc: don.den_ngay,
      ghi_chu: body.ghi_chu_duyet || don.ly_do || null,
      trang_thai: "HIEU_LUC",
    };
  } else {
    const nam = dayjs(don.tu_ngay).year();
    const hanMuc = don.id_han_muc
      ? don.han_muc_nghi_phep_nv
      : await donnghiphepRepository.findHanMuc(don.cccd_nv, don.id_loai_nghi, nam);
    if (!hanMuc) throw new Error("HAN_MUC_NGHI_PHEP_NOT_FOUND");
    if (Number(hanMuc.so_ngay_con_lai) < soNgayDuyet) {
      throw new Error("KHONG_DU_NGAY_PHEP");
    }
    updateHanMuc = { id_han_muc: hanMuc.id_han_muc, so_ngay: soNgayDuyet };
  }

  const result = await donnghiphepRepository.approveDonNghiPhep(
    id,
    updateData,
    updateHanMuc,
    createNvDoiTuong,
  );
  return donnghiphepMapper.toDetailResponse(result);
};

export const rejectDonNghiPhep = async (id: string, body: any, user: any = {}) => {
  donnghiphepValidation.validateRejectDonNghiPhep(body);
  const don = await donnghiphepRepository.getDetailDonNghiPhep(id);
  if (!don) throw new Error("NOT_FOUND");
  if (don.trang_thai !== "CHO_DUYET") throw new Error("DON_KHONG_CHO_DUYET");
  await chamcongPeriodGuard.assertDateRangeNotClosed(don.tu_ngay, don.den_ngay);
  assertLeaveApprover(don, user);
  const result = await donnghiphepRepository.rejectDonNghiPhep(id, {
    trang_thai: "TU_CHOI",
    nguoi_duyet: body.nguoi_duyet || null,
    ngay_duyet: getTodayDate(),
    ghi_chu_duyet: body.ghi_chu_duyet || null,
  });
  return donnghiphepMapper.toResponse(result);
};

export const cancelDonNghiPhep = async (id: string) => {
  const don = await donnghiphepRepository.getDetailDonNghiPhep(id);
  if (!don) throw new Error("NOT_FOUND");
  if (don.trang_thai !== "CHO_DUYET") throw new Error("ONLY_PENDING_CAN_CANCEL");
  const result = await donnghiphepRepository.cancelDonNghiPhep(id);
  return donnghiphepMapper.toResponse(result);
};

export const cancelMyDonNghiPhep = async (id: string, user: any = {}) => {
  if (!user.cccd) throw new Error("UNAUTHENTICATED");
  const don = await donnghiphepRepository.getDetailDonNghiPhep(id);
  if (!don || don.cccd_nv !== user.cccd) throw new Error("NOT_FOUND");
  if (don.trang_thai !== "CHO_DUYET") throw new Error("ONLY_PENDING_CAN_CANCEL");
  const result = await donnghiphepRepository.cancelDonNghiPhep(id);
  return donnghiphepMapper.toResponse(result);
};

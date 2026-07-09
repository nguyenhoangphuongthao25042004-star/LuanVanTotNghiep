import dayjs from "dayjs";
import { donnghiphepMapper } from "../../mapper/nghi_phep_map/donnghiphepMapper";
import { donnghiphepRepository } from "../../repositories/nghi_phep_repo/donnghiphepRepository";
import { loainghiphepRepository } from "../../repositories/nghi_phep_repo/loainghiphepRepository";
import { nhanVienRepository } from "../../repositories/nhanvienRepository";
import { donnghiphepValidation } from "../../validations/nghi_phep_valida/donnghiphepValidation";
import { parseDateInput } from "../../utils/ngaythang";
import {
  canUseMaternityTarget,
  checkLeaveRequestGuards,
  countLeaveDays,
  isMaternityLeave,
  resolveMaternityLeaveBody,
} from "./donnghiphepService.guards";
import {
  resolveOmDauBody,
  resolvePhepNamBody,
} from "./donnghiphepService.resolvers";
import {
  approveDonNghiPhep,
  rejectDonNghiPhep,
  cancelDonNghiPhep,
  cancelMyDonNghiPhep,
} from "./donnghiphepService.lifecycle";
import { getLeaveOptionsForEmployee } from "./donnghiphepService.options";
import {
  assertManagementScope,
  scopeListFiltersForUser,
} from "./donnghiphepService.permissions";
import {
  getHanMucForHr,
  adjustHanMuc,
  getLichSuDieuChinhHanMuc,
} from "./donnghiphepService.balance";
import {
  isLoaiNghiPhepNam,
  isLoaiNghiOmDau,
  matchDieuKien,
  type MucHuong,
} from "../../utils/quydinhnghiphep";
import { chamcongPeriodGuard } from "../chamcongPeriodGuard";

const getAllDonNghiPhep = async (filters: any = {}, user: any = {}) => {
  const scoped = await scopeListFiltersForUser(filters, user);
  const data = await donnghiphepRepository.getDataDonNghiPhep(scoped);
  return data.map(donnghiphepMapper.toResponse);
};

const getMyDonNghiPhep = async (user: any = {}, filters: any = {}) => {
  if (!user.cccd) throw new Error("UNAUTHENTICATED");
  const data = await donnghiphepRepository.getDataDonNghiPhep({
    ...filters,
    cccd_nv: user.cccd,
  });
  return data.map(donnghiphepMapper.toResponse);
};

const getDonNghiPhepDetail = async (id: string, user: any = {}) => {
  const data = await donnghiphepRepository.getDetailDonNghiPhep(id);
  if (!data) throw new Error("NOT_FOUND");
  await assertManagementScope(data, user);
  return donnghiphepMapper.toDetailResponse(data);
};

const getMyDonNghiPhepDetail = async (id: string, user: any = {}) => {
  if (!user.cccd) throw new Error("UNAUTHENTICATED");
  const data = await donnghiphepRepository.getDetailDonNghiPhep(id);
  if (!data || data.cccd_nv !== user.cccd) throw new Error("NOT_FOUND");
  return donnghiphepMapper.toDetailResponse(data);
};

/**
 * Dispatcher — tổng hợp rule 8 nhóm nghỉ (Luật BHXH 2024 + BLLĐ 2019).
 *   1. NV_DA_NGHI_VIEC
 *   2. DON_NGHI_BI_TRUNG (cùng loại, overlap)
 *   3. Maternity (Điều 51/52)
 *   4. Phép năm 12/14/16 (tier)
 *   5. Ốm đau (30/40/60 + nặng nhọc) + Chăm con ốm (20/15)
 *   default: NP_KL (Nghỉ không lương)
 */
const prepareLeaveRequest = async (body: any) => {
  const employee = await nhanVienRepository.findById(body.cccd_nv);
  if (!employee) throw new Error("NHAN_VIEN_NOT_FOUND");

  const loaiNghi = await loainghiphepRepository.getDetailLoaiNghiPhep(body.id_loai_nghi);
  if (!loaiNghi || loaiNghi.trang_thai !== "HOAT_DONG") {
    throw new Error("LOAI_NGHI_PHEP_NOT_FOUND");
  }

  const tuNgay = parseDateInput(body.tu_ngay);
  const nam = dayjs(tuNgay).year();

  // Lấy policy phù hợp (dùng matchDieuKien để khớp theo tier/điều kiện/lý do chi tiết)
  const policies = await donnghiphepRepository.findApplicablePolicies(
    body.id_loai_nghi,
    nam,
    tuNgay,
    body.id_doi_tuong_nghi,
  );
  const policy = policies.find((p: any) =>
    matchDieuKien(p.dieu_kien, {
      employee,
      tuNgay,
      loai_ly_do: body.loai_ly_do,
    })
  ) || null;

  // Lookup đối tượng nghỉ
  let doiTuongNghi = null;
  if (body.id_doi_tuong_nghi) {
    doiTuongNghi = await donnghiphepRepository.findDoiTuongNghiPhep(
      body.id_doi_tuong_nghi,
    );
    if (!doiTuongNghi || doiTuongNghi.trang_thai !== "HOAT_DONG") {
      throw new Error("DOI_TUONG_NGHI_PHEP_NOT_FOUND");
    }
    if (doiTuongNghi.id_loai_nghi !== body.id_loai_nghi) {
      throw new Error("DOI_TUONG_KHONG_THUOC_LOAI_NGHI");
    }
    if (!canUseMaternityTarget(employee, doiTuongNghi)) {
      throw new Error("DOI_TUONG_THAI_SAN_KHONG_PHU_HOP_GIOI_TINH");
    }
  } else if (isMaternityLeave(loaiNghi) && employee.gioi_tinh === true) {
    throw new Error("NAM_KHONG_DUOC_TAO_NGHI_THAI_SAN_LAO_DONG_NU");
  }

  // Guard chung: NV nghỉ việc + overlap
  await checkLeaveRequestGuards({ employee, body, loaiNghi });

  // Nghi nua ngay khong ap dung cho thai san/kham thai/duong suc (thoi gian co dinh, nhieu ngay)
  if (["SANG", "CHIEU"].includes(String(body.buoi_nghi || "").toUpperCase())) {
    const doiTuongCode = String(doiTuongNghi?.id_doi_tuong_nghi || "").toUpperCase();
    if (isMaternityLeave(loaiNghi) || ["DT_DS_OM", "DT_DS_TS"].includes(doiTuongCode)) {
      throw new Error("NGHI_NUA_NGAY_KHONG_AP_DUNG");
    }
  }

  // === Route 1: Maternity (Điều 51/52 BHXH 2024) ===
  if (isMaternityLeave(loaiNghi) && doiTuongNghi) {
    const maternity = await resolveMaternityLeaveBody({
      body,
      loaiNghi,
      doiTuongNghi,
      policy,
      employee,
    });
    if (maternity) return maternity;
  }

  // === Route 2: Phép năm (12/14/16) ===
  if (isLoaiNghiPhepNam(loaiNghi.ma_loai)) {
    return await resolvePhepNamBody({ body, loaiNghi, policy, employee, tuNgay, nam });
  }

  // === Route 3: Ốm đau / Chăm con ốm (BHXH Điều 38, 39, 40) ===
  if (isLoaiNghiOmDau(loaiNghi.ma_loai)) {
    return await resolveOmDauBody({ body, policy, doiTuongNghi, employee, tuNgay });
  }

  // === Default: NP_KL (Nghỉ không lương) ===
  let denNgay = body.den_ngay ? parseDateInput(body.den_ngay) : null;
  if (!denNgay && policy) {
    denNgay = dayjs(tuNgay).add(Number(policy.so_ngay) - 1, "day").toDate();
  }
  if (!denNgay) throw new Error("DEN_NGAY_REQUIRED");
  const soNgayYeuCau = countLeaveDays(tuNgay, denNgay, body.buoi_nghi);
  if (soNgayYeuCau <= 0) throw new Error("INVALID_DATE_RANGE");

  if (doiTuongNghi) {
    if (!policy) throw new Error("CHINH_SACH_NGHI_PHEP_NOT_FOUND");
    if (soNgayYeuCau > Number(policy.so_ngay)) throw new Error("VUOT_SO_NGAY_CHINH_SACH");
    return {
      den_ngay: denNgay,
      so_ngay_yeu_cau: soNgayYeuCau,
      id_chinh_sach: policy.id_chinh_sach,
      id_han_muc: null,
      tuoi_thai: null,
      lan_kham_thai: null,
      so_ngay_lam_viec: null,
      la_sinh_con: false,
      muc_huong_luong: null as unknown as MucHuong,
      nhom_dieu_kien: null as unknown as string,
    };
  }

  // Nghi khong luong (huong_luong=false) khong co han muc ca nhan theo nam —
  // HR duyet tung don la co che kiem soat duy nhat, khong yeu cau quota.
  if (loaiNghi.huong_luong === false) {
    return {
      den_ngay: denNgay,
      so_ngay_yeu_cau: soNgayYeuCau,
      id_chinh_sach: policy?.id_chinh_sach || null,
      id_han_muc: null,
      tuoi_thai: null,
      lan_kham_thai: null,
      so_ngay_lam_viec: null,
      la_sinh_con: false,
      muc_huong_luong: null as unknown as MucHuong,
      nhom_dieu_kien: null as unknown as string,
    };
  }

  const hanMuc = await donnghiphepRepository.findHanMuc(
    body.cccd_nv,
    body.id_loai_nghi,
    nam,
  );
  if (!hanMuc) throw new Error("HAN_MUC_NGHI_PHEP_NOT_FOUND");
  if (Number(hanMuc.so_ngay_con_lai) < soNgayYeuCau) throw new Error("KHONG_DU_NGAY_PHEP");

  return {
    den_ngay: denNgay,
    so_ngay_yeu_cau: soNgayYeuCau,
    id_chinh_sach: policy?.id_chinh_sach || null,
    id_han_muc: hanMuc.id_han_muc,
    tuoi_thai: null,
    lan_kham_thai: null,
    so_ngay_lam_viec: null,
    la_sinh_con: false,
    muc_huong_luong: null as unknown as MucHuong,
    nhom_dieu_kien: null as unknown as string,
  };
};

const createDonNghiPhep = async (rawBody: any) => {
  const body = {
    ...rawBody,
    id_don_nghi:
      rawBody.id_don_nghi ||
      `DN${String((await donnghiphepRepository.countDonNghiPhep()) + 1).padStart(8, "0")}`.slice(0, 10),
  };
  donnghiphepValidation.validateCreateDonNghiPhep(body);
  const exists = await donnghiphepRepository.getDetailDonNghiPhep(body.id_don_nghi);
  if (exists) throw new Error("DUPLICATE_ID");
  const computed = await prepareLeaveRequest(body);
  await chamcongPeriodGuard.assertDateRangeNotClosed(parseDateInput(body.tu_ngay), computed.den_ngay);
  const data = donnghiphepMapper.toCreate(body, computed);
  const result = await donnghiphepRepository.createDonNghiPhep(data);
  return donnghiphepMapper.toResponse(result);
};

const createMyDonNghiPhep = async (body: any, user: any = {}) => {
  if (!user.cccd) throw new Error("UNAUTHENTICATED");
  return createDonNghiPhep({
    ...body,
    cccd_nv: user.cccd,
    cccd_nguoi_tao: user.cccd,
    tao_thay: false,
    ly_do_tao_thay: null,
  });
};

const createLeaveOnBehalf = async (body: any, user: any = {}) => {
  if (!user.cccd) throw new Error("UNAUTHENTICATED");
  if (!body.cccd_nv) throw new Error("NHAN_VIEN_NOT_FOUND");
  if (!String(body.ly_do_tao_thay || "").trim()) throw new Error("LY_DO_TAO_THAY_REQUIRED");
  return createDonNghiPhep({
    ...body,
    cccd_nguoi_tao: user.cccd,
    tao_thay: true,
    ly_do_tao_thay: String(body.ly_do_tao_thay).trim(),
  });
};

/**
 * Ho tro "tao truoc, bo sung sau": nhan vien tao don khong kem chung tu, sau do bo sung
 * duong dan tep dinh kem (giay ra vien, giay khai sinh...) truoc khi don duoc duyet buoc cuoi.
 */
const updateMyDonNghiPhepAttachment = async (id: string, body: any, user: any = {}) => {
  if (!user.cccd) throw new Error("UNAUTHENTICATED");
  const don = await donnghiphepRepository.getDetailDonNghiPhep(id);
  if (!don || don.cccd_nv !== user.cccd) throw new Error("NOT_FOUND");
  if (!["CHO_DUYET", "CHO_HR_DUYET"].includes(don.trang_thai)) {
    throw new Error("DON_KHONG_CHO_DUYET");
  }
  if (!String(body.tep_dinh_kem || "").trim()) throw new Error("TEP_DINH_KEM_REQUIRED");
  if (String(body.tep_dinh_kem).length > 500) throw new Error("TEP_DINH_KEM_QUA_DAI");
  const result = await donnghiphepRepository.updateAttachment(id, String(body.tep_dinh_kem).trim());
  return donnghiphepMapper.toDetailResponse(result);
};

export const donnghiphepService = {
  getAllDonNghiPhep,
  getMyDonNghiPhep,
  getLeaveOptionsForEmployee,
  getDonNghiPhepDetail,
  getMyDonNghiPhepDetail,
  createDonNghiPhep,
  createMyDonNghiPhep,
  createLeaveOnBehalf,
  updateMyDonNghiPhepAttachment,
  approveDonNghiPhep,
  rejectDonNghiPhep,
  cancelDonNghiPhep,
  cancelMyDonNghiPhep,
  getHanMucForHr,
  adjustHanMuc,
  getLichSuDieuChinhHanMuc,
};

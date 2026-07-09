import { chamcongRepository } from "../../repositories/chamcongRepository";
import { chamcongValidation } from "../../validations/chamcongValidation";
import { sinhBangCongThang, xuLyNgayCong } from "./attendanceEngineService";
import {
  classifyOtLoai,
  getNhanSu,
  idKyCong,
  isDirectorOrHrLike,
  isManagerLike,
  maTuTang,
  normalizeDateFilters,
  normalizeRoleText,
  soGio,
} from "./chamcongShared";

const resolveOtApprover = async (user: any) => {
  const employee = await chamcongRepository.getNhanVienWithAccount(user.cccd);
  if (!employee) throw new Error("NHAN_VIEN_NOT_FOUND");
  const nhanSu = getNhanSu(employee);
  const idPb = nhanSu?.id_pban_moi;

  if (isManagerLike(employee, user)) {
    const directors = await chamcongRepository.findApproverCandidates({ excludeCccd: user.cccd });
    const approver = directors.find(isDirectorOrHrLike);
    return { employee, cap_duyet: "GIAM_DOC", cccd_nguoi_duyet: approver?.cccd || null };
  }

  const departmentCandidates = idPb ? await chamcongRepository.findApproverCandidates({ id_pb: idPb, excludeCccd: user.cccd }) : [];
  const manager = departmentCandidates.find((item: any) => isManagerLike(item));
  return { employee, cap_duyet: "TRUONG_PHONG", cccd_nguoi_duyet: manager?.cccd || null };
};

export const createOt = async (body: any, user: any) => {
  chamcongValidation.validateDonOt(body);
  const ngay = new Date(body.ngay);
  const id_ky_cong = idKyCong(ngay.getUTCMonth() + 1, ngay.getUTCFullYear());
  const period = await chamcongRepository.getKyCongById(id_ky_cong);
  const approver = await resolveOtApprover(user);
  const holidays = await chamcongRepository.getHolidays({ nam: ngay.getUTCFullYear(), tu_ngay: ngay, den_ngay: ngay });
  return chamcongRepository.createDonOt({
    id_don_ot: maTuTang("DOT", await chamcongRepository.getMaxDonOtSeq()),
    id_ky_cong: period ? id_ky_cong : null,
    cccd_nv: user.cccd,
    ngay,
    gio_bat_dau: body.gio_bat_dau,
    gio_ket_thuc: body.gio_ket_thuc,
    so_gio_dang_ky: soGio(body.gio_bat_dau, body.gio_ket_thuc),
    // Business: OT chi con 3 loai — tu dong phan loai theo ngay dang ky, khong nhap tay.
    loai_ot: classifyOtLoai(ngay, holidays),
    ly_do: body.ly_do,
    trang_thai: "PENDING",
    cap_duyet: approver.cap_duyet,
    cccd_nguoi_duyet: body.cccd_nguoi_duyet || approver.cccd_nguoi_duyet,
  });
};

export const resolveOt = async (id: string, body: any, user: any) => {
  const don = (await chamcongRepository.getDonOt({})).find((item: any) => item.id_don_ot === id);
  if (!don) throw new Error("DON_OT_NOT_FOUND");
  const roleText = normalizeRoleText(user?.role);
  const isPrivileged = roleText.includes("hr") || roleText.includes("admin") || roleText.includes("giam doc") || roleText.includes("director");
  if (!isPrivileged && don.cccd_nguoi_duyet && don.cccd_nguoi_duyet !== user.cccd) {
    throw new Error("FORBIDDEN");
  }
  const data = await chamcongRepository.updateDonOt(id, {
    trang_thai: ["APPROVED", "RESOLVED"].includes(body.trang_thai) ? "APPROVED" : "REJECTED",
    phan_hoi: body.phan_hoi,
    cccd_nguoi_duyet: user.cccd,
    ngay_duyet: new Date(),
  });
  if (don.id_ky_cong) {
    const period = await chamcongRepository.getKyCongById(don.id_ky_cong);
    if (period?.trang_thai === "OPEN") {
      await xuLyNgayCong(don.id_ky_cong);
      await sinhBangCongThang(don.id_ky_cong, "DRAFT");
    }
  }
  return data;
};

export const getHrDonOt = async (filters: any = {}) => chamcongRepository.getDonOt(normalizeDateFilters(filters));

export const getMyDonOt = async (user: any, filters: any = {}) =>
  chamcongRepository.getDonOt({
    ...normalizeDateFilters(filters),
    cccd_nv: user.cccd,
  });

export const getManagerDonOt = async (user: any, filters: any = {}) =>
  chamcongRepository.getDonOt({ ...normalizeDateFilters(filters), cccd_nguoi_duyet: user.cccd });

export const getBoardDonOt = async (_user: any, filters: any = {}) =>
  chamcongRepository.getDonOt({
    ...normalizeDateFilters(filters),
    cap_duyet: "GIAM_DOC",
  });

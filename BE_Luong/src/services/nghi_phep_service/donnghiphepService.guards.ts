import dayjs from "dayjs";
import { donnghiphepRepository } from "../../repositories/nghi_phep_repo/donnghiphepRepository";
import { holidayRepository } from "../../repositories/nghi_phep_repo/holidayRepository";
import {
  classifyMaternityCase,
  getMaternityDaysByTuoiThai,
  MAX_KHAM_THAI_LAN,
  MAX_KHAM_THAI_NGAY_LAM_VIEC,
} from "../../utils/quydinhthaisan";
import {
  addWorkingDays,
  buildHolidayKey,
  countCalendarDays,
  countWorkingDays,
  HolidaySet,
} from "../../utils/ngaylamviec";
import { parseDateInput } from "../../utils/ngaythang";
import { MUC_HUONG_LUONG } from "../../utils/quydinhnghiphep";

const normalizeText = (value?: string | null) =>
  String(value || "")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toUpperCase();

const isMaternityLeave = (loaiNghi: any) => {
  const key = `${normalizeText(loaiNghi?.ma_loai)} ${normalizeText(loaiNghi?.ten_loai)}`;
  return key.includes("THAI_SAN") || key.includes("THAI SAN");
};

const isKhamThaiTarget = (doiTuong: any) => {
  if (!doiTuong) return false;
  const code = normalizeText(doiTuong.ma_doi_tuong);
  return code === "KHAM_THAI" || code.includes("KHAM THAI");
};

export const canUseMaternityTarget = (employee: any, doiTuong: any) => {
  if (!isMaternityLeave(doiTuong?.loai_nghi_phep)) return true;
  if (isKhamThaiTarget(doiTuong)) return employee.gioi_tinh === false;
  return employee.gioi_tinh === false;
};

export const filterLeaveOptionsByEmployeeGender = (items: any[], employee: any) => {
  const isMale = employee.gioi_tinh === true;
  return items.filter((item) => !isMaternityLeave(item) || !isMale);
};

const buildHolidaySet = (holidays: Date[]): HolidaySet =>
  new Set(holidays.map((d) => buildHolidayKey(d)));

/** buoiNghi: "SANG" | "CHIEU" => 0.5 ngay, chi ap dung khi from/to cung 1 ngay. */
export const countLeaveDays = (from: Date, to: Date, buoiNghi?: string | null) => {
  const days = dayjs(to).startOf("day").diff(dayjs(from).startOf("day"), "day") + 1;
  const normalized = String(buoiNghi || "").toUpperCase();
  if (days === 1 && ["SANG", "CHIEU"].includes(normalized)) return 0.5;
  return days;
};

/**
 * BHXH 2024 + BLLĐ 2019 — guard chung trước khi tạo đơn.
 * - NV đã nghỉ việc: không cho tạo đơn sau ngày nghỉ.
 * - Trùng ngày với đơn cùng loại đang chờ duyệt/đã duyệt → reject.
 */
export const checkLeaveRequestGuards = async (params: {
  employee: any;
  body: any;
  loaiNghi: any;
}) => {
  const { employee, body, loaiNghi } = params;
  const tuNgay = parseDateInput(body.tu_ngay);
  const denNgay = body.den_ngay ? parseDateInput(body.den_ngay) : tuNgay;

  if (employee.ngay_nghi_viec) {
    const ngayNghiViec = dayjs(employee.ngay_nghi_viec).startOf("day");
    if (dayjs(denNgay).startOf("day").isAfter(ngayNghiViec)) {
      throw new Error("NV_DA_NGHI_VIEC");
    }
  }

  const overlaps = await donnghiphepRepository.findOverlappingLeaves(
    employee.cccd,
    tuNgay,
    denNgay,
  );
  const sameType = overlaps.find(
    (o: any) => o.id_loai_nghi === loaiNghi.id_loai_nghi,
  );
  if (sameType) {
    throw new Error("DON_NGHI_BI_TRUNG");
  }
  return { conflicts: overlaps };
};

/**
 * Resolve đơn thai sản/khám thai (Điều 51 + 52 BHXH 2024). Trả null nếu không phải.
 */
export const resolveMaternityLeaveBody = async (params: {
  body: any;
  loaiNghi: any;
  doiTuongNghi: any;
  policy: any;
  employee: any;
}) => {
  const { body, loaiNghi, doiTuongNghi, policy, employee } = params;
  if (!isMaternityLeave(loaiNghi)) return null;

  const tuNgay = parseDateInput(body.tu_ngay);
  const nam = dayjs(tuNgay).year();
  const isKhamThai = isKhamThaiTarget(doiTuongNghi);
  const isMaternityCase = !!doiTuongNghi && !isKhamThai;

  if (isKhamThai) {
    const lanKham = Number(body.lan_kham_thai);
    if (!policy) throw new Error("CHINH_SACH_NGHI_PHEP_NOT_FOUND");

    const daDung = await donnghiphepRepository.countApprovedKhamThaiByEmployee(
      employee.cccd,
      nam,
    );
    if (daDung + 1 > MAX_KHAM_THAI_LAN) {
      throw new Error("VUOT_SO_LAN_KHAM_THAI");
    }
    if (lanKham > MAX_KHAM_THAI_LAN) {
      throw new Error("VUOT_SO_LAN_KHAM_THAI");
    }

    const holidays = await holidayRepository.getHolidaysInRange(
      tuNgay,
      dayjs(tuNgay).add(10, "day").toDate(),
    );
    const holidaySet = buildHolidaySet(holidays);
    const workdays = Number(policy.so_ngay) || MAX_KHAM_THAI_NGAY_LAM_VIEC;
    const denNgay = addWorkingDays(tuNgay, workdays, holidaySet);
    const soNgayLamViec = countWorkingDays(tuNgay, denNgay, holidaySet);

    return {
      den_ngay: denNgay,
      so_ngay_yeu_cau: soNgayLamViec,
      so_ngay_lam_viec: soNgayLamViec,
      id_chinh_sach: policy.id_chinh_sach,
      id_han_muc: null,
      tuoi_thai: null,
      lan_kham_thai: lanKham,
      la_sinh_con: false,
      muc_huong_luong: MUC_HUONG_LUONG.HUONG_BHXH,
      nhom_dieu_kien: "KHAM_THAI",
    };
  }

  if (isMaternityCase) {
    if (!policy) throw new Error("CHINH_SACH_NGHI_PHEP_NOT_FOUND");
    const tuoiThai = Number(body.tuoi_thai);
    const duDieuKienBHXH = Boolean(body.du_dieu_kien_bhxh);
    const caseType = classifyMaternityCase({
      maDoiTuong: doiTuongNghi?.ma_doi_tuong,
      tuoiThai,
      duDieuKienBHXH,
    });
    if (caseType === "KHONG_AP_DUNG") {
      throw new Error("CHINH_SACH_NGHI_PHEP_NOT_FOUND");
    }
    const soNgay = caseType === "SINH_CON" ? 180 : getMaternityDaysByTuoiThai(tuoiThai);
    if (soNgay <= 0) {
      throw new Error("VUOT_SO_NGAY_THAI_LUU");
    }
    const denNgay = dayjs(tuNgay).add(soNgay - 1, "day").toDate();
    const totalCalendar = countCalendarDays(tuNgay, denNgay);
    return {
      den_ngay: denNgay,
      so_ngay_yeu_cau: totalCalendar,
      so_ngay_lam_viec: null,
      id_chinh_sach: policy.id_chinh_sach,
      id_han_muc: null,
      tuoi_thai: tuoiThai,
      lan_kham_thai: null,
      la_sinh_con: caseType === "SINH_CON",
      muc_huong_luong: MUC_HUONG_LUONG.HUONG_BHXH,
      nhom_dieu_kien: caseType,
    };
  }
  return null;
};

export { isMaternityLeave, isKhamThaiTarget };

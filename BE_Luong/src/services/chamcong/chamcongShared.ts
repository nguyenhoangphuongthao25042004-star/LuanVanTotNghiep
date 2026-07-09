import { chamcongRepository } from "../../repositories/chamcongRepository";

// --- Date/time helpers dung chung cho toan bo module cham cong ---

export const thangNgay = (thang: number, nam: number) => new Date(Date.UTC(nam, thang, 0, 12)).getUTCDate();
export const businessDate = (nam: number, thang: number, ngay: number) => new Date(Date.UTC(nam, thang - 1, ngay, 12));
export const dauThang = (thang: number, nam: number) => businessDate(nam, thang, 1);
export const cuoiThang = (thang: number, nam: number) => businessDate(nam, thang, thangNgay(thang, nam));
export const ngayKey = (date: Date) =>
  `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
export const idKyCong = (thang: number, nam: number) => `${nam}-${String(thang).padStart(2, "0")}`;
export const nextMonth = (thang: number, nam: number) =>
  thang === 12 ? { thang: 1, nam: nam + 1 } : { thang: thang + 1, nam };
export const maTuTang = (prefix: string, count: number, maxLength = 18) =>
  `${prefix}${String(count + 1).padStart(maxLength - prefix.length, "0")}`.slice(0, maxLength);
export const idNgayCong = (id_ky_cong: string, cccd_nv: string, day: number) =>
  `NC${id_ky_cong.replace("-", "")}${cccd_nv.slice(-4)}${String(day).padStart(2, "0")}`.slice(0, 18);
export const idBangCong = (id_ky_cong: string, cccd_nv: string) =>
  `BCT${id_ky_cong.replace("-", "")}${cccd_nv.slice(-7)}`.slice(0, 18);

export const vietnamDateParts = (date = new Date()) => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const value = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);
  return { nam: value("year"), thang: value("month"), ngay: value("day") };
};

export const daDenNgayChot = (kyCong: any, now = new Date()) => {
  const current = vietnamDateParts(now);
  const closingDay = Math.min(Number(kyCong.ngay_chot_cong), thangNgay(kyCong.thang, kyCong.nam));
  return (
    current.nam > Number(kyCong.nam) ||
    (current.nam === Number(kyCong.nam) &&
      (current.thang > Number(kyCong.thang) ||
        (current.thang === Number(kyCong.thang) && current.ngay >= closingDay)))
  );
};

export const getNhanSu = (employee: any) => employee?.quyet_dinh_nhan_su?.[0];
export const thu = (date: Date) => ["CN", "T2", "T3", "T4", "T5", "T6", "T7"][date.getUTCDay()];
export const startOfDay = (date: Date) => new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 12));
export const phut = (time: string) => {
  const [h, m] = String(time).split(":").map(Number);
  return h * 60 + m;
};
export const gioTuPhut = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
export const soGio = (from: string, to: string) => Math.max(0, (phut(to) - phut(from)) / 60);
export const laCuoiTuan = (date: Date) => [0, 6].includes(date.getUTCDay());

export const isHoliday = (date: Date, holidays: any[]) => {
  const day = startOfDay(date).getTime();
  return holidays.some((holiday) => {
    const from = startOfDay(new Date(holiday.ngay_bat_dau || holiday.ngay)).getTime();
    const to = startOfDay(new Date(holiday.ngay_ket_thuc || holiday.ngay_bat_dau || holiday.ngay)).getTime();
    return day >= from && day <= to;
  });
};

/** Business: OT chi con 3 loai — NGAY_THUONG / NGAY_NGHI (cuoi tuan) / NGAY_LE (tu dong
 * phan loai theo ngay). Ma loai khop voi cau_hinh_ot.loai_ot da seed san. */
export const classifyOtLoai = (date: Date, holidays: any[] = []): "NGAY_LE" | "NGAY_NGHI" | "NGAY_THUONG" => {
  if (isHoliday(date, holidays)) return "NGAY_LE";
  if (laCuoiTuan(date)) return "NGAY_NGHI";
  return "NGAY_THUONG";
};

/** So phut giao nhau giua [aStart,aEnd) va [bStart,bEnd) tren truc phut-trong-ngay 0..1440,
 * ho tro khung ban dem vat qua nua dem (vd 22:00 -> 06:00) bang cach cong 1440 cho moc ket thuc nho hon bat dau. */
export const overlapMinutes = (aStartMin: number, aEndMinRaw: number, bStartMin: number, bEndMinRaw: number) => {
  const aEndMin = aEndMinRaw <= aStartMin ? aEndMinRaw + 1440 : aEndMinRaw;
  const bEndMin = bEndMinRaw <= bStartMin ? bEndMinRaw + 1440 : bEndMinRaw;
  const candidates: Array<[number, number]> = [
    [bStartMin, bEndMin],
    [bStartMin - 1440, bEndMin - 1440],
    [bStartMin + 1440, bEndMin + 1440],
  ];
  let overlap = 0;
  for (const [bs, be] of candidates) {
    const start = Math.max(aStartMin, bs);
    const end = Math.min(aEndMin, be);
    if (end > start) overlap += end - start;
  }
  return overlap;
};

export const normalizeDateFilters = (filters: any = {}) => {
  const thang = filters.thang ? Number(filters.thang) : undefined;
  const nam = filters.nam ? Number(filters.nam) : undefined;
  return {
    ...filters,
    ...(thang && nam ? { tu_ngay: dauThang(thang, nam), den_ngay: cuoiThang(thang, nam) } : {}),
    ...(filters.tu_ngay ? { tu_ngay: new Date(String(filters.tu_ngay)) } : {}),
    ...(filters.den_ngay ? { den_ngay: new Date(String(filters.den_ngay)) } : {}),
  };
};

export const assertKyCongOpen = async (id_ky_cong: string) => {
  const kyCong = await chamcongRepository.getKyCongById(id_ky_cong);
  if (!kyCong) throw new Error("KY_CONG_NOT_FOUND");
  if (kyCong.trang_thai !== "OPEN") throw new Error("KY_CONG_CLOSED");
  return kyCong;
};

export const getManagerDepartment = async (user: any) => {
  const manager = await chamcongRepository.getNhanVienWithAccount(user.cccd);
  const idPb = getNhanSu(manager)?.id_pban_moi;
  if (!idPb) throw new Error("MANAGER_DEPARTMENT_NOT_FOUND");
  return idPb;
};

// --- Role helpers dung chung (OT + ngoai le can nhan dien truong phong/HR/giam doc) ---

export const normalizeRoleText = (value: any) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");

export const getEmployeeRoleText = (employee: any, user?: any) =>
  normalizeRoleText(user?.role || employee?.tai_khoan?.vai_tro?.ten_vai_tro || employee?.quyet_dinh_nhan_su?.[0]?.chuc_vu?.ten_chuc_vu);

export const isManagerLike = (employee: any, user?: any) => {
  const roleText = getEmployeeRoleText(employee, user);
  const positionText = normalizeRoleText(employee?.quyet_dinh_nhan_su?.[0]?.chuc_vu?.ten_chuc_vu);
  return roleText.includes("truong phong") || roleText.includes("manager") || positionText.includes("truong phong");
};

export const isDirectorOrHrLike = (employee: any) => {
  const roleText = getEmployeeRoleText(employee);
  const positionText = normalizeRoleText(employee?.quyet_dinh_nhan_su?.[0]?.chuc_vu?.ten_chuc_vu);
  return (
    roleText.includes("giam doc") ||
    roleText.includes("director") ||
    roleText.includes("admin") ||
    roleText.includes("hr") ||
    positionText.includes("giam doc")
  );
};

/** HR/Admin/Giam doc — dung chung logic voi resolveOtApprover de nhan dien nguoi xu ly co phai HR khong. */
export const isHrLikeApprover = (user: any = {}) => {
  const roleText = normalizeRoleText(user?.role);
  return roleText.includes("hr") || roleText.includes("admin") || roleText.includes("giam doc") || roleText.includes("director");
};

import dayjs from "dayjs";

/**
 * Mirror từ BE_Luong/src/utils/ngaylamviec.ts — dùng cho client-side preview.
 * Lưu ý: BE là nguồn chính thức; util FE này dùng để hiển thị số ngày dự kiến
 * cho người dùng trước khi gửi đơn.
 */
export type HolidaySet = Set<string>;

const toHolidayKey = (d: Date | string) => dayjs(d).format("YYYY-MM-DD");

export const buildHolidayKey = toHolidayKey;

export const buildHolidaySet = (holidays: Array<Date | string>): HolidaySet =>
  new Set(holidays.map((d) => buildHolidayKey(d)));

export const isWorkingDay = (date: Date, holidays: HolidaySet): boolean => {
  const d = dayjs(date);
  const dow = d.day(); // 0=CN, 6=T7
  if (dow === 0 || dow === 6) return false;
  if (holidays.has(toHolidayKey(d.toDate()))) return false;
  return true;
};

export const countWorkingDays = (
  from: Date,
  to: Date,
  holidays: HolidaySet,
): number => {
  const start = dayjs(from).startOf("day");
  const end = dayjs(to).startOf("day");
  if (end.isBefore(start, "day")) return 0;
  let count = 0;
  let cursor = start;
  while (!cursor.isAfter(end, "day")) {
    if (isWorkingDay(cursor.toDate(), holidays)) count += 1;
    cursor = cursor.add(1, "day");
  }
  return count;
};

export const addWorkingDays = (
  from: Date,
  workdaysToAdd: number,
  holidays: HolidaySet,
): Date => {
  const target = Math.max(0, Math.floor(workdaysToAdd));
  if (target === 0) return dayjs(from).startOf("day").toDate();
  let count = 0;
  let cursor = dayjs(from).startOf("day");
  if (isWorkingDay(cursor.toDate(), holidays)) count = 1;
  while (count < target) {
    cursor = cursor.add(1, "day");
    if (isWorkingDay(cursor.toDate(), holidays)) count += 1;
  }
  return cursor.toDate();
};

export const countCalendarDays = (from: Date, to: Date): number => {
  const start = dayjs(from).startOf("day");
  const end = dayjs(to).startOf("day");
  if (end.isBefore(start, "day")) return 0;
  return end.diff(start, "day") + 1;
};

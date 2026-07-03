import dayjs from "dayjs";

/**
 * Đếm số ngày theo dương lịch giữa 2 mốc (tính cả 2 đầu).
 * Theo Luật BHXH 2024, nghỉ thai lưu/sảy thai tính cả T7/CN/lễ/Tết → dùng calendarDays.
 */
export const countCalendarDays = (from: Date, to: Date): number => {
  const start = dayjs(from).startOf("day");
  const end = dayjs(to).startOf("day");
  if (end.isBefore(start, "day")) return 0;
  return end.diff(start, "day") + 1;
};

/**
 * Tập ngày lễ theo chuỗi YYYY-MM-DD.
 */
export type HolidaySet = Set<string>;

const toHolidayKey = (d: Date | string) => dayjs(d).format("YYYY-MM-DD");

/**
 * Kiểm tra 1 ngày có phải ngày làm việc (không phải T7/CN và không trùng lễ).
 */
export const isWorkingDay = (date: Date, holidays: HolidaySet): boolean => {
  const d = dayjs(date);
  const dow = d.day(); // 0=CN, 6=T7
  if (dow === 0 || dow === 6) return false;
  if (holidays.has(toHolidayKey(d.toDate()))) return false;
  return true;
};

/**
 * Đếm số ngày làm việc giữa 2 mốc (tính cả 2 đầu).
 * Theo Luật BHXH 2024, nghỉ khám thai tính theo ngày làm việc, không tính T7/CN/lễ/Tết.
 */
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

/**
 * Cộng thêm N ngày làm việc kể từ `from`, trả về ngày kết thúc.
 * Nếu N <= 0 trả về `from`.
 */
export const addWorkingDays = (
  from: Date,
  workdaysToAdd: number,
  holidays: HolidaySet,
): Date => {
  const target = Math.max(0, Math.floor(workdaysToAdd));
  if (target === 0) return dayjs(from).startOf("day").toDate();
  let count = 0;
  let cursor = dayjs(from).startOf("day");
  // Include `from` if it is a working day (the day itself counts as day 1)
  if (isWorkingDay(cursor.toDate(), holidays)) count = 1;
  while (count < target) {
    cursor = cursor.add(1, "day");
    if (isWorkingDay(cursor.toDate(), holidays)) count += 1;
  }
  return cursor.toDate();
};

export const buildHolidayKey = toHolidayKey;

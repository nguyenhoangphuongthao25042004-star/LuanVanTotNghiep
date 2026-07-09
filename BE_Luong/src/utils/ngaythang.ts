import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import utc from "dayjs/plugin/utc";

dayjs.extend(customParseFormat);
dayjs.extend(utc);

const DATE_FORMAT = "DD/MM/YYYY";

export const isValidDateInput = (value: any) => {
  if (value instanceof Date) return !Number.isNaN(value.getTime());
  if (typeof value !== "string") return false;
  return dayjs(value, DATE_FORMAT, true).isValid();
};

// NOTE: DB columns for these values are `@db.Date` (date-only). Building the
// Date object from *local* midnight (the old `dayjs(...).toDate()` approach)
// caused an off-by-one-day bug: on any server whose local timezone is ahead
// of UTC (e.g. Asia/Ho_Chi_Minh, UTC+7), local midnight of day D serializes
// to `D-1 17:00:00Z`, and the pg driver stores the UTC calendar date (D-1)
// instead of D. We instead always build/read dates using their UTC
// year/month/day so the stored calendar date matches the input exactly,
// independent of the server's local timezone.
export const parseDateInput = (value: any) => {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return value;
    return new Date(Date.UTC(value.getFullYear(), value.getMonth(), value.getDate()));
  }
  const parsed = dayjs(value, DATE_FORMAT, true);
  if (!parsed.isValid()) return new Date(NaN);
  return new Date(Date.UTC(parsed.year(), parsed.month(), parsed.date()));
};

export const formatDateOutput = (value: any) => {
  return value ? dayjs.utc(value).format(DATE_FORMAT) : null;
};

export const getTodayDate = () => {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
};

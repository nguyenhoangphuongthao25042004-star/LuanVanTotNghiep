import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";

dayjs.extend(customParseFormat);

const DATE_FORMAT = "DD/MM/YYYY";

export const isValidDateInput = (value: any) => {
  if (value instanceof Date) return !Number.isNaN(value.getTime());
  if (typeof value !== "string") return false;
  return dayjs(value, DATE_FORMAT, true).isValid();
};

export const parseDateInput = (value: any) => {
  if (value instanceof Date) return value;
  return dayjs(value, DATE_FORMAT, true).startOf("day").toDate();
};

export const formatDateOutput = (value: any) => {
  return value ? dayjs(value).format(DATE_FORMAT) : null;
};

export const getTodayDate = () => {
  return dayjs().startOf("day").toDate();
};

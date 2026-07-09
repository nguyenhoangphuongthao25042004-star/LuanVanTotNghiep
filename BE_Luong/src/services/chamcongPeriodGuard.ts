import { prisma } from "../config/prisma";

const monthKeysBetween = (from: Date, to: Date) => {
  const keys: Array<{ thang: number; nam: number }> = [];
  const cursor = new Date(from.getFullYear(), from.getMonth(), 1);
  const end = new Date(to.getFullYear(), to.getMonth(), 1);
  while (cursor <= end) {
    keys.push({ thang: cursor.getMonth() + 1, nam: cursor.getFullYear() });
    cursor.setMonth(cursor.getMonth() + 1);
  }
  return keys;
};

const assertDateRangeNotClosed = async (fromInput: Date | string, toInput: Date | string) => {
  const from = new Date(fromInput);
  const to = new Date(toInput);
  const months = monthKeysBetween(from, to);
  const closed = await prisma.ky_cong.findFirst({
    where: {
      trang_thai: "CLOSED",
      OR: months.map((item) => ({ thang: item.thang, nam: item.nam })),
    },
  });
  if (closed) throw new Error("KY_CONG_CLOSED");
};

export const chamcongPeriodGuard = {
  assertDateRangeNotClosed,
  monthKeysBetween,
};

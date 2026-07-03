import { prisma } from "../../config/prisma";

/**
 * Trả về mảng Date các ngày lễ đang hoạt động overlap với [from, to].
 * Lưu ý: mỗi record `ngay_nghi_le` có thể bao gồm nhiều ngày (ngay_bat_dau..ngay_ket_thuc),
 * nên sẽ expand từng ngày một.
 */
const getHolidaysInRange = async (from: Date, to: Date): Promise<Date[]> => {
  const holidays = await prisma.ngay_nghi_le.findMany({
    where: {
      trang_thai: "HOAT_DONG",
      ngay_bat_dau: { lte: to },
      OR: [{ ngay_ket_thuc: null }, { ngay_ket_thuc: { gte: from } }],
    },
    select: { ngay_bat_dau: true, ngay_ket_thuc: true, ngay: true },
  });

  const result: Date[] = [];
  const startMs = new Date(from).setHours(0, 0, 0, 0);
  const endMs = new Date(to).setHours(23, 59, 59, 999);

  for (const h of holidays) {
    const batDau = new Date(h.ngay_bat_dau as any);
    const ketThuc = h.ngay_ket_thuc
      ? new Date(h.ngay_ket_thuc as any)
      : new Date(h.ngay as any);
    const first = batDau.getTime() < startMs ? new Date(startMs) : batDau;
    const last = ketThuc.getTime() > endMs ? new Date(endMs) : ketThuc;
    const cursor = new Date(first);
    while (cursor.getTime() <= last.getTime()) {
      result.push(new Date(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }
  }
  return result;
};

export const holidayRepository = {
  getHolidaysInRange,
};

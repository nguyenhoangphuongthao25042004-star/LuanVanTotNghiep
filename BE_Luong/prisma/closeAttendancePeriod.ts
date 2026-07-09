/**
 * Chot bang cong thang cho 1 ky cong cu the, dung cho demo. Chot cham cong "that" qua UI bi
 * chan boi ngay-thang thuc te (server dang o thang 7/2026; xem `daDenNgayChot` trong
 * chamcongService.ts) - va cang khong the du doan chinh xac luc chay demo, vi
 * resetDemoData.ts da chu dong day `ngay_chot_cong` ve 31 de tranh scheduler tu dong khoa
 * som giua chung demo. Script nay mo phong "HR da chot so" bang cach ghi thang truc tiep,
 * dung cho ca thang 7 va thang 8 khi chay lai luong demo tu dau.
 *
 * Chay: npx tsx prisma/closeAttendancePeriod.ts 2026-07
 *       npx tsx prisma/closeAttendancePeriod.ts 2026-08
 */
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client/index";
import { PrismaPg } from "@prisma/adapter-pg";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

const HR = "074085530627";

const main = async () => {
  const idKyCong = process.argv[2];
  if (!idKyCong) {
    console.error("Thieu tham so id_ky_cong, vi du: npx tsx prisma/closeAttendancePeriod.ts 2026-07");
    process.exitCode = 1;
    return;
  }

  const kyCong = await prisma.ky_cong.findUniqueOrThrow({ where: { id_ky_cong: idKyCong } });
  if (kyCong.trang_thai !== "OPEN") {
    console.log(`Ky cong ${idKyCong} da o trang_thai ${kyCong.trang_thai}, khong can chot lai.`);
    return;
  }
  await prisma.bang_cong_thang.updateMany({
    where: { id_ky_cong: idKyCong },
    data: {
      trang_thai: "LOCKED",
      xac_nhan_nhan_vien: "DA_XAC_NHAN",
      ngay_xac_nhan_nhan_vien: new Date(),
      xac_nhan_truong_phong: "DA_XAC_NHAN",
      ngay_xac_nhan_truong_phong: new Date(),
    },
  });
  await prisma.ky_cong.update({
    where: { id_ky_cong: idKyCong },
    data: { trang_thai: "CLOSED", dong_luc: new Date(), cccd_nguoi_chot: HR },
  });
  console.log(`Da chot bang cong ${idKyCong} -> co the tao/sinh Ky luong tuong ung.`);
};

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

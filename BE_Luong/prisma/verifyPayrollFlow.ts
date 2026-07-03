import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client/index";
import { PrismaPg } from "@prisma/adapter-pg";
import { chamcongService } from "../src/services/chamcongService";
import { bangluongService } from "../src/services/bangluongService";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

const prepareAttendanceForClosing = async (idKyCong: string) => {
  await prisma.don_bo_sung_cong.updateMany({
    where: { id_ky_cong: idKyCong, trang_thai: { in: ["PENDING", "APPROVED"] } },
    data: { trang_thai: "REJECTED", phan_hoi_hr: "Verification script resolves pending request" },
  });
  await prisma.bang_cong_thang.updateMany({
    where: { id_ky_cong: idKyCong },
    data: {
      xac_nhan_nhan_vien: "DA_XAC_NHAN",
      ngay_xac_nhan_nhan_vien: new Date(),
      xac_nhan_truong_phong: "TRUONG_PHONG_DA_XAC_NHAN",
      ngay_xac_nhan_truong_phong: new Date(),
    },
  });
};

const generateAndLockPayroll = async (thang: number, nam: number, hrCccd: string) => {
  const id = `KL${nam}${String(thang).padStart(2, "0")}`;
  await bangluongService.createKyLuong({ thang, nam }, { cccd: hrCccd });
  await bangluongService.generatePayroll(id);
  await bangluongService.submitKyLuong(id);
  await bangluongService.approveKyLuong(id, { cccd: hrCccd });
  await bangluongService.publishKyLuong(id);
  await bangluongService.lockKyLuong(id);
  return id;
};

const main = async () => {
  const hr = await prisma.nhan_vien.findFirst({
    where: { tai_khoan: { vai_tro: { ten_vai_tro: "hr" } } },
  });
  if (!hr) throw new Error("HR seed account not found");

  await prepareAttendanceForClosing("2026-05");
  await chamcongService.hrLockBang("2026-05", { cccd: hr.cccd });
  await generateAndLockPayroll(5, 2026, hr.cccd);

  await chamcongService.createBang(
    { thang: 6, nam: 2026, so_ngay_cong_chuan: 22, ngay_chot_cong: 10 },
    { cccd: hr.cccd },
  );
  await prepareAttendanceForClosing("2026-06");
  await chamcongService.hrLockBang("2026-06", { cccd: hr.cccd });
  await generateAndLockPayroll(6, 2026, hr.cccd);

  const maternity = await prisma.nv_doi_tuong.findUnique({ where: { id_nv_doi_tuong: "NVDTTS001" } });
  if (!maternity) throw new Error("Maternity seed target not found");
  const payslips = await prisma.phieu_luong.findMany({
    where: { cccd_nv: maternity.cccd_nv, id_ky_luong: { in: ["KL202605", "KL202606"] } },
    orderBy: { id_ky_luong: "asc" },
  });
  const rewardEmployee = await prisma.quyet_dinh_thuong_phat.findUnique({ where: { id_qd_tp: "QDTPMAY001" } });
  const rewardPayslips = rewardEmployee
    ? await prisma.phieu_luong.findMany({
        where: { cccd_nv: rewardEmployee.cccd_nv, id_ky_luong: { in: ["KL202605", "KL202606"] } },
        orderBy: { id_ky_luong: "asc" },
      })
    : [];

  console.log(JSON.stringify({
    maternity: payslips.map((item) => ({
      ky: item.id_ky_luong,
      ngay_thai_san: Number(item.so_ngay_nghi_thai_san),
      luong_thoi_gian: Number(item.luong_thoi_gian),
      tro_cap: Number(item.tong_phu_cap),
      luong_dong_bhxh: Number(item.luong_dong_bao_hiem),
      tien_bhxh: Number(item.tien_bao_hiem),
      chi_tiet_phu_cap: item.chi_tiet_phu_cap,
    })),
    rewardCarryOver: rewardPayslips.map((item) => ({
      ky: item.id_ky_luong,
      tong_thuong: Number(item.tong_thuong),
    })),
  }, null, 2));
};

main()
  .finally(async () => prisma.$disconnect());

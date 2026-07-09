/**
 * Reset toan bo du lieu demo thang 7/2026 va thang 8/2026 ve trang thai sach de chay lai
 * demo UI (FE_Luong/uat) tu dau. Gop thay cho resetAugustDemo.ts / _resetMonth8ForUiDemo.ts
 * (chi phu thang 8) - ban nay phu ca 2 thang vi demo hien ke chuyen xuyen suot ky luong
 * thang 7 -> thang 8.
 *
 * Xoa: ky luong KL202607/KL202608 + phieu luong + phien ban + phan hoi luong, tong hop thu
 * nhap thang 7/8 (THTN202607/THTN202608), gan KPI P3 thang 7/8, phieu danh gia nang luc (+ ky
 * danh gia nang luc) co ngay bat dau trong thang 7/8, don nghi phep + nv_doi_tuong phat sinh trong thang
 * 7/8, log cham cong + don OT phat sinh trong thang 7/8, ngay_cong/bang_cong_thang thang 7/8
 * (dua ve DRAFT/0), ky_cong 2026-07 va 2026-08 dua ve OPEN.
 *
 * Luu y: day la reset pham vi CA THANG (khong chi rieng cac nhan vien demo), giong dung
 * pham vi ma resetAugustDemo.ts cu da ap dung cho thang 8 - dung cho DB demo/dev.
 *
 * Chay: npx tsx prisma/resetDemoData.ts  (hoac: npm run demo:reset)
 */
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client/index";
import { PrismaPg } from "@prisma/adapter-pg";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

const JUL_START = new Date(Date.UTC(2026, 6, 1));
const SEP_START = new Date(Date.UTC(2026, 8, 1));

const KY_LUONG_IDS = ["KL202607", "KL202608"];
const KY_CONG_IDS = ["2026-07", "2026-08"];
const THANG_NAM = [
  { thang: 7, nam: 2026 },
  { thang: 8, nam: 2026 },
];
const HAN_MUC_IDS = ["HM20260701", "HM20260702", "HM20260801", "HM20260802"];

const resetPayroll = async () => {
  await prisma.phieu_luong_phien_ban.deleteMany({ where: { phieu_luong: { id_ky_luong: { in: KY_LUONG_IDS } } } });
  await prisma.phan_hoi_phieu_luong.deleteMany({ where: { id_ky_luong: { in: KY_LUONG_IDS } } });
  await prisma.phieu_luong.deleteMany({ where: { id_ky_luong: { in: KY_LUONG_IDS } } });
  await prisma.ky_luong.deleteMany({ where: { id_ky_luong: { in: KY_LUONG_IDS } } });
};

const resetTongHopThuNhap = async () => {
  const ids = KY_CONG_IDS.map((id) => `THTN${id.replace("-", "")}`); // THTN202607 / THTN202608
  await prisma.phan_hoi_thu_nhap.deleteMany({ where: { id_tong_hop: { in: ids } } });
  await prisma.chi_tiet_tong_hop_thu_nhap.deleteMany({ where: { id_tong_hop: { in: ids } } });
  await prisma.tong_hop_thu_nhap.deleteMany({ where: { id_tong_hop: { in: ids } } });
};

const resetP3 = async () => {
  for (const { thang, nam } of THANG_NAM) {
    await prisma.chi_tiet_gan_kpi_p3.deleteMany({ where: { gan_kpi_p3: { thang, nam } } });
    await prisma.phan_hoi_kpi_p3.deleteMany({ where: { gan_kpi_p3: { thang, nam } } });
    await prisma.gan_kpi_p3.deleteMany({ where: { thang, nam } });
  }
};

const resetP2 = async () => {
  const kyDanhGia = await prisma.ky_danh_gia_nang_luc.findMany({
    where: { ngay_bat_dau: { gte: JUL_START, lt: SEP_START } },
    select: { id: true },
  });
  const kyIds = kyDanhGia.map((k) => k.id);
  if (kyIds.length) {
    await prisma.phan_hoi_danh_gia_nang_luc.deleteMany({ where: { phieu: { id_ky: { in: kyIds } } } });
    await prisma.chi_tiet_phieu_danh_gia_nang_luc.deleteMany({ where: { phieu: { id_ky: { in: kyIds } } } });
    await prisma.phieu_danh_gia_nang_luc.deleteMany({ where: { id_ky: { in: kyIds } } });
    await prisma.danh_sach_nv_danh_gia_nang_luc.deleteMany({ where: { id_ky: { in: kyIds } } });
    await prisma.ky_danh_gia_nang_luc_pb.deleteMany({ where: { id_ky: { in: kyIds } } });
    await prisma.ky_danh_gia_nang_luc_cv.deleteMany({ where: { id_ky: { in: kyIds } } });
    await prisma.ky_danh_gia_nang_luc.deleteMany({ where: { id: { in: kyIds } } });
  }
};

const resetNghiPhep = async () => {
  await prisma.nv_doi_tuong.deleteMany({ where: { ngay_bat_dau: { gte: JUL_START, lt: SEP_START } } });
  await prisma.don_nghi_phep.deleteMany({ where: { tu_ngay: { gte: JUL_START, lt: SEP_START } } });
  await prisma.han_muc_nghi_phep_nv.deleteMany({ where: { id_han_muc: { in: HAN_MUC_IDS } } });
};

const resetChamCong = async () => {
  await prisma.don_ot.deleteMany({ where: { ngay: { gte: JUL_START, lt: SEP_START } } });
  await prisma.log_cham_cong.deleteMany({ where: { ngay_log: { gte: JUL_START, lt: SEP_START } } });

  // lich_su_dieu_chinh_cong RESTRICTs deletes of ngay_cong (and references don_bo_sung_cong),
  // so both must be cleared before ngay_cong can be deleted below.
  await prisma.lich_su_dieu_chinh_cong.deleteMany({ where: { ngay_cong: { id_ky_cong: { in: KY_CONG_IDS } } } });
  await prisma.don_bo_sung_cong.deleteMany({ where: { id_ky_cong: { in: KY_CONG_IDS } } });

  for (const idKyCong of KY_CONG_IDS) {
    await prisma.ngay_cong.deleteMany({ where: { id_ky_cong: idKyCong } });
    await prisma.bang_cong_thang.updateMany({
      where: { id_ky_cong: idKyCong },
      data: {
        trang_thai: "DRAFT",
        so_ngay_cong_thuc_te: 0,
        so_gio_ot_thuc_te: 0,
        so_ngay_nghi_huong_luong: 0,
        so_ngay_nghi_khong_luong: 0,
        so_ngay_nghi_om: 0,
        so_ngay_nghi_thai_san: 0,
        so_lan_di_muon: 0,
        tong_phut_di_muon: 0,
        so_lan_ve_som: 0,
        tong_phut_ve_som: 0,
        xac_nhan_nhan_vien: "CHO_XAC_NHAN",
        ngay_xac_nhan_nhan_vien: null,
        xac_nhan_truong_phong: "CHO_TRUONG_PHONG_XAC_NHAN",
        ngay_xac_nhan_truong_phong: null,
      },
    });
    await prisma.ky_cong.update({
      where: { id_ky_cong: idKyCong },
      // ngay_chot_cong pushed past end-of-month: chamcongService's hourly autoLockDueBang
      // scheduler runs `daDenNgayChot` against the REAL wall-clock date, and July 2026's
      // default cutoff (day 2) is already in the past for the real server clock - without
      // this guard the scheduler could auto-lock the period mid-demo before the UI specs
      // finish creating leave/attendance data. The demo's own "close period" step uses the
      // explicit bypass script (closeAttendancePeriod.ts) instead of waiting on this date.
      data: { trang_thai: "OPEN", dong_luc: null, cccd_nguoi_chot: null, ngay_chot_cong: 31 },
    });
  }
};

const main = async () => {
  await resetPayroll();
  await resetTongHopThuNhap();
  await resetP3();
  await resetP2();
  await resetNghiPhep();
  await resetChamCong();

  console.log("Da reset xong: thang 7/2026 va thang 8/2026 sach va san sang de demo lai tu dau.");
};

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

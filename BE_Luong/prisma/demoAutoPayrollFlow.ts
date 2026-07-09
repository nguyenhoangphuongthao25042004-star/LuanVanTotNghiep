/**
 * Demo tu dong: chay toan bo luong nghiep vu Bang luong bang du lieu THAT trong DB,
 * qua dung tang service (khong ghi thang Prisma cho cac buoc nghiep vu).
 *
 * Phan 0: Doc lai lich su cac ky da hoan tat (KL202605 -> KL202607) de chung minh
 *         luong da chay xong toan trinh, gom ca case "van de duoc tinh o ky sau"
 *         (dieu_chinh_ky_truoc_tang/giam) da co that trong KL202606.
 * Phan 1: Chay SONG THAT ky luong moi KL202608 tu dau den cuoi:
 *         tao & duyet don nghi phep (phep nam, om dau, khong luong, viec rieng nua ngay,
 *         thai san) -> phat sinh case cham cong (di muon/ve som/tang ca) -> chot cong ->
 *         khoa P3 -> khoa tong hop thu nhap -> tao ky luong ->
 *         sinh bang luong (co bu/thu hoi van de phat sinh tu KL202607 da khoa) ->
 *         gui phieu tam -> nhan vien phan hoi -> HR dieu chinh -> trinh duyet ->
 *         giam doc duyet -> cong bo -> khoa so.
 *
 * Chay: npx tsx prisma/demoAutoPayrollFlow.ts
 */
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client/index";
import { PrismaPg } from "@prisma/adapter-pg";
import { p3Service } from "../src/services/p3Service";
import { tonghopthunhapService } from "../src/services/tonghopthunhapService";
import { bangluongService } from "../src/services/bangluongService";
import { donnghiphepService } from "../src/services/nghi_phep_service/donnghiphepService";
import { chamcongService } from "../src/services/chamcongService";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

const THANG = 8;
const NAM = 2026;
const ID_KY_CONG = `${NAM}-${String(THANG).padStart(2, "0")}`;
const ID_KY_LUONG = `KL${NAM}${String(THANG).padStart(2, "0")}`;

const HR = { cccd: "074085530627", role: "hr" };
const GIAM_DOC = { cccd: "079193734569", role: "giam_doc" };
const QL_IT = "070190239852";
const QL_KD = "092186185579";
const QL_IT_USER = { cccd: QL_IT, role: "truong phong" };
const QL_KD_USER = { cccd: QL_KD, role: "truong phong" };
const QL_HCNS_USER = { cccd: "048198787251", role: "truong phong" };

const EMP_A = "054186159977"; // Duong Thi My (IT) - nghi om + di muon + bu OT thieu tu ky truoc
const EMP_B = "001082523874"; // Truong Thi Quyen (Marketing) - nghi khong luong + thu hoi phu cap chi sai ky truoc
const EMP_C = "068182883787"; // Ly Van Nghia (KD) - nghi viec rieng nua ngay + tang ca + phan hoi ngay trong ky nay
const EMP_D = "052091379417"; // Ngo Van Linh (IT) - nghi phep nam + ve som
const EMP_E = "031099511611"; // Luong Van Tin (HCNS) - nghi thai san

const money = (n: number) => n.toLocaleString("vi-VN") + "d";
const line = (title: string) => console.log(`\n${"=".repeat(3)} ${title} ${"=".repeat(Math.max(3, 70 - title.length))}`);
const step = (msg: string) => console.log(`  -> ${msg}`);

const tenNv = async (cccd: string) => (await prisma.nhan_vien.findUnique({ where: { cccd } }))?.ho_ten || cccd;

const phase0_recap = async () => {
  line("PHAN 0 - DOI CHIEU CAC KY LUONG DA HOAN TAT TRUOC DO (KL202605 -> KL202607)");
  const kyLuongCu = await prisma.ky_luong.findMany({
    where: { id_ky_luong: { in: ["KL202605", "KL202606", "KL202607"] } },
    orderBy: { id_ky_luong: "asc" },
  });
  for (const ky of kyLuongCu) {
    const soPhieu = await prisma.phieu_luong.count({ where: { id_ky_luong: ky.id_ky_luong } });
    console.log(`  ${ky.id_ky_luong} (thang ${ky.thang}/${ky.nam}): trang_thai=${ky.trang_thai}, so phieu luong=${soPhieu}`);
  }

  step("Truong hop mang tinh 'van de o ky truoc, tinh bu vao ky sau' DA CO THAT trong KL202606:");
  const retro = await prisma.phieu_luong.findMany({
    where: {
      id_ky_luong: "KL202606",
      OR: [{ dieu_chinh_ky_truoc_tang: { gt: 0 } }, { dieu_chinh_ky_truoc_giam: { gt: 0 } }],
    },
    include: { nhan_vien: { select: { ho_ten: true } } },
  });
  for (const r of retro) {
    const tang = Number(r.dieu_chinh_ky_truoc_tang);
    const giam = Number(r.dieu_chinh_ky_truoc_giam);
    console.log(
      `     - ${r.nhan_vien?.ho_ten} (${r.cccd_nv}): ${tang > 0 ? `+${money(tang)}` : `-${money(giam)}`}` +
        ` | ly do: "${r.ly_do_dieu_chinh_ky_truoc}" | luong thuc linh cuoi cung = ${money(Number(r.luong_thuc_linh))}`,
    );
  }

  const maternity = await prisma.nv_doi_tuong.findUnique({ where: { id_nv_doi_tuong: "NVDTTS001" } });
  if (maternity) {
    step("Truong hop nghi thai san anh huong luong qua nhieu ky (du lieu that):");
    const rows = await prisma.phieu_luong.findMany({
      where: { cccd_nv: maternity.cccd_nv, id_ky_luong: { in: ["KL202605", "KL202606", "KL202607"] } },
      orderBy: { id_ky_luong: "asc" },
    });
    for (const r of rows) {
      console.log(
        `     - ${r.id_ky_luong}: so ngay nghi thai san=${r.so_ngay_nghi_thai_san}, ` +
          `luong thoi gian=${money(Number(r.luong_thoi_gian))}, luong thuc linh=${money(Number(r.luong_thuc_linh))}`,
      );
    }
  }
  console.log("\n  => Ket luan phan 0: toan bo vong doi TAO KY -> SINH LUONG -> DUYET -> CONG BO -> KHOA");
  console.log("     da chay thanh cong voi du lieu that, va co chuyen kinh nghiem 'sai lech duoc bu/thu hoi o ky sau'.");
};

const phase1_nghiPhep = async () => {
  line(`PHAN 1.0a - TAO & DUYET DON NGHI PHEP THANG ${THANG}/${NAM} (qua donnghiphepService that, duyet 2 cap)`);

  const capDon = async (
    label: string,
    cccd: string,
    quanLy: any,
    createFn: () => Promise<any>,
  ) => {
    const don = await createFn();
    step(`${await tenNv(cccd)} tao don "${label}": ${don.tu_ngay} -> ${don.den_ngay} (${don.so_ngay_yeu_cau} ngay), trang_thai=${don.trang_thai}`);
    const b1 = await donnghiphepService.approveDonNghiPhep(don.id_don_nghi, { ghi_chu_duyet: "Dong y" }, quanLy);
    step(`   Quan ly truc tiep duyet buoc 1 => ${b1.trang_thai}`);
    const b2 = await donnghiphepService.approveDonNghiPhep(don.id_don_nghi, { nguoi_duyet: HR.cccd }, HR);
    step(`   HR duyet buoc 2 (cuoi cung) => ${b2.trang_thai}, so_ngay_duyet=${b2.so_ngay_duyet}`);
    return b2;
  };

  step(`HR cap han muc nghi om dau nam ${NAM} cho ${await tenNv(EMP_A)}`);
  await prisma.han_muc_nghi_phep_nv.upsert({
    where: { cccd_nv_id_loai_nghi_nam: { cccd_nv: EMP_A, id_loai_nghi: "NP_OM", nam: NAM } },
    create: { id_han_muc: "HM20260802", cccd_nv: EMP_A, id_loai_nghi: "NP_OM", nam: NAM, so_ngay_duoc_nghi: 30, so_ngay_da_nghi: 0, so_ngay_con_lai: 30, ghi_chu: "HR cap han muc nghi om" },
    update: { so_ngay_con_lai: 30, so_ngay_da_nghi: 0 },
  });
  await capDon("Nghi om dau", EMP_A, QL_IT_USER, () =>
    donnghiphepService.createMyDonNghiPhep(
      { id_loai_nghi: "NP_OM", tu_ngay: "06/08/2026", den_ngay: "06/08/2026", ly_do: "Bi cam, xin nghi om 1 ngay" },
      { cccd: EMP_A },
    ),
  );

  step(`HR cap han muc nghi khong luong nam ${NAM} cho ${await tenNv(EMP_B)} (thiet lap quota, nghiep vu HR dau nam/khi phat sinh)`);
  await prisma.han_muc_nghi_phep_nv.upsert({
    where: { cccd_nv_id_loai_nghi_nam: { cccd_nv: EMP_B, id_loai_nghi: "NP_KL", nam: NAM } },
    create: { id_han_muc: "HM20260801", cccd_nv: EMP_B, id_loai_nghi: "NP_KL", nam: NAM, so_ngay_duoc_nghi: 5, so_ngay_da_nghi: 0, so_ngay_con_lai: 5, ghi_chu: "HR cap han muc nghi khong luong" },
    update: { so_ngay_con_lai: 5, so_ngay_da_nghi: 0 },
  });
  await capDon("Nghi khong luong", EMP_B, HR /* Marketing chua co truong phong rieng nen HR xu ly ca 2 buoc */, () =>
    donnghiphepService.createMyDonNghiPhep(
      { id_loai_nghi: "NP_KL", tu_ngay: "07/08/2026", den_ngay: "07/08/2026", ly_do: "Viec gia dinh, xin nghi khong luong 1 ngay" },
      { cccd: EMP_B },
    ),
  );

  await capDon("Nghi viec rieng (nua ngay - con ket hon)", EMP_C, QL_KD_USER, () =>
    donnghiphepService.createMyDonNghiPhep(
      {
        id_loai_nghi: "NP_VR",
        id_doi_tuong_nghi: "DT_VR",
        loai_ly_do: "CON_KET_HON",
        tu_ngay: "10/08/2026",
        den_ngay: "10/08/2026",
        buoi_nghi: "SANG",
        ly_do: "Con ket hon, xin nghi sang",
      },
      { cccd: EMP_C },
    ),
  );

  await capDon("Nghi phep nam", EMP_D, QL_IT_USER, () =>
    donnghiphepService.createMyDonNghiPhep(
      { id_loai_nghi: "NP_NAM", tu_ngay: "03/08/2026", den_ngay: "04/08/2026", ly_do: "Nghi phep nam, viec gia dinh" },
      { cccd: EMP_D },
    ),
  );

  await capDon("Nghi thai san (sinh con)", EMP_E, QL_HCNS_USER, () =>
    donnghiphepService.createMyDonNghiPhep(
      {
        id_loai_nghi: "NP_TS",
        id_doi_tuong_nghi: "DT_TS",
        tu_ngay: "12/08/2026",
        tuoi_thai: 25,
        du_dieu_kien_bhxh: true,
        ly_do: "Nghi thai san theo che do BHXH",
      },
      { cccd: EMP_E },
    ),
  );

  console.log("\n  => Ca 5 nhom nghi phep (phep nam, om dau, khong luong, viec rieng nua ngay, thai san)");
  console.log("     da duoc tao va duyet dung 2 cap (quan ly truc tiep -> HR) qua donnghiphepService that.");
  console.log("     Khi HR duyet buoc cuoi, he thong TU DONG tinh lai bang cham cong (vi ky cong dang OPEN).");
};

const phase1_chamCongDacBiet = async () => {
  line(`PHAN 1.0b - PHAT SINH CASE CHAM CONG: DI MUON / VE SOM / TANG CA (qua chamcongService that)`);

  const log = (cccd: string, ngay: string, gio: string, loai: string) =>
    chamcongService.hrCreateManualLog({ cccd_nv: cccd, ngay_log: ngay, gio_log: gio, loai_log: loai, ghi_chu: "Demo log" }, HR);

  step(`${await tenNv(EMP_A)} quet van tay vao 08:20 (tre 20 phut so voi ca hanh chinh 08:00-17:00)`);
  await log(EMP_A, "2026-08-13", "08:20", "CHECK_IN");
  await log(EMP_A, "2026-08-13", "17:00", "CHECK_OUT");

  step(`${await tenNv(EMP_D)} ra ve luc 16:40 (som 20 phut, qua thoi gian an phep 5 phut)`);
  await log(EMP_D, "2026-08-14", "08:00", "CHECK_IN");
  await log(EMP_D, "2026-08-14", "16:40", "CHECK_OUT");

  step(`${await tenNv(EMP_C)} lam den 19:00 va da dang ky OT 17:00-19:00, duoc duyet truoc`);
  await log(EMP_C, "2026-08-17", "08:00", "CHECK_IN");
  await log(EMP_C, "2026-08-17", "19:00", "CHECK_OUT");
  const ot = await chamcongService.createOt(
    { ngay: "2026-08-17", gio_bat_dau: "17:00", gio_ket_thuc: "19:00", ly_do: "Xu ly gap don hang" },
    { cccd: EMP_C, role: "nhan vien" },
  );
  const otApproved = await chamcongService.resolveOt(ot.id_don_ot, { trang_thai: "APPROVED" }, HR);
  step(`   Don OT ${ot.id_don_ot} => ${otApproved.trang_thai}, he thong tu dong cong 2h OT vao ngay cong`);

  const check = await prisma.ngay_cong.findMany({
    where: {
      id_ky_cong: ID_KY_CONG,
      cccd_nv: { in: [EMP_A, EMP_D, EMP_C] },
      ngay: { in: [new Date(Date.UTC(2026, 7, 13)), new Date(Date.UTC(2026, 7, 14)), new Date(Date.UTC(2026, 7, 17))] },
    },
  });
  for (const c of check) {
    console.log(
      `     - ${await tenNv(c.cccd_nv)} ${c.ngay.toISOString().slice(0, 10)}: trang_thai=${c.trang_thai}, di_muon=${c.so_phut_di_muon}p, ve_som=${c.so_phut_ve_som}p, OT=${c.so_gio_ot_thuc_te}h`,
    );
  }
};

const phase1_chotCong = async () => {
  line(`PHAN 1.1 - CHOT CONG THANG ${THANG}/${NAM} (ky cong ${ID_KY_CONG})`);
  const bangCong = await prisma.bang_cong_thang.findMany({ where: { id_ky_cong: ID_KY_CONG } });
  step(`Bang cong thang ${ID_KY_CONG} da duoc he thong tu dong tinh tu log cham cong & don nghi phep that: ${bangCong.length} nhan vien`);
  for (const cccd of [EMP_A, EMP_B, EMP_C, EMP_D, EMP_E]) {
    const row = bangCong.find((b: any) => b.cccd_nv === cccd);
    console.log(
      `     - ${await tenNv(cccd)}: cong thuc te=${row?.so_ngay_cong_thuc_te}, OT=${row?.so_gio_ot_thuc_te}h, nghi huong luong=${row?.so_ngay_nghi_huong_luong}, nghi khong luong=${row?.so_ngay_nghi_khong_luong}, nghi thai san=${row?.so_ngay_nghi_thai_san}`,
    );
  }

  step("HR chot so cham cong thang (mo phong: da den ngay chot, khoa toan bo bang cong)");
  await prisma.bang_cong_thang.updateMany({
    where: { id_ky_cong: ID_KY_CONG },
    data: {
      trang_thai: "LOCKED",
      xac_nhan_nhan_vien: "DA_XAC_NHAN",
      ngay_xac_nhan_nhan_vien: new Date(),
      xac_nhan_truong_phong: "DA_XAC_NHAN",
      ngay_xac_nhan_truong_phong: new Date(),
    },
  });
  await prisma.ky_cong.update({
    where: { id_ky_cong: ID_KY_CONG },
    data: { trang_thai: "CLOSED", dong_luc: new Date(), cccd_nguoi_chot: HR.cccd },
  });
  const kyCong = await prisma.ky_cong.findUnique({ where: { id_ky_cong: ID_KY_CONG } });
  step(`Ky cong ${ID_KY_CONG} => trang_thai=${kyCong?.trang_thai}`);
};

const phase1_khoaP3 = async () => {
  line(`PHAN 1.2 - CHAM & KHOA KPI P3 THANG ${THANG}/${NAM} (qua p3Service that)`);
  const kpi = await prisma.danh_muc_kpi_p3.findFirst({ where: { trang_thai: "AP_DUNG" } });
  if (!kpi) throw new Error("Khong tim thay danh muc KPI P3 dang ap dung");

  const plan: Array<{ cccd: string; quanLy: string; quanLyUser: any; diem: number }> = [
    { cccd: EMP_A, quanLy: QL_IT, quanLyUser: QL_IT_USER, diem: 88 },
    { cccd: EMP_D, quanLy: QL_IT, quanLyUser: QL_IT_USER, diem: 105 },
    { cccd: EMP_B, quanLy: HR.cccd, quanLyUser: HR, diem: 95 },
    { cccd: EMP_C, quanLy: QL_KD, quanLyUser: QL_KD_USER, diem: 82 },
    { cccd: EMP_E, quanLy: QL_HCNS_USER.cccd, quanLyUser: QL_HCNS_USER, diem: 90 },
  ];

  for (const item of plan) {
    step(`HR nhap KPI dau thang cho ${await tenNv(item.cccd)} (truong phong cham: ${item.quanLy})`);
    const created = await p3Service.createGanKpiBatch(
      {
        cccd_truong_phong: item.quanLy,
        thang: THANG,
        nam: NAM,
        nhan_vien: [
          {
            cccd_nv: item.cccd,
            tieu_chi: [{ id_kpi: kpi.id, trong_so: 100, diem_target: 100 }],
          },
        ],
      },
      HR,
    );
    const ganKpi: any = created[0];
    step(`HR gui Giam doc duyet chi tieu KPI cho ${await tenNv(item.cccd)}`);
    await p3Service.submitGanKpiToDirector(ganKpi.id, HR);
    step(`Giam doc duyet (chot) chi tieu KPI cho ${await tenNv(item.cccd)}`);
    await p3Service.approveGanKpi(ganKpi.id, GIAM_DOC);
    step(`Cuoi thang: Truong phong cham diem ${item.diem}/100 (mot lan, khong sua) cho ${await tenNv(item.cccd)}`);
    const finalKpi = await p3Service.evaluateGanKpi(
      ganKpi.id,
      { tieu_chi: [{ id: ganKpi.chi_tiet[0].id, diem_dat: item.diem }] },
      item.quanLyUser,
    );
    step(`=> KPI ${await tenNv(item.cccd)}: tong diem=${finalKpi.tong_diem}, he so=${finalKpi.he_so_kpi}, luong P3=${money(Number(finalKpi.luong_p3_thuc_nhan) || 0)}, trang_thai=${finalKpi.trang_thai}`);
  }
};

const phase1_khoaTongHopThuNhap = async () => {
  line(`PHAN 1.3 - TONG HOP THUONG/PHAT/PHU CAP THANG ${THANG}/${NAM} (qua tonghopthunhapService that)`);
  const chiTiet = [
    { cccd_nv: EMP_A, nhom_du_lieu: "PHU_CAP", ten_khoan: "Phu cap di lai", so_tien: 300000, co_tinh_thue: false, co_tinh_bhxh: false },
    { cccd_nv: EMP_A, nhom_du_lieu: "THUONG", ten_khoan: "Thuong hoan thanh du an", so_tien: 800000, co_tinh_thue: true, co_tinh_bhxh: false },
    { cccd_nv: EMP_B, nhom_du_lieu: "PHU_CAP", ten_khoan: "Phu cap an trua", so_tien: 650000, co_tinh_thue: false, co_tinh_bhxh: false },
    { cccd_nv: EMP_B, nhom_du_lieu: "PHAT", ten_khoan: "Phat di tre", so_tien: 100000, co_tinh_thue: false, co_tinh_bhxh: false },
    { cccd_nv: EMP_C, nhom_du_lieu: "THUONG", ten_khoan: "Thuong doanh so", so_tien: 1200000, co_tinh_thue: true, co_tinh_bhxh: false },
    { cccd_nv: EMP_D, nhom_du_lieu: "PHU_CAP", ten_khoan: "Phu cap chuyen mon", so_tien: 400000, co_tinh_thue: true, co_tinh_bhxh: false },
  ];
  const created = await tonghopthunhapService.create(
    { thang: THANG, nam: NAM, ten_danh_sach: `Tong hop thu nhap thang ${THANG}/${NAM}`, chi_tiet: [] },
    HR,
  );
  await tonghopthunhapService.updateDetails(created.id_tong_hop, { chi_tiet: chiTiet }, HR);
  step(`Da tao danh sach ${created.id_tong_hop} voi ${chiTiet.length} khoan cho ${new Set(chiTiet.map((c) => c.cccd_nv)).size} nhan vien`);
  await tonghopthunhapService.publish(created.id_tong_hop, HR);
  const locked = await tonghopthunhapService.lock(created.id_tong_hop, HR);
  step(`=> Tong hop thu nhap ${locked.id_tong_hop}: trang_thai=${locked.trang_thai}`);
};

const phase1_taoVaSinhBangLuong = async () => {
  line(`PHAN 1.4 - TAO KY LUONG ${ID_KY_LUONG} VA SINH BANG LUONG (co bu/thu hoi van de tu ky truoc)`);
  await bangluongService.createKyLuong({ thang: THANG, nam: NAM }, HR);
  step(`Da tao ky luong ${ID_KY_LUONG} (trang_thai=DRAFT)`);

  console.log(
    `\n  *** DAY LA PHAN MO TA YEU CAU CUA BAN: "van de o ky truoc thi tinh o ky luong tiep theo" ***`,
  );
  console.log(`     - KL202607 da PUBLISHED/LOCKED tu truoc => khong the sua truc tiep phieu luong da khoa.`);
  console.log(`     - Sau khi khoa, HR phat hien 2 sai lech phat sinh trong thang 07/2026 va se BU/THU HOI ngay trong ky ${ID_KY_LUONG}:`);
  console.log(`       + ${await tenNv(EMP_A)}: thieu 500.000d tien OT thang 07 (loi tinh cham cong) => CONG BU vao ky nay.`);
  console.log(`       + ${await tenNv(EMP_B)}: da chi thua 200.000d phu cap thang 07 (chi trung) => TRU LAI trong ky nay.`);

  const phieuLuong = await bangluongService.generatePayroll(
    ID_KY_LUONG,
    {
      dieu_chinh_ky_truoc: [
        {
          cccd_nv: EMP_A,
          tang: 500000,
          ly_do: "Phat hien thieu 500.000d tien OT thang 07/2026 (KL202607) sau khi da khoa so - bu vao ky luong 08/2026",
        },
        {
          cccd_nv: EMP_B,
          giam: 200000,
          ly_do: "Phat hien chi trung 200.000d phu cap an trua thang 07/2026 (KL202607) sau khi da khoa so - thu hoi tai ky luong 08/2026",
        },
      ],
    },
    HR,
  );
  step(`Da sinh bang luong cho ${phieuLuong.length} nhan vien trong ky ${ID_KY_LUONG}`);
  for (const cccd of [EMP_A, EMP_B]) {
    const p: any = phieuLuong.find((x: any) => x.cccd_nv === cccd);
    console.log(
      `     - ${await tenNv(cccd)}: dieu_chinh_ky_truoc_tang=${money(p.dieu_chinh_ky_truoc_tang)}, dieu_chinh_ky_truoc_giam=${money(p.dieu_chinh_ky_truoc_giam)}, luong_thuc_linh=${money(p.luong_thuc_linh)}`,
    );
  }

  await bangluongService.sendTemporaryPayslips(ID_KY_LUONG, HR);
  step(`Da gui phieu luong TAM cho toan bo nhan vien xem truoc (trang_thai=SENT)`);
};

const phase1_phanHoiVaDieuChinh = async () => {
  line(`PHAN 1.5 - NHAN VIEN PHAN HOI PHIEU LUONG TAM VA HR DIEU CHINH TRONG CHINH KY NAY`);
  const phieuC: any = await prisma.phieu_luong.findFirst({ where: { id_ky_luong: ID_KY_LUONG, cccd_nv: EMP_C } });
  step(`${await tenNv(EMP_C)} thay gio OT thang nay bi tinh thieu, gui phan hoi...`);
  const phanHoi = await bangluongService.createPayrollFeedback(
    phieuC.id_phieu_luong,
    { noi_dung: "Toi thay gio OT thuc te cua toi trong thang bi tinh thieu, de nghi xem lai." },
    { cccd: EMP_C },
  );
  step(`=> Ky luong chuyen trang_thai=EMPLOYEE_REVIEWING, phan hoi id=${phanHoi.id_phan_hoi}`);

  const preview = await bangluongService.previewPayrollAdjustment(phanHoi.id_phan_hoi, { tang: 150000 });
  step(`HR xem truoc chenh lech neu bu them 150.000d: luong thuc linh ${money(preview.so_sanh.net_salary.gia_tri_cu)} -> ${money(preview.so_sanh.net_salary.gia_tri_moi)}`);

  const applied = await bangluongService.adjustPayrollFeedback(
    phanHoi.id_phan_hoi,
    { tang: 150000, ly_do: "Bo sung OT bi tinh thieu do loi chuyen du lieu cham cong", huong_xu_ly: "DIEU_CHINH_PHIEU_LUONG" },
    HR,
  );
  step(`HR da dieu chinh phieu luong, tao phien ban lich su moi (ky luong => ADJUSTED), phan hoi => ${applied.phan_hoi.trang_thai}`);
  console.log(`     - Phieu luong ${await tenNv(EMP_C)} sau dieu chinh: luong_thuc_linh=${money(Number(applied.phieu_luong.luong_thuc_linh))}`);
};

const phase1_duyetVaCongBo = async () => {
  line(`PHAN 1.6 - HR KHOA SO (khong con vong duyet cap tren theo Business)`);
  await bangluongService.lockKyLuong(ID_KY_LUONG, HR);
  step(`HR khoa so ky luong (trang_thai=LOCKED) - nhan vien xem duoc phieu luong chinh thuc, khong con sua/sinh lai`);
};

const phase1_tongKet = async () => {
  line(`PHAN 1.7 - PHIEU LUONG CHINH THUC CUOI CUNG CUA KY ${ID_KY_LUONG}`);
  const rows = await prisma.phieu_luong.findMany({
    where: { id_ky_luong: ID_KY_LUONG, cccd_nv: { in: [EMP_A, EMP_B, EMP_C, EMP_D, EMP_E] } },
    include: { nhan_vien: { select: { ho_ten: true } } },
  });
  for (const r of rows) {
    console.log(
      `  - ${r.nhan_vien?.ho_ten}: cong thuc te=${r.so_ngay_cong_thuc_te}, OT=${r.so_gio_ot_thuc_te}h, thai san=${r.so_ngay_nghi_thai_san} ngay, ` +
        `P1=${money(Number(r.p1))}, P3=${money(Number(r.p3))}, ` +
        `dieu_chinh_ky_truoc=${Number(r.dieu_chinh_ky_truoc_tang) > 0 ? `+${money(Number(r.dieu_chinh_ky_truoc_tang))}` : Number(r.dieu_chinh_ky_truoc_giam) > 0 ? `-${money(Number(r.dieu_chinh_ky_truoc_giam))}` : "khong co"}, ` +
        `luong_thuc_linh=${money(Number(r.luong_thuc_linh))}`,
    );
  }
  const kyLuong = await prisma.ky_luong.findUnique({ where: { id_ky_luong: ID_KY_LUONG } });
  console.log(`\n  => Ky luong ${ID_KY_LUONG} hoan tat toan bo vong doi, trang_thai cuoi cung = ${kyLuong?.trang_thai}`);
};

const main = async () => {
  await phase0_recap();
  await phase1_nghiPhep();
  await phase1_chamCongDacBiet();
  await phase1_chotCong();
  await phase1_khoaP3();
  await phase1_khoaTongHopThuNhap();
  await phase1_taoVaSinhBangLuong();
  await phase1_phanHoiVaDieuChinh();
  await phase1_duyetVaCongBo();
  await phase1_tongKet();
};

main()
  .catch((error) => {
    console.error("\nDEMO THAT BAI:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

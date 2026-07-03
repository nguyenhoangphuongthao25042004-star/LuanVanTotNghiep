import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client/index";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });

/**
 * Seed bổ sung Luật BHXH 2024 + BLLĐ 2019 — Mở rộng module nghỉ phép.
 *
 *   1. Backfill nhan_vien (loai_cong_viec, so_nam_bhxh, khuyet_tat) nếu null
 *   2. 3 loại nghỉ mới: NP_VR, NP_DS_OM, NP_DS_TS
 *   3. 4 đối tượng mới: DT_VR, DT_DS_OM, DT_DS_TS, DT_CON_OM
 *   4. ~22 policies tier (phép năm 14/16, 8 việc riêng, 4 ốm tier, 2 chăm con, 6 dưỡng sức) cho 2025+2026
 *
 * Idempotent — chạy nhiều lần an toàn.
 */
export async function seedBhxh2024Extension(prisma: PrismaClient) {
  console.log("   ├─ 1.18c.1 Backfill nhan_vien (BHXH/tier)...");
  const employees = await prisma.nhan_vien.findMany({
    where: { OR: [{ loai_cong_viec: null }, { so_nam_bhxh: null }] },
    select: { cccd: true, loai_cong_viec: true, so_nam_bhxh: true, khuyet_tat: true },
  });
  const loaiCvRng = ["BINH_THUONG", "BINH_THUONG", "BINH_THUONG", "BINH_THUONG",
                     "BINH_THUONG", "BINH_THUONG", "BINH_THUONG",
                     "NANG_NHOC", "NANG_NHOC", "NANG_NHOC", "DAC_BIET_NANG_NHOC"];
  for (let i = 0; i < employees.length; i++) {
    const emp = employees[i];
    const loaiCv = loaiCvRng[i % loaiCvRng.length];
    const soNam = Math.round((Math.random() * 32) * 100) / 100; // 0-32 năm, 2 chữ số thập phân
    const khuyetTat = Math.random() < 0.02; // 2%
    await prisma.nhan_vien.update({
      where: { cccd: emp.cccd },
      data: { loai_cong_viec: loaiCv, so_nam_bhxh: soNam, khuyet_tat: khuyetTat },
    });
  }
  console.log(`     ✓ ${employees.length} nhân viên backfilled`);

  console.log("   ├─ 1.18c.2 Tạo 3 loại nghỉ mới...");
  await prisma.loai_nghi_phep.createMany({
    data: [
      { id_loai_nghi: "NP_VR", ten_loai: "Nghỉ việc riêng", ma_loai: "VIEC_RIENG",
        huong_luong: true, mo_ta: "Việc riêng hưởng lương/không lương (Điều 113 BLLĐ 2019)", trang_thai: "HOAT_DONG" },
      { id_loai_nghi: "NP_DS_OM", ten_loai: "Dưỡng sức sau ốm", ma_loai: "DUONG_SUC_SAU_OM",
        huong_luong: true, mo_ta: "Dưỡng sức sau ốm đau (BHXH 2024 Điều 41) - cần ≥30 ngày ốm/năm", trang_thai: "HOAT_DONG" },
      { id_loai_nghi: "NP_DS_TS", ten_loai: "Dưỡng sức sau thai sản", ma_loai: "DUONG_SUC_SAU_THAI_SAN",
        huong_luong: true, mo_ta: "Dưỡng sức sau thai sản (BHXH 2024 Điều 41) - trong 30 ngày đầu", trang_thai: "HOAT_DONG" },
    ],
    skipDuplicates: true,
  });

  console.log("   ├─ 1.18c.3 Tạo 4 đối tượng mới...");
  await prisma.doi_tuong_nghi_phep.createMany({
    data: [
      { id_doi_tuong_nghi: "DT_VR", id_loai_nghi: "NP_VR", ma_doi_tuong: "VIEC_RIENG",
        ten_doi_tuong: "Đối tượng việc riêng", mo_ta: "Bản thân kết hôn, con kết hôn, tang sự, ...", trang_thai: "HOAT_DONG" },
      { id_doi_tuong_nghi: "DT_DS_OM", id_loai_nghi: "NP_DS_OM", ma_doi_tuong: "DUONG_SUC_OM",
        ten_doi_tuong: "Đối tượng dưỡng sức sau ốm", mo_ta: "Sau ốm dài ngày / phẫu thuật", trang_thai: "HOAT_DONG" },
      { id_doi_tuong_nghi: "DT_DS_TS", id_loai_nghi: "NP_DS_TS", ma_doi_tuong: "DUONG_SUC_TS",
        ten_doi_tuong: "Đối tượng dưỡng sức sau thai sản", mo_ta: "Sau sinh con / sinh mổ trong 30 ngày đầu", trang_thai: "HOAT_DONG" },
      { id_doi_tuong_nghi: "DT_CON_OM", id_loai_nghi: "NP_OM", ma_doi_tuong: "CON_OM",
        ten_doi_tuong: "Đối tượng chăm con ốm", mo_ta: "Chăm con <7 tuổi ốm (BHXH 2024 Điều 38)", trang_thai: "HOAT_DONG" },
    ],
    skipDuplicates: true,
  });

  console.log("   ├─ 1.18c.4 Tạo chính sách tier cho 2025 & 2026...");

  // Helper build policy
  // Lưu ý: id_chinh_sach VARCHAR(10) — phải ≤ 10 ký tự.
  // Format: <loại><YY>_<viết tắt>. VD: P26_NAM_NN (9), V26_BTK (7), O26_30 (6)
  const yearPolicies = (year: number) => {
    const yy = String(year).slice(-2); // 2 chữ số cuối của năm
    return [
    // Phép năm 14 (NẶNG NHỌC) — policy tier
    { id_chinh_sach: `P${yy}_NAM_NN`, id_loai_nghi: "NP_NAM", nam: year,
      doi_tuong_ap_dung: "TOAN_CONG_TY", gia_tri_doi_tuong: "NANG_NHOC",
      so_ngay: 14, ngay_ap_dung: new Date(`${year}-01-01`), trang_thai: "AP_DUNG",
      dieu_kien: { loai_cong_viec: "NANG_NHOC" } },
    // Phép năm 16 (ĐẶC BIỆT NẶNG NHỌC)
    { id_chinh_sach: `P${yy}_NAM_DB`, id_loai_nghi: "NP_NAM", nam: year,
      doi_tuong_ap_dung: "TOAN_CONG_TY", gia_tri_doi_tuong: "DAC_BIET_NANG_NHOC",
      so_ngay: 16, ngay_ap_dung: new Date(`${year}-01-01`), trang_thai: "AP_DUNG",
      dieu_kien: { loai_cong_viec: "DAC_BIET_NANG_NHOC" } },
    // Phép năm 14 (KHUYẾT TẬT)
    { id_chinh_sach: `P${yy}_NAM_KT`, id_loai_nghi: "NP_NAM", nam: year,
      doi_tuong_ap_dung: "TOAN_CONG_TY", gia_tri_doi_tuong: "KHUYET_TAT",
      so_ngay: 14, ngay_ap_dung: new Date(`${year}-01-01`), trang_thai: "AP_DUNG",
      dieu_kien: { khuyet_tat: true } },
    // Phép năm 14 (CHƯA THÀNH NIÊN <18)
    { id_chinh_sach: `P${yy}_NAM_18`, id_loai_nghi: "NP_NAM", nam: year,
      doi_tuong_ap_dung: "TOAN_CONG_TY", gia_tri_doi_tuong: "CHUA_THANH_NIEN",
      so_ngay: 14, ngay_ap_dung: new Date(`${year}-01-01`), trang_thai: "AP_DUNG",
      dieu_kien: { nhom_tuoi: "<18" } },
    // Việc riêng 8 policy theo loai_ly_do
    { id_chinh_sach: `V${yy}_BTK`, id_loai_nghi: "NP_VR", nam: year,
      doi_tuong_ap_dung: "DOI_TUONG", id_doi_tuong_nghi: "DT_VR",
      gia_tri_doi_tuong: "BAN_THAN_KET_HON", so_ngay: 3,
      ngay_ap_dung: new Date(`${year}-01-01`), trang_thai: "AP_DUNG",
      dieu_kien: { loai_ly_do: "BAN_THAN_KET_HON" } },
    { id_chinh_sach: `V${yy}_CKH`, id_loai_nghi: "NP_VR", nam: year,
      doi_tuong_ap_dung: "DOI_TUONG", id_doi_tuong_nghi: "DT_VR",
      gia_tri_doi_tuong: "CON_KET_HON", so_ngay: 1,
      ngay_ap_dung: new Date(`${year}-01-01`), trang_thai: "AP_DUNG",
      dieu_kien: { loai_ly_do: "CON_KET_HON" } },
    { id_chinh_sach: `V${yy}_CMC`, id_loai_nghi: "NP_VR", nam: year,
      doi_tuong_ap_dung: "DOI_TUONG", id_doi_tuong_nghi: "DT_VR",
      gia_tri_doi_tuong: "CHA_ME_CHET", so_ngay: 3,
      ngay_ap_dung: new Date(`${year}-01-01`), trang_thai: "AP_DUNG",
      dieu_kien: { loai_ly_do: "CHA_ME_CHET" } },
    { id_chinh_sach: `V${yy}_VCC`, id_loai_nghi: "NP_VR", nam: year,
      doi_tuong_ap_dung: "DOI_TUONG", id_doi_tuong_nghi: "DT_VR",
      gia_tri_doi_tuong: "VO_CHONG_CHET", so_ngay: 3,
      ngay_ap_dung: new Date(`${year}-01-01`), trang_thai: "AP_DUNG",
      dieu_kien: { loai_ly_do: "VO_CHONG_CHET" } },
    { id_chinh_sach: `V${yy}_CC`, id_loai_nghi: "NP_VR", nam: year,
      doi_tuong_ap_dung: "DOI_TUONG", id_doi_tuong_nghi: "DT_VR",
      gia_tri_doi_tuong: "CON_CHET", so_ngay: 3,
      ngay_ap_dung: new Date(`${year}-01-01`), trang_thai: "AP_DUNG",
      dieu_kien: { loai_ly_do: "CON_CHET" } },
    { id_chinh_sach: `V${yy}_OBC`, id_loai_nghi: "NP_VR", nam: year,
      doi_tuong_ap_dung: "DOI_TUONG", id_doi_tuong_nghi: "DT_VR",
      gia_tri_doi_tuong: "ONG_BA_CHET", so_ngay: 1,
      ngay_ap_dung: new Date(`${year}-01-01`), trang_thai: "AP_DUNG",
      dieu_kien: { loai_ly_do: "ONG_BA_CHET" } },
    { id_chinh_sach: `V${yy}_ACE`, id_loai_nghi: "NP_VR", nam: year,
      doi_tuong_ap_dung: "DOI_TUONG", id_doi_tuong_nghi: "DT_VR",
      gia_tri_doi_tuong: "ANH_CHI_EM_CHET", so_ngay: 1,
      ngay_ap_dung: new Date(`${year}-01-01`), trang_thai: "AP_DUNG",
      dieu_kien: { loai_ly_do: "ANH_CHI_EM_CHET" } },
    { id_chinh_sach: `V${yy}_CMK`, id_loai_nghi: "NP_VR", nam: year,
      doi_tuong_ap_dung: "DOI_TUONG", id_doi_tuong_nghi: "DT_VR",
      gia_tri_doi_tuong: "CHA_ME_KET_HON", so_ngay: 1,
      ngay_ap_dung: new Date(`${year}-01-01`), trang_thai: "AP_DUNG",
      dieu_kien: { loai_ly_do: "CHA_ME_KET_HON" } },
    // Ốm đau bổ sung tier
    { id_chinh_sach: `O${yy}_15`, id_loai_nghi: "NP_OM", nam: year,
      doi_tuong_ap_dung: "TOAN_CONG_TY", gia_tri_doi_tuong: "OM_15_30",
      so_ngay: 40, ngay_ap_dung: new Date(`${year}-01-01`), trang_thai: "AP_DUNG",
      dieu_kien: { so_nam_bhxh_min: 15, so_nam_bhxh_max: 29.99 } },
    { id_chinh_sach: `O${yy}_30`, id_loai_nghi: "NP_OM", nam: year,
      doi_tuong_ap_dung: "TOAN_CONG_TY", gia_tri_doi_tuong: "OM_30",
      so_ngay: 60, ngay_ap_dung: new Date(`${year}-01-01`), trang_thai: "AP_DUNG",
      dieu_kien: { so_nam_bhxh_min: 30 } },
    { id_chinh_sach: `ON${yy}_15`, id_loai_nghi: "NP_OM", nam: year,
      doi_tuong_ap_dung: "TOAN_CONG_TY", gia_tri_doi_tuong: "OM_NN_15_30",
      so_ngay: 50, ngay_ap_dung: new Date(`${year}-01-01`), trang_thai: "AP_DUNG",
      dieu_kien: { so_nam_bhxh_min: 15, so_nam_bhxh_max: 29.99 } },
    { id_chinh_sach: `ON${yy}_30`, id_loai_nghi: "NP_OM", nam: year,
      doi_tuong_ap_dung: "TOAN_CONG_TY", gia_tri_doi_tuong: "OM_NN_30",
      so_ngay: 70, ngay_ap_dung: new Date(`${year}-01-01`), trang_thai: "AP_DUNG",
      dieu_kien: { so_nam_bhxh_min: 30 } },
    // Chăm con ốm
    { id_chinh_sach: `CO${yy}_3`, id_loai_nghi: "NP_OM", nam: year,
      doi_tuong_ap_dung: "DOI_TUONG", id_doi_tuong_nghi: "DT_CON_OM",
      gia_tri_doi_tuong: "CON_OM_DUOI_3", so_ngay: 20,
      ngay_ap_dung: new Date(`${year}-01-01`), trang_thai: "AP_DUNG",
      dieu_kien: { loai_ly_do: "CON_OM_DUOI_3" } },
    { id_chinh_sach: `CO${yy}_7`, id_loai_nghi: "NP_OM", nam: year,
      doi_tuong_ap_dung: "DOI_TUONG", id_doi_tuong_nghi: "DT_CON_OM",
      gia_tri_doi_tuong: "CON_OM_3_7", so_ngay: 15,
      ngay_ap_dung: new Date(`${year}-01-01`), trang_thai: "AP_DUNG",
      dieu_kien: { loai_ly_do: "CON_OM_3_7" } },
    // Dưỡng sức sau ốm
    { id_chinh_sach: `D${yy}_BN`, id_loai_nghi: "NP_DS_OM", nam: year,
      doi_tuong_ap_dung: "DOI_TUONG", id_doi_tuong_nghi: "DT_DS_OM",
      gia_tri_doi_tuong: "BENH_DAI_NGAY", so_ngay: 10,
      ngay_ap_dung: new Date(`${year}-01-01`), trang_thai: "AP_DUNG",
      dieu_kien: { loai_ly_do: "BENH_DAI_NGAY" } },
    { id_chinh_sach: `D${yy}_PT`, id_loai_nghi: "NP_DS_OM", nam: year,
      doi_tuong_ap_dung: "DOI_TUONG", id_doi_tuong_nghi: "DT_DS_OM",
      gia_tri_doi_tuong: "PHU_THUAT", so_ngay: 7,
      ngay_ap_dung: new Date(`${year}-01-01`), trang_thai: "AP_DUNG",
      dieu_kien: { loai_ly_do: "PHU_THUAT" } },
    { id_chinh_sach: `D${yy}_KH`, id_loai_nghi: "NP_DS_OM", nam: year,
      doi_tuong_ap_dung: "DOI_TUONG", id_doi_tuong_nghi: "DT_DS_OM",
      gia_tri_doi_tuong: "KHAC", so_ngay: 5,
      ngay_ap_dung: new Date(`${year}-01-01`), trang_thai: "AP_DUNG",
      dieu_kien: { loai_ly_do: "KHAC" } },
    // Dưỡng sức sau thai sản
    { id_chinh_sach: `T${yy}_S2`, id_loai_nghi: "NP_DS_TS", nam: year,
      doi_tuong_ap_dung: "DOI_TUONG", id_doi_tuong_nghi: "DT_DS_TS",
      gia_tri_doi_tuong: "SINH_CON_2", so_ngay: 10,
      ngay_ap_dung: new Date(`${year}-01-01`), trang_thai: "AP_DUNG",
      dieu_kien: { loai_ly_do: "SINH_CON_2" } },
    { id_chinh_sach: `T${yy}_SP`, id_loai_nghi: "NP_DS_TS", nam: year,
      doi_tuong_ap_dung: "DOI_TUONG", id_doi_tuong_nghi: "DT_DS_TS",
      gia_tri_doi_tuong: "SINH_CON_PT", so_ngay: 7,
      ngay_ap_dung: new Date(`${year}-01-01`), trang_thai: "AP_DUNG",
      dieu_kien: { loai_ly_do: "SINH_CON_PT" } },
    { id_chinh_sach: `T${yy}_KH`, id_loai_nghi: "NP_DS_TS", nam: year,
      doi_tuong_ap_dung: "DOI_TUONG", id_doi_tuong_nghi: "DT_DS_TS",
      gia_tri_doi_tuong: "KHAC", so_ngay: 5,
      ngay_ap_dung: new Date(`${year}-01-01`), trang_thai: "AP_DUNG",
      dieu_kien: { loai_ly_do: "KHAC" } },
  ];
  };

  for (const y of [2025, 2026]) {
    await prisma.chinh_sach_nghi_phep.createMany({
      data: yearPolicies(y) as any,
      skipDuplicates: true,
    });
  }

  console.log("   ├─ 1.18c.5 Backfill don_nghi_phep cũ — set nhom_dieu_kien snapshot...");
  // Snapshot nhom_dieu_kien cho đơn đã có (CHO_DUYET/DA_DUYET) — backfill an toàn
  const oldDons = await prisma.don_nghi_phep.findMany({
    where: { nhom_dieu_kien: null, loai_nghi_phep: { ma_loai: { in: ["NAM", "OM_DAU"] } } },
    include: { loai_nghi_phep: true },
  });
  for (const d of oldDons) {
    let nhom: string | null = null;
    if (d.loai_nghi_phep?.ma_loai === "NAM") nhom = "PHEP_NAM_12";
    else if (d.loai_nghi_phep?.ma_loai === "OM_DAU") nhom = "OM_30";
    if (nhom) {
      await prisma.don_nghi_phep.update({
        where: { id_don_nghi: d.id_don_nghi },
        data: { nhom_dieu_kien: nhom },
      });
    }
  }
  console.log(`     ✓ ${oldDons.length} đơn cũ backfilled snapshot`);

  console.log("   ✓ Section 1.18c hoàn tất");
}

import { prisma } from "../config/prisma";

async function main() {
  console.log("=== LOAI NGHI PHEP ===");
  const loaiNghi = await prisma.loai_nghi_phep.findMany({
    select: { id_loai_nghi: true, ten_loai: true, ma_loai: true, trang_thai: true }
  });
  console.log(JSON.stringify(loaiNghi, null, 2));

  console.log("=== DOI TUONG NGHI PHEP ===");
  const doiTuong = await prisma.doi_tuong_nghi_phep.findMany({
    select: { id_doi_tuong_nghi: true, id_loai_nghi: true, ma_doi_tuong: true, ten_doi_tuong: true, trang_thai: true }
  });
  console.log(JSON.stringify(doiTuong, null, 2));

  console.log("=== CHINH SACH NGHI PHEP ===");
  const chinhSach = await prisma.chinh_sach_nghi_phep.findMany({
    select: { id_chinh_sach: true, id_loai_nghi: true, nam: true, doi_tuong_ap_dung: true, id_doi_tuong_nghi: true, so_ngay: true, trang_thai: true, dieu_kien: true } as any
  });
  console.log(JSON.stringify(chinhSach, null, 2));

  console.log("=== DON NGHI PHEP (LAST 10) ===");
  const donNghi = await prisma.don_nghi_phep.findMany({
    take: 10,
    orderBy: { created_at: "desc" },
    include: {
      loai_nghi_phep: true,
      doi_tuong_nghi_phep: true
    }
  });
  console.log(JSON.stringify(donNghi, null, 2));
}

main().catch(console.error);

import { prisma } from "../src/config/prisma";

const heSo = [
  { id: "P3HS01", diem_tu: 0, diem_den: 79.99, he_so: 0.8, mo_ta: "Duoi muc target" },
  { id: "P3HS02", diem_tu: 80, diem_den: 89.99, he_so: 1.0, mo_ta: "Dat muc co ban" },
  { id: "P3HS03", diem_tu: 90, diem_den: 99.99, he_so: 1.2, mo_ta: "Dat tot" },
  { id: "P3HS04", diem_tu: 100, diem_den: 119.99, he_so: 1.5, mo_ta: "Vuot target" },
  { id: "P3HS05", diem_tu: 120, diem_den: 999.99, he_so: 2.0, mo_ta: "Vuot target xuat sac" },
];

const kpis = [
  { id: "P3KPI01", ten_kpi: "Hoan thanh cong viec", don_vi_tinh: "%", mo_ta: "Ty le dau viec hoan thanh dung cam ket trong thang" },
  { id: "P3KPI02", ten_kpi: "Chat luong dau ra", don_vi_tinh: "%", mo_ta: "Ty le dau ra dat yeu cau chat luong" },
  { id: "P3KPI03", ten_kpi: "Tien do", don_vi_tinh: "%", mo_ta: "Muc do dap ung tien do theo target" },
  { id: "P3KPI04", ten_kpi: "Phoi hop", don_vi_tinh: "diem", mo_ta: "Muc do phoi hop voi dong nghiep va phong ban lien quan" },
  { id: "P3KPI05", ten_kpi: "Cai tien quy trinh", don_vi_tinh: "diem", mo_ta: "Dong gop cai tien cach lam, cong cu hoac quy trinh trong thang" },
];

const weightsByDepartment = new Map<string, Array<[string, number]>>([
  ["IT", [["P3KPI01", 25], ["P3KPI02", 30], ["P3KPI03", 25], ["P3KPI04", 10], ["P3KPI05", 10]]],
  ["KD", [["P3KPI01", 20], ["P3KPI02", 20], ["P3KPI03", 35], ["P3KPI04", 15], ["P3KPI05", 10]]],
  ["HCNS", [["P3KPI01", 30], ["P3KPI02", 25], ["P3KPI03", 20], ["P3KPI04", 15], ["P3KPI05", 10]]],
]);

const currentNhanSuInclude = {
  quyet_dinh_nhan_su: {
    where: { trang_thai: "HIEU_LUC" },
    orderBy: { ngay_hieu_luc: "desc" as const },
    take: 1,
    include: {
      phong_ban: true,
      chuc_vu: { include: { nhom_chuc_danh: true } },
    },
  },
};

const getCurrentNhanSu = (employee: any) => employee?.quyet_dinh_nhan_su?.[0];

const main = async () => {
  for (const item of heSo) {
    await prisma.cau_hinh_he_so_p3.upsert({
      where: { id: item.id },
      update: item,
      create: { ...item, trang_thai: "AP_DUNG" },
    });
  }

  for (const item of kpis) {
    await prisma.danh_muc_kpi_p3.upsert({
      where: { id: item.id },
      update: { ...item, trang_thai: "AP_DUNG" },
      create: { ...item, trang_thai: "AP_DUNG" },
    });
  }

  const employees = await prisma.nhan_vien.findMany({
    where: { trang_thai: { not: "nghi_viec" } },
    include: currentNhanSuInclude,
  });
  const director = employees.find((emp: any) => getCurrentNhanSu(emp)?.id_chuc_vu_moi === "GD") || employees[0];
  const kpiMap = new Map((await prisma.danh_muc_kpi_p3.findMany()).map((item) => [item.id, item]));
  const p3Employees = employees
    .filter((emp: any) => weightsByDepartment.has(getCurrentNhanSu(emp)?.id_pban_moi))
    .slice(0, 8);

  for (let i = 0; i < p3Employees.length; i += 1) {
    const emp: any = p3Employees[i];
    const nhanSu = getCurrentNhanSu(emp);
    const idPb = nhanSu?.id_pban_moi;
    const weights = weightsByDepartment.get(idPb);
    if (!weights) continue;
    const manager =
      employees.find((candidate: any) => {
        const candidateNhanSu = getCurrentNhanSu(candidate);
        return candidate.cccd !== emp.cccd && candidateNhanSu?.id_pban_moi === idPb && candidateNhanSu?.id_chuc_vu_moi === "TP";
      }) || director;
    const nhomChucDanh = nhanSu?.chuc_vu?.nhom_chuc_danh;
    const idGanKpi = `P3_${String(i + 1).padStart(4, "0")}`;
    const scoreRates = [0.92, 1.05, 1.12, 0.88, 1.18];

    await prisma.gan_kpi_p3.upsert({
      where: { id: idGanKpi },
      update: {},
      create: {
        id: idGanKpi,
        id_pb_snapshot: idPb,
        cccd_nv: emp.cccd,
        cccd_truong_phong: manager.cccd,
        cccd_nguoi_duyet: director?.cccd,
        id_nhom_chuc_danh_snapshot: nhomChucDanh?.id_nhom_chuc_danh,
        thang: 6,
        nam: 2026,
        luong_p3_toi_da_snapshot: Number(nhomChucDanh?.luong_p3_toi_da || 0),
        trang_thai: "APPROVED",
        submitted_at: new Date("2026-06-02"),
        approved_at: new Date("2026-06-03"),
      },
    });

    let tongDiem = 0;
    const detailRows = weights.map(([idKpi, trongSo], detailIndex) => {
      const kpi = kpiMap.get(idKpi)!;
      const target = 100;
      const diemDat = Number((target * scoreRates[(i + detailIndex) % scoreRates.length]).toFixed(2));
      const diemQuyDoi = Number(((diemDat / target) * trongSo).toFixed(2));
      tongDiem += diemQuyDoi;
      return {
        id: `P3D${String(i + 1).padStart(2, "0")}${String(detailIndex + 1).padStart(2, "0")}`,
        id_gan_kpi: idGanKpi,
        id_kpi: idKpi,
        ten_kpi_snapshot: kpi.ten_kpi,
        don_vi_tinh_snapshot: kpi.don_vi_tinh,
        trong_so_snapshot: trongSo,
        diem_target: target,
        diem_dat: diemDat,
        diem_quy_doi: diemQuyDoi,
        ghi_chu: "Du lieu seed KPI P3 do truong phong tao va cham cuoi thang",
      };
    });

    await prisma.chi_tiet_gan_kpi_p3.deleteMany({ where: { id_gan_kpi: idGanKpi } });
    await prisma.chi_tiet_gan_kpi_p3.createMany({ data: detailRows });

    tongDiem = Number(tongDiem.toFixed(2));
    const config = await prisma.cau_hinh_he_so_p3.findFirst({
      where: { trang_thai: "AP_DUNG", diem_tu: { lte: tongDiem }, diem_den: { gte: tongDiem } },
      orderBy: { diem_tu: "desc" },
    });
    const heSoKpi = Number(config?.he_so || 1);
    await prisma.gan_kpi_p3.update({
      where: { id: idGanKpi },
      data: {
        tong_diem: tongDiem,
        he_so_kpi: heSoKpi,
        luong_p3_thuc_nhan: Number((Number(nhomChucDanh?.luong_p3_toi_da || 0) * heSoKpi).toFixed(2)),
        trang_thai: "EVALUATED",
        evaluated_at: new Date("2026-06-30"),
      },
    });
  }

  console.log("Seed P3 manager-owned employee KPI done");
};

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

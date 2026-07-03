import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client/index";
import { PrismaPg } from "@prisma/adapter-pg";
import { bangluongService } from "../src/services/bangluongService";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

const thang = 6;
const nam = 2026;
const idKyCong = `${nam}-${String(thang).padStart(2, "0")}`;
const idKyLuong = `KL${nam}${String(thang).padStart(2, "0")}`;
const idTongHop = `THTN${nam}${String(thang).padStart(2, "0")}`;

const dateOnly = (day: number) => new Date(nam, thang - 1, day);
const money = (value: number) => Number(value.toFixed(2));

const main = async () => {
  const employees = await prisma.nhan_vien.findMany({
    where: {
      trang_thai: { not: "nghi_viec" },
      quyet_dinh_nhan_su: { some: { trang_thai: "HIEU_LUC" } },
    },
    take: 8,
    orderBy: { ho_ten: "asc" },
    include: {
      quyet_dinh_nhan_su: {
        where: { trang_thai: "HIEU_LUC" },
        orderBy: { ngay_hieu_luc: "desc" },
        take: 1,
        include: { chuc_vu: { include: { nhom_chuc_danh: true } }, phong_ban: true },
      },
    },
  });

  if (!employees.length) throw new Error("Seed can nghiep vu nhan vien HIEU_LUC");
  const actor = { cccd: employees[0].cccd, role: "hr" };
  const manager = employees[1] || employees[0];

  await prisma.ky_cong.upsert({
    where: { thang_nam: { thang, nam } },
    create: {
      id_ky_cong: idKyCong,
      thang,
      nam,
      so_ngay_cong_chuan: 26,
      ngay_chot_cong: 2,
      trang_thai: "CLOSED",
      dong_luc: new Date(),
      cccd_hr_tao: actor.cccd,
      cccd_nguoi_chot: actor.cccd,
      ghi_chu: "Seed luong nghiep vu 06/2026: ky cong da chot",
    },
    update: {
      so_ngay_cong_chuan: 26,
      trang_thai: "CLOSED",
      dong_luc: new Date(),
      cccd_nguoi_chot: actor.cccd,
    },
  });

  for (const [index, employee] of employees.entries()) {
    const current = employee.quyet_dinh_nhan_su[0];
    await prisma.bang_cong_thang.upsert({
      where: { id_ky_cong_cccd_nv: { id_ky_cong: idKyCong, cccd_nv: employee.cccd } },
      create: {
        id_bang_cong_thang: `BCT${nam}${String(thang).padStart(2, "0")}${String(index + 1).padStart(4, "0")}`,
        id_ky_cong: idKyCong,
        cccd_nv: employee.cccd,
        id_pb: current?.id_pban_moi || current?.phong_ban?.id_pb || null,
        so_ngay_cong_chuan: 26,
        so_ngay_cong_thuc_te: index === 0 ? 23 : 22,
        so_ngay_nghi_huong_luong: index === 0 ? 1 : 2,
        so_ngay_nghi_khong_luong: 0,
        so_ngay_nghi_om: 0,
        so_ngay_nghi_thai_san: 0,
        so_lan_di_muon: index % 2,
        tong_phut_di_muon: index % 2 ? 15 : 0,
        so_gio_ot_thuc_te: index < 3 ? 6 : 2,
        trang_thai: "LOCKED",
        xac_nhan_nhan_vien: "DA_XAC_NHAN",
        ngay_xac_nhan_nhan_vien: new Date(),
        xac_nhan_truong_phong: "DA_XAC_NHAN",
        cccd_truong_phong_xac_nhan: manager.cccd,
        ngay_xac_nhan_truong_phong: new Date(),
      },
      update: {
        so_ngay_cong_chuan: 26,
        so_ngay_cong_thuc_te: index === 0 ? 23 : 22,
        so_ngay_nghi_huong_luong: index === 0 ? 1 : 2,
        so_gio_ot_thuc_te: index < 3 ? 6 : 2,
        trang_thai: "LOCKED",
        xac_nhan_nhan_vien: "DA_XAC_NHAN",
        xac_nhan_truong_phong: "DA_XAC_NHAN",
        ngay_xac_nhan_nhan_vien: new Date(),
        ngay_xac_nhan_truong_phong: new Date(),
      },
    });
  }

  let kpi = await prisma.danh_muc_kpi_p3.findFirst({ orderBy: { id: "asc" } });
  if (!kpi) {
    kpi = await prisma.danh_muc_kpi_p3.create({
      data: { id: "KPI_SEED", ten_kpi: "Hoan thanh muc tieu thang", don_vi_tinh: "%", trang_thai: "AP_DUNG" },
    });
  }

  let heSo = await prisma.cau_hinh_he_so_p3.findFirst({
    where: { trang_thai: "AP_DUNG", diem_tu: { lte: 90 }, diem_den: { gte: 90 } },
  });
  if (!heSo) {
    heSo = await prisma.cau_hinh_he_so_p3.create({
      data: { id: "HS_SEED90", diem_tu: 80, diem_den: 100, he_so: 1, trang_thai: "AP_DUNG" },
    });
  }

  for (const [index, employee] of employees.entries()) {
    const current = employee.quyet_dinh_nhan_su[0];
    const nhom = current?.chuc_vu?.nhom_chuc_danh;
    const ganId = `P3T6${String(index + 1).padStart(4, "0")}`.slice(0, 10);
    const luongP3ToiDa = Number(nhom?.luong_p3_toi_da || 3000000);
    await prisma.gan_kpi_p3.upsert({
      where: { cccd_nv_thang_nam: { cccd_nv: employee.cccd, thang, nam } },
      create: {
        id: ganId,
        id_pb_snapshot: current?.id_pban_moi || current?.phong_ban?.id_pb || null,
        cccd_nv: employee.cccd,
        cccd_truong_phong: manager.cccd,
        cccd_nguoi_duyet: actor.cccd,
        id_nhom_chuc_danh_snapshot: nhom?.id_nhom_chuc_danh || null,
        thang,
        nam,
        tong_diem: 90,
        he_so_kpi: Number(heSo.he_so),
        luong_p3_toi_da_snapshot: luongP3ToiDa,
        luong_p3_thuc_nhan: money(luongP3ToiDa * Number(heSo.he_so)),
        trang_thai: "LOCKED",
        ngay_cong_khai: new Date(),
        ngay_chot_phong_ban: new Date(),
        submitted_at: new Date(),
        approved_at: new Date(),
        evaluated_at: new Date(),
        chi_tiet_gan_kpi_p3: {
          create: {
            id: `DKPI${String(index + 1).padStart(6, "0")}`.slice(0, 12),
            id_kpi: kpi.id,
            ten_kpi_snapshot: kpi.ten_kpi,
            don_vi_tinh_snapshot: kpi.don_vi_tinh,
            trong_so_snapshot: 100,
            diem_target: 100,
            diem_dat: 90,
            diem_quy_doi: 90,
            ghi_chu: "Seed KPI da cong khai, da chot phong ban, da duyet BGĐ",
          },
        },
      },
      update: {
        cccd_truong_phong: manager.cccd,
        cccd_nguoi_duyet: actor.cccd,
        tong_diem: 90,
        he_so_kpi: Number(heSo.he_so),
        luong_p3_toi_da_snapshot: luongP3ToiDa,
        luong_p3_thuc_nhan: money(luongP3ToiDa * Number(heSo.he_so)),
        trang_thai: "LOCKED",
        ngay_cong_khai: new Date(),
        ngay_chot_phong_ban: new Date(),
        submitted_at: new Date(),
        approved_at: new Date(),
        evaluated_at: new Date(),
      },
    });
  }

  await prisma.phan_hoi_thu_nhap.deleteMany({ where: { id_tong_hop: idTongHop } });
  await prisma.chi_tiet_tong_hop_thu_nhap.deleteMany({ where: { id_tong_hop: idTongHop } });
  await prisma.tong_hop_thu_nhap.upsert({
    where: { thang_nam: { thang, nam } },
    create: {
      id_tong_hop: idTongHop,
      thang,
      nam,
      ten_danh_sach: "Tong hop thuong/phat/phu cap thang 06/2026",
      han_phan_hoi: dateOnly(25),
      ngay_chot: dateOnly(27),
      trang_thai: "LOCKED",
      cccd_hr_tao: actor.cccd,
      ngay_cong_khai: new Date(),
      ngay_khoa: new Date(),
      ghi_chu: "Seed luong nghiep vu: danh sach da cong khai va da chot",
    },
    update: {
      trang_thai: "LOCKED",
      ngay_cong_khai: new Date(),
      ngay_khoa: new Date(),
      cccd_hr_tao: actor.cccd,
    },
  });

  const detailRows = employees.flatMap((employee, index) => [
    {
      id_chi_tiet: `CTTN${String(index + 1).padStart(4, "0")}A`,
      id_tong_hop: idTongHop,
      cccd_nv: employee.cccd,
      nhom_du_lieu: "PHU_CAP",
      ten_khoan: "Phu cap an trua phat sinh",
      so_tien: 650000,
      co_tinh_thue: false,
      co_tinh_bhxh: false,
      ghi_chu: "Seed FE test luong 06/2026",
    },
    {
      id_chi_tiet: `CTTN${String(index + 1).padStart(4, "0")}B`,
      id_tong_hop: idTongHop,
      cccd_nv: employee.cccd,
      nhom_du_lieu: "THUONG",
      ten_khoan: index < 2 ? "Thuong du an" : "Thuong hieu suat",
      so_tien: index < 2 ? 1500000 : 750000,
      co_tinh_thue: true,
      co_tinh_bhxh: false,
      ghi_chu: "Khoan thuong da khoa tu bang tong hop",
    },
    ...(index === 0
      ? [
          {
            id_chi_tiet: `CTTN${String(index + 1).padStart(4, "0")}C`,
            id_tong_hop: idTongHop,
            cccd_nv: employee.cccd,
            nhom_du_lieu: "PHAT",
            ten_khoan: "Phat di muon",
            so_tien: 200000,
            co_tinh_thue: false,
            co_tinh_bhxh: false,
            ghi_chu: "Seed khoan phat",
          },
        ]
      : []),
  ]);
  await prisma.chi_tiet_tong_hop_thu_nhap.createMany({ data: detailRows, skipDuplicates: true });

  let kyLuong = await prisma.ky_luong.findUnique({ where: { thang_nam: { thang, nam } } });
  if (!kyLuong) {
    await bangluongService.createKyLuong({ thang, nam, ngay_khoa_luong: dateOnly(30) }, actor);
  } else if (!["DRAFT", "GENERATED", "SENT_TEMP"].includes(kyLuong.trang_thai)) {
    console.log(`Ky luong ${idKyLuong} dang ${kyLuong.trang_thai}, khong sinh lai.`);
    return;
  }

  await bangluongService.generatePayroll(idKyLuong, {
    dieu_chinh_ky_truoc: [
      {
        cccd_nv: employees[0].cccd,
        tang: 300000,
        giam: 0,
        ly_do: "Bu tien OT thang truoc theo ngoai le sau chot",
      },
      {
        cccd_nv: employees[1]?.cccd || employees[0].cccd,
        tang: 0,
        giam: 150000,
        ly_do: "Tru sai lech phu cap thang truoc",
      },
    ],
  });
  await bangluongService.sendTemporaryPayslips(idKyLuong, actor);

  const summary = {
    ky_cong: await prisma.ky_cong.findUnique({ where: { id_ky_cong: idKyCong }, select: { id_ky_cong: true, trang_thai: true } }),
    bang_cong_locked: await prisma.bang_cong_thang.count({ where: { id_ky_cong: idKyCong, trang_thai: "LOCKED" } }),
    kpi_locked: await prisma.gan_kpi_p3.count({ where: { thang, nam, trang_thai: "LOCKED" } }),
    tong_hop: await prisma.tong_hop_thu_nhap.findUnique({ where: { id_tong_hop: idTongHop }, select: { id_tong_hop: true, trang_thai: true } }),
    ky_luong: await prisma.ky_luong.findUnique({ where: { id_ky_luong: idKyLuong }, select: { id_ky_luong: true, trang_thai: true } }),
    phieu_luong: await prisma.phieu_luong.count({ where: { id_ky_luong: idKyLuong } }),
  };
  console.log(JSON.stringify(summary, null, 2));
};

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

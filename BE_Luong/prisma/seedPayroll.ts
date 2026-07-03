const toNumber = (value: any) => (value === null || value === undefined ? 0 : Number(value));

/**
 * Chỉ chuẩn bị nguồn dữ liệu tính lương. HR phải đi đúng luồng:
 * chốt công -> tạo kỳ lương -> sinh -> duyệt/công bố/khóa.
 */
export const seedPayroll = async (prisma: any) => {
  const employees = await prisma.nhan_vien.findMany({
    where: {
      trang_thai: { not: "nghi_viec" },
      quyet_dinh_nhan_su: { some: { trang_thai: "HIEU_LUC" } },
    },
    include: {
      quyet_dinh_luong: {
        where: { trang_thai: "HIEU_LUC" },
        orderBy: { ngay_ap_dung: "desc" },
        take: 1,
        include: { bang_luong_chuc_vu: true },
      },
    },
    orderBy: { ho_ten: "asc" },
  });
  if (!employees.length) return;

  const mucThuong = await prisma.muc_thuong_phat.findFirst({
    where: { id_loai_tp: "THUONG", trang_thai: "AP_DUNG" },
  });
  const mucPhat = await prisma.muc_thuong_phat.findFirst({
    where: { id_loai_tp: "PHAT", trang_thai: "AP_DUNG" },
  });

  const decisions: any[] = [];
  if (mucThuong) {
    decisions.push({
      id_qd_tp: "QDTPMAY001",
      so_quyet_dinh: "QD-THUONG-THANG-05-2026",
      cccd_nv: employees[0].cccd,
      id_muc_tp: mucThuong.id_muc_tp,
      gia_tri_ap_dung: toNumber(mucThuong.gia_tri) || 1000000,
      hinh_thuc_ap_dung: mucThuong.hinh_thuc,
      loai_ap_dung: "THUONG",
      co_tinh_thue: mucThuong.co_tinh_thue,
      ngay_ban_hanh: new Date(2026, 4, 20),
      ngay_hieu_luc: new Date(2026, 4, 20),
      nguoi_ky: "Giam doc seed",
      ghi_chu: "Chi duoc tinh trong bang luong thang 05/2026",
      trang_thai: "HIEU_LUC",
    });
  }
  if (mucPhat && employees[1]) {
    decisions.push({
      id_qd_tp: "QDTPMAY002",
      so_quyet_dinh: "QD-PHAT-THANG-05-2026",
      cccd_nv: employees[1].cccd,
      id_muc_tp: mucPhat.id_muc_tp,
      gia_tri_ap_dung: toNumber(mucPhat.gia_tri) || 300000,
      hinh_thuc_ap_dung: mucPhat.hinh_thuc,
      loai_ap_dung: "PHAT",
      co_tinh_thue: mucPhat.co_tinh_thue,
      ngay_ban_hanh: new Date(2026, 4, 20),
      ngay_hieu_luc: new Date(2026, 4, 20),
      nguoi_ky: "Giam doc seed",
      ghi_chu: "Chi duoc tinh trong bang luong thang 05/2026",
      trang_thai: "HIEU_LUC",
    });
  }
  if (decisions.length) {
    await prisma.quyet_dinh_thuong_phat.createMany({ data: decisions, skipDuplicates: true });
  }

  const deductions = await prisma.khau_tru_khac.findMany({ where: { trang_thai: "AP_DUNG", bat_buoc: true } });
  const deductionRows: any[] = [];
  let counter = 1;
  for (const month of [5, 6]) {
    for (const employee of employees) {
      for (const deduction of deductions) {
        const p1 = toNumber(employee.quyet_dinh_luong?.[0]?.bang_luong_chuc_vu?.luong);
        const amount = deduction.kieu_tinh === "PHAN_TRAM"
          ? Math.round((p1 * toNumber(deduction.gia_tri)) / 100)
          : toNumber(deduction.gia_tri);
        deductionRows.push({
          id_lich_su_khau_tru: `KTF${String(counter).padStart(7, "0")}`.slice(0, 10),
          cccd_nv: employee.cccd,
          id_khau_tru: deduction.id_khau_tru,
          thang: month,
          nam: 2026,
          so_tien_ap_dung: amount,
          ghi_chu: `Seed khau tru thang ${String(month).padStart(2, "0")}/2026`,
        });
        counter += 1;
      }
    }
  }
  if (deductionRows.length) {
    await prisma.lich_su_khau_tru_khac_nv.createMany({ data: deductionRows, skipDuplicates: true });
  }

  console.log({
    huong_dan: [
      "Chot ky cong 05/2026, tao va sinh bang luong 05/2026",
      "Khoa bang luong 05/2026, mo/chot ky cong 06/2026, sinh bang luong 06/2026",
      "QDTPMAY001/QDTPMAY002 chi xuat hien trong thang 05, khong xuat hien thang 06",
    ],
    quyet_dinh_thuong_phat_thang_5: decisions.length,
  });
};

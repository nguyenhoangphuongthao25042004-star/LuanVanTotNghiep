import { formatDateOutput } from "../utils/ngaythang";

const toNumber = (value: any) =>
  value === null || value === undefined ? 0 : Number(value);

const toPhuCapResponse = async (
  pc: any,
  totalEmployees: number,
  countEmployeesByAssignment: (where: any) => Promise<number>,
) => {
  let soNhanVienHuong = 0;
  let doiTuongApDung: any = null;
  let ghiChuThongKe: string | null = null;

  if (pc.pham_vi_ap_dung === "TOAN_CONG_TY") {
    soNhanVienHuong = totalEmployees;
    doiTuongApDung = { loai: "TOAN_CONG_TY", ten: "Toan cong ty" };
  } else if (pc.pham_vi_ap_dung === "PHONG_BAN") {
    soNhanVienHuong = await countEmployeesByAssignment({
      id_pban_moi: pc.id_pban,
    });
    doiTuongApDung = {
      loai: "PHONG_BAN",
      id: pc.id_pban,
      ten: pc.phong_ban?.ten_pb || null,
    };
  } else if (pc.pham_vi_ap_dung === "CHUC_VU") {
    soNhanVienHuong = await countEmployeesByAssignment({
      id_chuc_vu_moi: pc.id_chuc_vu,
    });
    doiTuongApDung = {
      loai: "CHUC_VU",
      id: pc.id_chuc_vu,
      ten: pc.chuc_vu?.ten_chuc_vu || null,
    };
  } else if (pc.pham_vi_ap_dung === "DOI_TUONG") {
    doiTuongApDung = {
      loai: "DOI_TUONG",
      id: pc.id_doi_tuong,
      ten: pc.doi_tuong_phu_cap?.ten_doi_tuong || null,
    };
    ghiChuThongKe =
      "Chua co bang gan nhan vien voi doi tuong phu cap, nen chua tinh duoc so nhan vien huong.";
  }

  return {
    id_pc: pc.id_pc,
    ten_pc: pc.ten_pc,
    loai_phu_cap: pc.loai_phu_cap
      ? {
          id_loai_pc: pc.loai_phu_cap.id_loai_pc,
          ten_loai: pc.loai_phu_cap.ten_loai,
        }
      : null,
    pham_vi_ap_dung: pc.pham_vi_ap_dung,
    doi_tuong_ap_dung: doiTuongApDung,
    kieu_tinh: pc.kieu_tinh,
    gia_tri: toNumber(pc.gia_tri),
    chu_ky_chi_tra: pc.chu_ky_chi_tra,
    co_tinh_thue: pc.co_tinh_thue,
    trang_thai: pc.trang_thai,
    so_nhan_vien_huong: soNhanVienHuong,
    ghi_chu_thong_ke: ghiChuThongKe,
  };
};

const toNgayNghiLeResponse = (item: any) => ({
  id_ngay_nghi: item.id_ngay_nghi,
  ten_ngay_nghi: item.ten_ngay_nghi,
  ngay: formatDateOutput(item.ngay),
  ngay_bat_dau: formatDateOutput(item.ngay_bat_dau || item.ngay),
  ngay_ket_thuc: formatDateOutput(item.ngay_ket_thuc || item.ngay),
  so_ngay: Number(item.so_ngay) || 0,
  huong_luong: item.huong_luong,
  trang_thai: item.trang_thai,
});

const toNghiPhepNamResponse = (item: any) => ({
  id_han_muc: item.id_han_muc,
  nam: item.nam,
  nhan_vien: {
    cccd: item.nhan_vien.cccd,
    ho_ten: item.nhan_vien.ho_ten,
    trang_thai: item.nhan_vien.trang_thai,
  },
  loai_nghi_phep: {
    id_loai_nghi: item.loai_nghi_phep.id_loai_nghi,
    ten_loai: item.loai_nghi_phep.ten_loai,
    ma_loai: item.loai_nghi_phep.ma_loai,
  },
  so_ngay_duoc_nghi: Number(item.so_ngay_duoc_nghi) || 0,
  so_ngay_da_nghi: Number(item.so_ngay_da_nghi) || 0,
  so_ngay_con_lai: Number(item.so_ngay_con_lai) || 0,
  ghi_chu: item.ghi_chu,
});

const toBaoHiemReportItem = (bh: any, count: number, aggregate: any) => ({
  id_bao_hiem: bh.id_bao_hiem,
  ten_bao_hiem: bh.ten_bao_hiem,
  loai_khau_tru: bh.loai_khau_tru?.ten_loai || null,
  phan_tram_nld: toNumber(bh.phan_tram_nld),
  phan_tram_cong_ty: toNumber(bh.phan_tram_cong_ty),
  trang_thai: bh.trang_thai,
  so_nhan_vien_dong: count,
  tong_nhan_vien_dong: toNumber(aggregate._sum.so_tien_nld),
  tong_cong_ty_dong: toNumber(aggregate._sum.so_tien_cong_ty),
});

const toKhauTruKhacReportItem = (kt: any, count: number, aggregate: any) => ({
  id_khau_tru: kt.id_khau_tru,
  ten_khau_tru: kt.ten_khau_tru,
  loai_khau_tru: kt.loai_khau_tru?.ten_loai || null,
  kieu_tinh: kt.kieu_tinh,
  gia_tri: toNumber(kt.gia_tri),
  bat_buoc: kt.bat_buoc,
  trang_thai: kt.trang_thai,
  so_nhan_vien_bi_khau_tru: count,
  tong_tien_khau_tru: toNumber(aggregate._sum.so_tien_ap_dung),
});

const toOTResponse = (item: any) => ({
  id_cau_hinh_ot: item.id_cau_hinh_ot,
  ten_cau_hinh: item.ten_cau_hinh,
  loai_ot: item.loai_ot,
  he_so: toNumber(item.he_so),
  gio_bat_dau: item.gio_bat_dau,
  gio_ket_thuc: item.gio_ket_thuc,
  co_tinh_thue: item.co_tinh_thue,
  ngay_ap_dung: formatDateOutput(item.ngay_ap_dung),
  ngay_ket_thuc: formatDateOutput(item.ngay_ket_thuc),
  trang_thai: item.trang_thai,
});

const toThuongPhatResponse = (item: any) => ({
  id_qd_tp: item.id_qd_tp,
  so_quyet_dinh: item.so_quyet_dinh,
  nhan_vien: item.nhan_vien,
  loai_ap_dung: item.loai_ap_dung,
  muc_thuong_phat: {
    id_muc_tp: item.muc_thuong_phat.id_muc_tp,
    ten_muc: item.muc_thuong_phat.ten_muc,
    loai_thuong_phat: item.muc_thuong_phat.loai_thuong_phat
      ? {
          id_loai_tp: item.muc_thuong_phat.loai_thuong_phat.id_loai_tp,
          ten_loai: item.muc_thuong_phat.loai_thuong_phat.ten_loai,
          loai: item.muc_thuong_phat.loai_thuong_phat.loai,
        }
      : null,
  },
  gia_tri_ap_dung: toNumber(item.gia_tri_ap_dung),
  hinh_thuc_ap_dung: item.hinh_thuc_ap_dung,
  co_tinh_thue: item.co_tinh_thue,
  ngay_ban_hanh: formatDateOutput(item.ngay_ban_hanh),
  ngay_hieu_luc: formatDateOutput(item.ngay_hieu_luc),
  ngay_het_han: formatDateOutput(item.ngay_het_han),
  trang_thai: item.trang_thai,
});

export const baocaonhansuMapper = {
  toPhuCapResponse,
  toNgayNghiLeResponse,
  toNghiPhepNamResponse,
  toBaoHiemReportItem,
  toKhauTruKhacReportItem,
  toOTResponse,
  toThuongPhatResponse,
};

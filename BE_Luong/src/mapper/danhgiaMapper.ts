const toNumber = (value: any) =>
  value === null || value === undefined ? 0 : Number(value);

const parseCriterionTitle = (noiDung: string) => {
  const [title] = String(noiDung || "").split(":");
  return title?.trim() || "";
};

const toTieuChiResponse = (item: any) => ({
  id: item.id,
  ma_tieu_chi: item.ma_tieu_chi,
  id_nhom: item.id_nhom,
  ten_nhom: item.ten_nhom,
  noi_dung: item.noi_dung,
  cap_do: item.cap_do,
  diem: item.diem,
  so_luong_danh_gia_su_dung: 0,
});

const toCauHinhHeSoResponse = (item: any, diemToiDa?: number) => ({
  id: item.id,
  diem_toi_da: diemToiDa ?? item.diem_toi_da,
  he_so_min: toNumber(item.he_so_min),
  he_so_max: toNumber(item.he_so_max),
  trang_thai: item.trang_thai,
});

const toCauHinhLuongResponse = (item: any) => ({
  id: item.id,
  bien_do: toNumber(item.bien_do),
  so_bac: item.so_bac,
  trang_thai: item.trang_thai,
});

const toBacLuongResponse = (item: any) => ({
  id_bang_luong_cv: item.id_bang_luong_cv,
  id_cau_hinh_p1: item.id_cau_hinh_p1,
  id_cvu_danhgia: item.id_cau_hinh_p1,
  bac: item.bac,
  ty_le: toNumber(item.ty_le),
  luong: toNumber(item.luong),
  ngay_ap_dung: item.ngay_ap_dung,
  trang_thai: item.trang_thai,
});

const toBangBacPreviewResponse = (item: any) => ({
  bac: item.bac,
  ty_le: item.ty_le,
});

const groupCriteriaLevels = (criteria: any[] = []) => {
  const map = new Map<string, any>();

  for (const item of criteria) {
    if (!map.has(item.ma_tieu_chi)) {
      map.set(item.ma_tieu_chi, {
        ma_tieu_chi: item.ma_tieu_chi,
        ten_tieu_chi: parseCriterionTitle(item.noi_dung),
        so_cap_do: 0,
        cap_do: [],
      });
    }

    const criterion = map.get(item.ma_tieu_chi);
    criterion.cap_do.push({
      id: item.id,
      cap_do: item.cap_do,
      diem: item.diem,
      noi_dung: item.noi_dung,
      so_luong_danh_gia_su_dung: 0,
    });
    criterion.so_cap_do = criterion.cap_do.length;
  }

  return Array.from(map.values());
};

const toNhomResponse = (item: any) => ({
  id: item.id,
  ten_nhom: item.ten_nhom,
  trong_so: toNumber(item.trong_so),
  so_luong_tieu_chi_cap_do: 0,
  tieu_chi: groupCriteriaLevels(item.tieu_chi || []),
});

const toCvuDanhGiaResponse = (item: any) => ({
  id_cau_hinh_p1: item.id_cau_hinh_p1,
  id_cvu_danhgia: item.id_cau_hinh_p1,
  id_chuc_vu: item.id_chuc_vu,
  id_cau_hinh_luong: item.id_cau_hinh_luong,
  ten_chuc_vu: item.chuc_vu?.ten_chuc_vu,
  luong_muc_giua: toNumber(item.luong_muc_giua),
  luong_chuan: toNumber(item.luong_muc_giua),
  ngay_tao: item.ngay_tao,
  ngay_danh_gia: item.ngay_tao,
  trang_thai: item.trang_thai,
  nhom_danh_gia: [],
  bang_luong_chuc_vu: (item.bang_luong_chuc_vu || []).map(toBacLuongResponse),
});

export const danhgiaMapper = {
  toNhomResponse,
  toTieuChiResponse,
  toCauHinhHeSoResponse,
  toCauHinhLuongResponse,
  toBangBacPreviewResponse,
  toCvuDanhGiaResponse,
};

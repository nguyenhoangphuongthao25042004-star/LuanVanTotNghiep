const toNumber = (value: any) =>
  value === null || value === undefined ? null : Number(value);

const toNhomChucDanhResponse = (item: any) => ({
  id_nhom_chuc_danh: item.id_nhom_chuc_danh,
  ten_nhom: item.ten_nhom,
  luong_p3_toi_da: toNumber(item.luong_p3_toi_da),
  mo_ta: item.mo_ta,
  created_at: item.created_at,
  updated_at: item.updated_at,
  so_luong_chuc_vu: item._count?.chuc_vu || 0,
  chuc_vu: (item.chuc_vu || []).map((cv: any) => ({
    id_chuc_vu: cv.id_chuc_vu,
    ten_chuc_vu: cv.ten_chuc_vu,
    luong_p2_toi_da: toNumber(cv.luong_p2_toi_da),
    trang_thai: cv.trang_thai,
  })),
});

const toKyDanhGiaResponse = (item: any) => ({
  id: item.id,
  ten_ky: item.ten_ky,
  ngay_bat_dau: item.ngay_bat_dau,
  ngay_ket_thuc: item.ngay_ket_thuc,
  mo_ta: item.mo_ta,
  trang_thai: item.trang_thai,
  cccd_nguoi_tao: item.cccd_nguoi_tao,
  created_at: item.created_at,
  updated_at: item.updated_at,
});

const toThongBaoKyDanhGiaResponse = (item: any) => ({
  loai_su_kien: "BAT_DAU_DANH_GIA_P2",
  tieu_de: "Kỳ đánh giá P2 đã bắt đầu",
  noi_dung: `Kỳ ${item.ten_ky} đang diễn ra. Trưởng phòng có thể bắt đầu đánh giá nhân viên trong phòng.`,
  ky_danh_gia: toKyDanhGiaResponse(item),
});

const toNhomDanhGiaP2Response = (item: any) => ({
  id: item.id,
  ten_nhom: item.ten_nhom,
  mo_ta: item.mo_ta,
  trong_so: toNumber(item.trong_so),
  created_at: item.created_at,
  updated_at: item.updated_at,
  so_luong_tieu_chi: item._count?.danh_muc_tieu_chi || 0,
  tieu_chi: (item.danh_muc_tieu_chi || []).map((tc: any) => ({
    id: tc.id,
    ten_tieu_chi: tc.ten_tieu_chi,
    mo_ta: tc.mo_ta,
  })),
});

const toDanhMucTieuChiResponse = (item: any) => ({
  id: item.id,
  id_nhom_danh_gia_p2: item.id_nhom_danh_gia_p2,
  ten_nhom_danh_gia_p2: item.nhom_danh_gia_p2?.ten_nhom,
  ten_tieu_chi: item.ten_tieu_chi,
  mo_ta: item.mo_ta,
  created_at: item.created_at,
  updated_at: item.updated_at,
  so_luong_chuc_vu_ap_dung: item._count?.cau_hinh_tieu_chi_chuc_vu || 0,
  so_luong_nhom_chuc_danh_ap_dung:
    item._count?.cau_hinh_tieu_chi_nhom_chuc_danh || 0,
  so_luong_snapshot: item._count?.chi_tiet_danh_gia_p2 || 0,
});

const toCauHinhTieuChiResponse = (item: any) => ({
  id: item.id,
  id_chuc_vu: item.id_chuc_vu,
  ten_chuc_vu: item.chuc_vu?.ten_chuc_vu,
  id_tieu_chi: item.id_tieu_chi,
  ten_tieu_chi: item.tieu_chi?.ten_tieu_chi,
  mo_ta_tieu_chi: item.tieu_chi?.mo_ta,
  trong_so: toNumber(item.trong_so),
  created_at: item.created_at,
  updated_at: item.updated_at,
});

const toCauHinhTieuChiNhomResponse = (item: any) => ({
  id: item.id,
  id_nhom_chuc_danh: item.id_nhom_chuc_danh,
  ten_nhom_chuc_danh: item.nhom_chuc_danh?.ten_nhom,
  id_tieu_chi: item.id_tieu_chi,
  ten_tieu_chi: item.tieu_chi?.ten_tieu_chi,
  mo_ta_tieu_chi: item.tieu_chi?.mo_ta,
  id_nhom_danh_gia_p2: item.tieu_chi?.id_nhom_danh_gia_p2,
  ten_nhom_danh_gia_p2: item.tieu_chi?.nhom_danh_gia_p2?.ten_nhom,
  trong_so_nhom_danh_gia_p2: toNumber(item.tieu_chi?.nhom_danh_gia_p2?.trong_so),
  trong_so: toNumber(item.trong_so),
  created_at: item.created_at,
  updated_at: item.updated_at,
});

const getCurrentNhanSu = (employee: any) => employee?.quyet_dinh_nhan_su?.[0];

const toPhieuDetailResponse = (item: any) => ({
  id: item.id,
  cccd_nv: item.cccd_nv,
  ten_nhan_vien: item.nhan_vien?.ho_ten,
  nhan_vien_phong_ban: getCurrentNhanSu(item.nhan_vien)?.phong_ban?.ten_pb,
  nhan_vien_chuc_vu: getCurrentNhanSu(item.nhan_vien)?.chuc_vu?.ten_chuc_vu,
  cccd_manager: item.cccd_manager,
  ten_manager: item.manager?.ho_ten,
  manager_phong_ban: getCurrentNhanSu(item.manager)?.phong_ban?.ten_pb,
  manager_chuc_vu: getCurrentNhanSu(item.manager)?.chuc_vu?.ten_chuc_vu,
  ky_danh_gia: item.ky_danh_gia,
  tong_diem_nang_luc: toNumber(item.tong_diem_nang_luc),
  ty_le_nang_luc: toNumber(item.ty_le_nang_luc),
  luong_p1_snapshot: toNumber(item.luong_p1_snapshot),
  luong_p2_toi_da_snapshot: toNumber(item.luong_p2_toi_da_snapshot),
  luong_p2_thuc_nhan: toNumber(item.luong_p2_thuc_nhan),
  trang_thai: item.trang_thai,
  created_at: item.created_at,
  updated_at: item.updated_at,
  chi_tiet: (item.chi_tiet_danh_gia_p2 || []).map((detail: any) => ({
    id: detail.id,
    id_tieu_chi: detail.id_tieu_chi,
    ten_tieu_chi_snapshot: detail.ten_tieu_chi_snapshot,
    trong_so_snapshot: toNumber(detail.trong_so_snapshot),
    diem_toi_da_snapshot: detail.diem_toi_da_snapshot,
    diem_dat: detail.diem_dat,
  })),
});

const toPhieuListResponse = (item: any) => {
  const detail = toPhieuDetailResponse(item);
  delete (detail as any).chi_tiet;
  return detail;
};

const toFormDanhGiaResponse = (payload: any) => ({
  nhan_vien: payload.nhan_vien,
  chuc_vu: payload.chuc_vu,
  nhom_chuc_danh: payload.nhom_chuc_danh,
  cau_hinh_tieu_chi: payload.cau_hinh_tieu_chi.map(
    toCauHinhTieuChiNhomResponse,
  ),
  nhom_danh_gia: Object.values(
    payload.cau_hinh_tieu_chi.reduce((groups: any, item: any) => {
      const groupId = item.tieu_chi?.id_nhom_danh_gia_p2 || "KHONG_NHOM";
      if (!groups[groupId]) {
        groups[groupId] = {
          id_nhom_danh_gia_p2: item.tieu_chi?.id_nhom_danh_gia_p2 || null,
          ten_nhom_danh_gia_p2:
            item.tieu_chi?.nhom_danh_gia_p2?.ten_nhom || "Khong nhom",
          trong_so_nhom_danh_gia_p2: toNumber(
            item.tieu_chi?.nhom_danh_gia_p2?.trong_so,
          ),
          tieu_chi: [],
        };
      }
      groups[groupId].tieu_chi.push(toCauHinhTieuChiNhomResponse(item));
      return groups;
    }, {}),
  ),
  luong_p1_snapshot: payload.luong_p1_snapshot,
  luong_p2_toi_da_snapshot: payload.luong_p2_toi_da_snapshot,
  diem_toi_da_mac_dinh: payload.diem_toi_da || 10,
  cong_thuc: {
    diem_nang_luc: "Tổng(điểm đạt * trọng số / 100)",
    ty_le_nang_luc: "Điểm năng lực / 10",
    luong_p2_thuc_nhan: "P2 tối đa * tỷ lệ năng lực",
  },
});

export const p2Mapper = {
  toKyDanhGiaResponse,
  toThongBaoKyDanhGiaResponse,
  toNhomChucDanhResponse,
  toNhomDanhGiaP2Response,
  toDanhMucTieuChiResponse,
  toCauHinhTieuChiResponse,
  toCauHinhTieuChiNhomResponse,
  toPhieuListResponse,
  toPhieuDetailResponse,
  toFormDanhGiaResponse,
};

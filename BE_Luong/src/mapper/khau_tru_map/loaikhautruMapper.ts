const toResponse = (item: any) => {
  return {
    id_loai_khau_tru: item.id_loai_khau_tru,
    ma_loai: item.ma_loai,
    ten_loai: item.ten_loai,
    mo_ta: item.mo_ta,
    trang_thai: item.trang_thai,
    so_luong_bao_hiem: item._count?.bao_hiem || 0,
    so_luong_khau_tru_khac: item._count?.khau_tru_khac || 0,
  };
};
const toDetailResponse = (item: any) => {
  return {
    id_loai_khau_tru: item.id_loai_khau_tru,
    ma_loai: item.ma_loai,
    ten_loai: item.ten_loai,
    mo_ta: item.mo_ta,
    trang_thai: item.trang_thai,
    so_luong_bao_hiem: item._count?.bao_hiem || 0,
    so_luong_khau_tru_khac: item._count?.khau_tru_khac || 0,
    danh_sach_bao_hiem:
      item.bao_hiem?.map((bh: any) => ({
        id_bao_hiem: bh.id_bao_hiem,
        ten_bao_hiem: bh.ten_bao_hiem,
        phan_tram_nld: Number(bh.phan_tram_nld),
        phan_tram_cong_ty: Number(bh.phan_tram_cong_ty),
        trang_thai: bh.trang_thai,
      })) || [],
    danh_sach_khau_tru_khac:
      item.khau_tru_khac?.map((kt: any) => ({
        id_khau_tru: kt.id_khau_tru,
        ten_khau_tru: kt.ten_khau_tru,
        kieu_tinh: kt.kieu_tinh,
        gia_tri: Number(kt.gia_tri),
        bat_buoc: kt.bat_buoc,
        trang_thai: kt.trang_thai,
      })) || [],
  };
};
const toCreate = (body: any) => {
  return {
    id_loai_khau_tru: body.id_loai_khau_tru,
    ma_loai: body.ma_loai,
    ten_loai: body.ten_loai,
    mo_ta: body.mo_ta,
    trang_thai: "HOAT_DONG",
  };
};
const toUpdate = (body: any) => {
  return {
    ma_loai: body.ma_loai,
    ten_loai: body.ten_loai,
    mo_ta: body.mo_ta,
    trang_thai: body.trang_thai,
  };
};
export const loaikhautruMapper = {
  toResponse,
  toDetailResponse,
  toCreate,
  toUpdate,
};

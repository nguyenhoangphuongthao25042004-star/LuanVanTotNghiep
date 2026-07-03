import { formatDateOutput } from "../../utils/ngaythang";

const toResponse = (item: any) => {
  return {
    id_bao_hiem: item.id_bao_hiem,

    ten_bao_hiem: item.ten_bao_hiem,

    phan_tram_nld: Number(item.phan_tram_nld),

    phan_tram_cong_ty: Number(item.phan_tram_cong_ty),

    ngay_ap_dung: formatDateOutput(item.ngay_ap_dung),

    ngay_ket_thuc: formatDateOutput(item.ngay_ket_thuc),

    trang_thai: item.trang_thai,

    loai_khau_tru: {
      id_loai_khau_tru: item.loai_khau_tru?.id_loai_khau_tru,

      ten_loai: item.loai_khau_tru?.ten_loai,

      ma_loai: item.loai_khau_tru?.ma_loai,
    },

    so_luong_lich_su: item._count?.lich_su_bao_hiem_nv || 0,
  };
};

const toDetailResponse = (item: any) => {
  return {
    id_bao_hiem: item.id_bao_hiem,

    ten_bao_hiem: item.ten_bao_hiem,

    phan_tram_nld: Number(item.phan_tram_nld),

    phan_tram_cong_ty: Number(item.phan_tram_cong_ty),

    ngay_ap_dung: formatDateOutput(item.ngay_ap_dung),

    ngay_ket_thuc: formatDateOutput(item.ngay_ket_thuc),

    trang_thai: item.trang_thai,

    loai_khau_tru: {
      id_loai_khau_tru: item.loai_khau_tru?.id_loai_khau_tru,

      ten_loai: item.loai_khau_tru?.ten_loai,

      ma_loai: item.loai_khau_tru?.ma_loai,
    },

    so_luong_lich_su: item._count?.lich_su_bao_hiem_nv || 0,
  };
};

const toCreate = (body: any) => {
  return {
    id_bao_hiem: body.id_bao_hiem,

    ten_bao_hiem: body.ten_bao_hiem,

    phan_tram_nld: Number(body.phan_tram_nld),

    phan_tram_cong_ty: Number(body.phan_tram_cong_ty),

    ngay_ap_dung: formatDateOutput(new Date(body.ngay_ap_dung)),

    ngay_ket_thuc: body.ngay_ket_thuc ? formatDateOutput(new Date(body.ngay_ket_thuc)) : null,

    id_loai_khau_tru: body.id_loai_khau_tru,

    trang_thai: "AP_DUNG",
  };
};

const toUpdate = (body: any) => {
  return {
    ten_bao_hiem: body.ten_bao_hiem,

    phan_tram_nld: Number(body.phan_tram_nld),

    phan_tram_cong_ty: Number(body.phan_tram_cong_ty),

    ngay_ap_dung: new Date(body.ngay_ap_dung),

    ngay_ket_thuc: body.ngay_ket_thuc ? new Date(body.ngay_ket_thuc) : null,

    id_loai_khau_tru: body.id_loai_khau_tru,

    trang_thai: body.trang_thai,
  };
};

export const baohiemMapper = {
  toResponse,

  toDetailResponse,

  toCreate,

  toUpdate,
};

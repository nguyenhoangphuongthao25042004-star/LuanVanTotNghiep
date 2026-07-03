const toResponse = (
  item: any,
) => {
  return {
    id_khau_tru:
      item.id_khau_tru,

    ten_khau_tru:
      item.ten_khau_tru,

    kieu_tinh:
      item.kieu_tinh,

    gia_tri: Number(
      item.gia_tri,
    ),

    bat_buoc:
      item.bat_buoc,

    mo_ta: item.mo_ta,

    trang_thai:
      item.trang_thai,

    loai_khau_tru: {
      id_loai_khau_tru:
        item.loai_khau_tru
          ?.id_loai_khau_tru,

      ten_loai:
        item.loai_khau_tru
          ?.ten_loai,

      ma_loai:
        item.loai_khau_tru
          ?.ma_loai,
    },

    so_luong_ap_dung:
      item._count
        ?.lich_su_khau_tru_khac_nv ||
      0,
  };
};

const toDetailResponse = (
  item: any,
) => {
  return {
    id_khau_tru:
      item.id_khau_tru,

    ten_khau_tru:
      item.ten_khau_tru,

    kieu_tinh:
      item.kieu_tinh,

    gia_tri: Number(
      item.gia_tri,
    ),

    bat_buoc:
      item.bat_buoc,

    mo_ta: item.mo_ta,

    trang_thai:
      item.trang_thai,

    created_at:
      item.created_at,

    updated_at:
      item.updated_at,

    loai_khau_tru: {
      id_loai_khau_tru:
        item.loai_khau_tru
          ?.id_loai_khau_tru,

      ten_loai:
        item.loai_khau_tru
          ?.ten_loai,

      ma_loai:
        item.loai_khau_tru
          ?.ma_loai,
    },

    so_luong_ap_dung:
      item._count
        ?.lich_su_khau_tru_khac_nv ||
      0,
  };
};

const toCreate = (
  body: any,
) => {
  return {
    id_khau_tru:
      body.id_khau_tru,

    ten_khau_tru:
      body.ten_khau_tru,

    id_loai_khau_tru:
      body.id_loai_khau_tru,

    kieu_tinh:
      body.kieu_tinh,

    gia_tri: Number(
      body.gia_tri,
    ),

    bat_buoc:
      body.bat_buoc ||
      false,

    mo_ta:
      body.mo_ta || null,

    trang_thai:
      "AP_DUNG",
  };
};

const toUpdate = (
  body: any,
) => {
  return {
    ten_khau_tru:
      body.ten_khau_tru,

    id_loai_khau_tru:
      body.id_loai_khau_tru,

    kieu_tinh:
      body.kieu_tinh,

    gia_tri: Number(
      body.gia_tri,
    ),

    bat_buoc:
      body.bat_buoc,

    mo_ta:
      body.mo_ta || null,

    trang_thai:
      body.trang_thai,
  };
};

export const khautrukhacMapper =
  {
    toResponse,

    toDetailResponse,

    toCreate,

    toUpdate,
  };


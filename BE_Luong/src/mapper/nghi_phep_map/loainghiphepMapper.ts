const toResponse = (item: any) => {
  return {
    id_loai_nghi: item.id_loai_nghi,
    ten_loai: item.ten_loai,
    ma_loai: item.ma_loai,
    huong_luong: item.huong_luong,
    mo_ta: item.mo_ta,
    trang_thai: item.trang_thai,
    so_luong_chinh_sach: item._count?.chinh_sach_nghi_phep || 0,
    so_luong_han_muc_nv: item._count?.han_muc_nghi_phep_nv || 0,
  };
};

const toDetailResponse = (item: any) => {
  return {
    ...toResponse(item),
    created_at: item.created_at,
    updated_at: item.updated_at,
  };
};

const toCreate = (body: any) => {
  return {
    id_loai_nghi: body.id_loai_nghi,
    ten_loai: body.ten_loai,
    ma_loai: body.ma_loai,
    huong_luong: body.huong_luong ?? true,
    mo_ta: body.mo_ta || null,
    trang_thai: "HOAT_DONG",
  };
};

const toUpdate = (body: any) => {
  return {
    ten_loai: body.ten_loai,
    ma_loai: body.ma_loai,
    huong_luong: body.huong_luong,
    mo_ta: body.mo_ta || null,
    trang_thai: body.trang_thai,
  };
};

export const loainghiphepMapper = {
  toResponse,
  toDetailResponse,
  toCreate,
  toUpdate,
};

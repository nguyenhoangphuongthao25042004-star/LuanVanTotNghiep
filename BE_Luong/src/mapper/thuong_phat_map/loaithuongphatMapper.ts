const toResponse = (item: any) => {
  return {
    id_loai_tp: item.id_loai_tp,
    ten_loai: item.ten_loai,
    loai: item.loai,
    mo_ta: item.mo_ta,
    trang_thai: item.trang_thai,
    so_luong_muc: item._count?.muc_thuong_phat || 0,
  };
};

const toDetailResponse = (item: any) => {
  return {
    ...toResponse(item),
    created_at: item.created_at,
    updated_at: item.updated_at,
    danh_sach_muc:
      item.muc_thuong_phat?.map((mtp: any) => ({
        id_muc_tp: mtp.id_muc_tp,
        ten_muc: mtp.ten_muc,
        gia_tri: Number(mtp.gia_tri),
        hinh_thuc: mtp.hinh_thuc,
        co_tinh_thue: mtp.co_tinh_thue,
        trang_thai: mtp.trang_thai,
      })) || [],
  };
};

const toCreate = (body: any) => {
  return {
    id_loai_tp: body.id_loai_tp,
    ten_loai: body.ten_loai,
    loai: body.loai,
    mo_ta: body.mo_ta || null,
    trang_thai: "HOAT_DONG",
  };
};

const toUpdate = (body: any) => {
  return {
    ten_loai: body.ten_loai,
    loai: body.loai,
    mo_ta: body.mo_ta || null,
    trang_thai: body.trang_thai,
  };
};

export const loaithuongphatMapper = {
  toResponse,
  toDetailResponse,
  toCreate,
  toUpdate,
};

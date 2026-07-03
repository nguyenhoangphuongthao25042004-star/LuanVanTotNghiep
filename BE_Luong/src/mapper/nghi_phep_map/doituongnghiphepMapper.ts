const toResponse = (item: any) => ({
  id_doi_tuong_nghi: item.id_doi_tuong_nghi,
  id_loai_nghi: item.id_loai_nghi,
  ma_doi_tuong: item.ma_doi_tuong,
  ten_doi_tuong: item.ten_doi_tuong,
  mo_ta: item.mo_ta,
  trang_thai: item.trang_thai,
  loai_nghi_phep: item.loai_nghi_phep
    ? {
        id_loai_nghi: item.loai_nghi_phep.id_loai_nghi,
        ten_loai: item.loai_nghi_phep.ten_loai,
        ma_loai: item.loai_nghi_phep.ma_loai,
      }
    : null,
});

const toDetailResponse = (item: any) => ({
  ...toResponse(item),
  created_at: item.created_at,
  updated_at: item.updated_at,
});

const toCreate = (body: any) => ({
  id_doi_tuong_nghi: body.id_doi_tuong_nghi,
  id_loai_nghi: body.id_loai_nghi,
  ma_doi_tuong: body.ma_doi_tuong,
  ten_doi_tuong: body.ten_doi_tuong,
  mo_ta: body.mo_ta || null,
  trang_thai: "HOAT_DONG",
});

const toUpdate = (body: any) => ({
  id_loai_nghi: body.id_loai_nghi,
  ma_doi_tuong: body.ma_doi_tuong,
  ten_doi_tuong: body.ten_doi_tuong,
  mo_ta: body.mo_ta || null,
  trang_thai: body.trang_thai,
});

export const doituongnghiphepMapper = {
  toResponse,
  toDetailResponse,
  toCreate,
  toUpdate,
};

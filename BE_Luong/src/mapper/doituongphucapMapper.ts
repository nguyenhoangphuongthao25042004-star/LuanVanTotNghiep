const toResponse = (item: any) => {
  return {
    id_doi_tuong: item.id_doi_tuong,

    ten_doi_tuong: item.ten_doi_tuong,

    mo_ta: item.mo_ta,

    trang_thai: item.trang_thai,

    id_doi_tuong_nghi: item.id_doi_tuong_nghi,

    doi_tuong_nghi_phep: item.doi_tuong_nghi_phep || null,

    so_luong_phu_cap: item._count?.phu_cap || 0,
  };
};

const toDetailResponse = (item: any) => {
  return {
    id_doi_tuong: item.id_doi_tuong,
    ten_doi_tuong: item.ten_doi_tuong,
    mo_ta: item.mo_ta,
    trang_thai: item.trang_thai,
    id_doi_tuong_nghi: item.id_doi_tuong_nghi,
    doi_tuong_nghi_phep: item.doi_tuong_nghi_phep || null,
    so_luong_phu_cap: item._count?.phu_cap || 0,
  };
};

export const doituongpcMapper = {
  toResponse,
  toDetailResponse,
};

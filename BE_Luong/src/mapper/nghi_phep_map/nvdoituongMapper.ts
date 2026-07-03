import { formatDateOutput, parseDateInput } from "../../utils/ngaythang";

const toResponse = (item: any) => ({
  id_nv_doi_tuong: item.id_nv_doi_tuong,
  nhan_vien: {
    cccd: item.nhan_vien?.cccd || item.cccd_nv,
    ho_ten: item.nhan_vien?.ho_ten,
  },
  doi_tuong_nghi_phep: item.doi_tuong_nghi_phep
    ? {
        id_doi_tuong_nghi: item.doi_tuong_nghi_phep.id_doi_tuong_nghi,
        ma_doi_tuong: item.doi_tuong_nghi_phep.ma_doi_tuong,
        ten_doi_tuong: item.doi_tuong_nghi_phep.ten_doi_tuong,
      }
    : null,
  chinh_sach_nghi_phep: item.chinh_sach_nghi_phep
    ? {
        id_chinh_sach: item.chinh_sach_nghi_phep.id_chinh_sach,
        so_ngay: Number(item.chinh_sach_nghi_phep.so_ngay),
      }
    : null,
  id_don_nghi: item.id_don_nghi,
  ngay_bat_dau: formatDateOutput(item.ngay_bat_dau),
  ngay_ket_thuc: formatDateOutput(item.ngay_ket_thuc),
  ghi_chu: item.ghi_chu,
  trang_thai: item.trang_thai,
});

const toDetailResponse = (item: any) => ({
  ...toResponse(item),
  created_at: item.created_at,
  updated_at: item.updated_at,
});

const toCreate = (body: any) => ({
  id_nv_doi_tuong: body.id_nv_doi_tuong,
  cccd_nv: body.cccd_nv,
  id_doi_tuong_nghi: body.id_doi_tuong_nghi,
  id_chinh_sach: body.id_chinh_sach || null,
  id_don_nghi: body.id_don_nghi || null,
  ngay_bat_dau: parseDateInput(body.ngay_bat_dau),
  ngay_ket_thuc: body.ngay_ket_thuc ? parseDateInput(body.ngay_ket_thuc) : null,
  ghi_chu: body.ghi_chu || null,
  trang_thai: body.trang_thai || "HIEU_LUC",
});

const toUpdate = (body: any) => ({
  id_doi_tuong_nghi: body.id_doi_tuong_nghi,
  id_chinh_sach: body.id_chinh_sach || null,
  ngay_bat_dau: parseDateInput(body.ngay_bat_dau),
  ngay_ket_thuc: body.ngay_ket_thuc ? parseDateInput(body.ngay_ket_thuc) : null,
  ghi_chu: body.ghi_chu || null,
  trang_thai: body.trang_thai,
});

export const nvdoituongMapper = {
  toResponse,
  toDetailResponse,
  toCreate,
  toUpdate,
};

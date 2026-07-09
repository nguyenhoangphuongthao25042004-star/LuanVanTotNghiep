import { donnghiphepRepository } from "../../repositories/nghi_phep_repo/donnghiphepRepository";
import { donnghiphepValidation } from "../../validations/nghi_phep_valida/donnghiphepValidation";

const toHanMucResponse = (item: any) => ({
  id_han_muc: item.id_han_muc,
  cccd_nv: item.cccd_nv,
  ten_nhan_vien: item.nhan_vien?.ho_ten,
  id_loai_nghi: item.id_loai_nghi,
  ten_loai: item.loai_nghi_phep?.ten_loai,
  ma_loai: item.loai_nghi_phep?.ma_loai,
  nam: item.nam,
  so_ngay_duoc_nghi: Number(item.so_ngay_duoc_nghi),
  so_ngay_da_nghi: Number(item.so_ngay_da_nghi),
  so_ngay_con_lai: Number(item.so_ngay_con_lai),
  ghi_chu: item.ghi_chu,
  created_at: item.created_at,
  updated_at: item.updated_at,
});

const toLichSuResponse = (item: any) => ({
  id_lich_su: item.id_lich_su,
  id_han_muc: item.id_han_muc,
  cccd_nv: item.cccd_nv,
  id_loai_nghi: item.id_loai_nghi,
  nam: item.nam,
  loai_dieu_chinh: item.loai_dieu_chinh,
  so_ngay_dieu_chinh: Number(item.so_ngay_dieu_chinh),
  so_ngay_con_lai_truoc: Number(item.so_ngay_con_lai_truoc),
  so_ngay_con_lai_sau: Number(item.so_ngay_con_lai_sau),
  ly_do: item.ly_do,
  cccd_nguoi_dieu_chinh: item.cccd_nguoi_dieu_chinh,
  created_at: item.created_at,
});

/** HR xem han muc nghi phep cua nhan vien (theo cccd_nv/id_loai_nghi/nam). */
export const getHanMucForHr = async (filters: any = {}) => {
  const data = await donnghiphepRepository.getHanMuc(filters);
  return data.map(toHanMucResponse);
};

/**
 * HR dieu chinh han muc: grant (them ngay), deduct (tru ngay) hoac correction (sua truc tiep).
 * Neu chua co han muc cho (cccd_nv, id_loai_nghi, nam) thi tu tao voi so_ngay_duoc_nghi = 0 truoc khi ap dung delta.
 * Moi thay doi deu duoc ghi vao lich_su_dieu_chinh_han_muc — khong bao gio sua truc tiep ma khong co lich su.
 */
export const adjustHanMuc = async (body: any, user: any = {}) => {
  donnghiphepValidation.validateAdjustHanMuc(body);
  const cccdNv = String(body.cccd_nv);
  const idLoaiNghi = String(body.id_loai_nghi);
  const nam = Number(body.nam);
  const loaiDieuChinh = String(body.loai_dieu_chinh).toUpperCase();
  const soNgay = Number(body.so_ngay);

  const hanMuc = await donnghiphepRepository.getOrCreateHanMuc(
    cccdNv,
    idLoaiNghi,
    nam,
    0,
    "Auto-create boi HR dieu chinh han muc",
  );

  const soNgayConLaiTruoc = Number(hanMuc.so_ngay_con_lai);
  const soNgayConLaiSau = soNgayConLaiTruoc + soNgay;
  if (soNgayConLaiSau < 0) throw new Error("DIEU_CHINH_VUOT_QUA_SO_NGAY_CON_LAI");

  const delta = soNgay >= 0 ? { increment: soNgay } : { decrement: Math.abs(soNgay) };
  const idLichSu = await donnghiphepRepository.getNextLichSuHanMucId();

  const updated = await donnghiphepRepository.adjustHanMuc(
    hanMuc.id_han_muc,
    { so_ngay_duoc_nghi: delta, so_ngay_con_lai: delta },
    {
      id_lich_su: idLichSu,
      cccd_nv: cccdNv,
      id_loai_nghi: idLoaiNghi,
      nam,
      loai_dieu_chinh: loaiDieuChinh,
      so_ngay_dieu_chinh: soNgay,
      so_ngay_con_lai_truoc: soNgayConLaiTruoc,
      so_ngay_con_lai_sau: soNgayConLaiSau,
      ly_do: String(body.ly_do).trim(),
      cccd_nguoi_dieu_chinh: user.cccd || null,
    },
  );
  return toHanMucResponse(updated);
};

export const getLichSuDieuChinhHanMuc = async (filters: any = {}) => {
  const data = await donnghiphepRepository.getLichSuDieuChinhHanMuc(filters);
  return data.map(toLichSuResponse);
};

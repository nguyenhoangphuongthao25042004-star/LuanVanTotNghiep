// Logic snapshot luong P1 dung chung cho cac module doc luong bac hien tai cua nhan vien
// (danh gia nang luc, bang luong). Tranh copy-paste rai rac qua nhieu service.

const isQuyetDinhLuongDangHieuLuc = (qdLuong: any, atDate: Date) => {
  if (!qdLuong || qdLuong.trang_thai !== "HIEU_LUC") return false;
  const ngayApDung = qdLuong.ngay_ap_dung ? new Date(qdLuong.ngay_ap_dung) : null;
  const ngayKetThuc = qdLuong.ngay_ket_thuc ? new Date(qdLuong.ngay_ket_thuc) : null;
  return (
    (!ngayApDung || ngayApDung <= atDate) && (!ngayKetThuc || ngayKetThuc >= atDate)
  );
};

const getLuongP1Snapshot = (employee: any, atDate: Date, idChucVu?: string, fallback = 0) => {
  const quyetDinhLuong = employee?.quyet_dinh_luong || [];
  const qdLuong =
    quyetDinhLuong.find(
      (item: any) => item.id_chuc_vu === idChucVu && isQuyetDinhLuongDangHieuLuc(item, atDate),
    ) ||
    quyetDinhLuong.find((item: any) => isQuyetDinhLuongDangHieuLuc(item, atDate)) ||
    quyetDinhLuong.find((item: any) => item.id_chuc_vu === idChucVu) ||
    quyetDinhLuong[0];
  return Number(qdLuong?.bang_luong_chuc_vu?.luong ?? fallback);
};

export { isQuyetDinhLuongDangHieuLuc, getLuongP1Snapshot };

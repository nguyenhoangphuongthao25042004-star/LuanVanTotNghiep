const mapLoaiPhuCap = (pos: any) => {
  return {
    id_loai_pc: pos.id_loai_pc,
    ten_loai: pos.ten_loai,
    mo_ta: pos.mo_ta,
    trang_thai: pos.trang_thai,
    so_luong_ap_dung: pos._count.phu_cap,
  };
};

export const loaiPhuCapMapper = { mapLoaiPhuCap };

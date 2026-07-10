
const mapPosList = (pos: any) => {
  return {
    id_chuc_vu: pos.id_chuc_vu,
    ten_chuc_vu: pos.ten_chuc_vu,
    trang_thai: pos.trang_thai,
    luong_p2_toi_da: pos.luong_p2_toi_da,
    id_nhom_chuc_danh: pos.id_nhom_chuc_danh ?? null,
    mo_ta: pos.mo_ta ?? null,
    so_luong_nhan_vien: pos._count?.quyet_dinh_nhan_su || 0,
  };
};

const mapEmployeeListByPos = (emp: any) => {
  const activeQD = emp.quyet_dinh_nhan_su?.[0];
  return {
    cccd: emp.cccd,
    ho_ten: emp.ho_ten,
    gioi_tinh: emp.gioi_tinh,
    sdt: emp.sdt,
    email: emp.email,
    phong_ban: activeQD?.phong_ban?.ten_pb || null,
  };
};

export const chucVuMapper = { mapPosList, mapEmployeeListByPos };

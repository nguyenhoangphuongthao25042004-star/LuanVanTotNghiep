import dayjs from "dayjs";
const mapDeptList = (dept: any) => {
  return {
    id_pb: dept.id_pb,
    ten_pb: dept.ten_pb,
    ngay_thanh_lap: dept.ngay_thanh_lap? dayjs(dept.ngay_thanh_lap).format("DD/MM/YYYY"): null,
    trang_thai: dept.trang_thai,
    so_luong_nhan_vien: dept._count.quyet_dinh_nhan_su,
    truong_phong: dept.quyet_dinh_nhan_su?.[0]?.nhan_vien?.ho_ten || "Chưa bổ nhiệm",
  };
}

const mapDeptDetail = (dept: any) => {
  return {
    id_pb: dept.id_pb,
    ten_pb: dept.ten_pb,
    ngay_thanh_lap: dept.ngay_thanh_lap? dayjs(dept.ngay_thanh_lap).format("DD/MM/YYYY"): null,
    trang_thai: dept.trang_thai,
    mo_ta: dept.mo_ta,
  }
}

const mapEmployeeListByDept = (emp: any) => {
  const activeQD = emp.quyet_dinh_nhan_su?.[0];
  return {
    cccd: emp.cccd,
    ho_ten: emp.ho_ten,
    gioi_tinh: emp.gioi_tinh,
    sdt: emp.sdt,
    email: emp.email,
    chuc_vu: activeQD?.chuc_vu?.ten_chuc_vu || null,
  };
};

export const phongBanMapper = {mapDeptList, mapDeptDetail, mapEmployeeListByDept};

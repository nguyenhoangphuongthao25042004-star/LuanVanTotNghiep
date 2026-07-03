import { nhanVienRepository } from "../repositories/nhanvienRepository";
import { nhanVienMapper } from "../mapper/nhanvienMapper";

const getAllEmployees = async () => {
  const employees = await nhanVienRepository.findAll();
  return employees.map((nhanVienMapper.mapEmployeeList));
}

const getEmployeeDetail = async (cccd: string) => {
    const emp = await nhanVienRepository.findProfile(cccd);
    if (!emp) throw new Error("NOT_FOUND");
    return nhanVienMapper.mapEmployeeDetail(emp);
};

const timkiemEmployees = async (keyword: string) => {
  if (!keyword || keyword.trim() === "") {
    return []; 
  }

  const employees = await nhanVienRepository.timkiemEmployees(keyword.trim());
  
  return employees.map(nhanVienMapper.mapEmployeeList);
}

const normalizeRole = (value: any) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .trim()
    .toLowerCase();

const getHomeProfile = async (user: any = {}) => {
  if (!user.cccd) throw new Error("UNAUTHENTICATED");

  const employee = await nhanVienRepository.findProfile(user.cccd);
  if (!employee) throw new Error("NOT_FOUND");

  const qdNhanSu =
    employee.quyet_dinh_nhan_su?.find((qd: any) => qd.trang_thai === "HIEU_LUC") ||
    employee.quyet_dinh_nhan_su?.[0];
  const idPhongBan = qdNhanSu?.id_pban_moi;
  const idChucVu = qdNhanSu?.id_chuc_vu_moi;
  const role = user.role || employee.tai_khoan?.vai_tro?.ten_vai_tro;
  const normalizedRole = normalizeRole(role);
  const rawRole = String(role || "").toLowerCase();
  const isManager =
    ["truong phong", "manager"].some((item) => normalizedRole.includes(item)) ||
    rawRole.includes("trÆ°á»Ÿng phĂ²ng");

  const [phuCap, nhanVienCungPhong, truongPhong] = await Promise.all([
    nhanVienRepository.findAllowancesForCurrentAssignment(idPhongBan, idChucVu, employee.cccd),
    isManager && idPhongBan
      ? nhanVienRepository.findEmployeesByDepartment(idPhongBan, employee.cccd)
      : Promise.resolve([]),
    !isManager && idPhongBan
      ? nhanVienRepository.findManagersByDepartment(idPhongBan, employee.cccd)
      : Promise.resolve([]),
  ]);

  const profile = nhanVienMapper.mapEmployeeDetail({
    ...employee,
    phu_cap_duoc_huong: phuCap,
  });
  const home = nhanVienMapper.mapHomeProfile(
    {
      ...employee,
      quyet_dinh_nhan_su: qdNhanSu ? [qdNhanSu] : employee.quyet_dinh_nhan_su,
      quyet_dinh_luong: employee.quyet_dinh_luong?.length ? [employee.quyet_dinh_luong[0]] : [],
    },
    phuCap,
    nhanVienCungPhong,
    truongPhong,
  );

  return {
    ...profile,
    ...home,
    thong_tin_chung: {
      ...profile.thong_tin_chung,
      phong_ban: home.ca_nhan?.phong_ban?.ten_pb || profile.thong_tin_chung.phong_ban,
      chuc_vu: home.ca_nhan?.chuc_vu?.ten_chuc_vu || profile.thong_tin_chung.chuc_vu,
      role,
      luong_p1: home.ca_nhan?.luong_p1 || 0,
    },
    ca_nhan: {
      ...profile.thong_tin_chung,
      ...home.ca_nhan,
      role,
    },
  };
};

export const nhanVienService = {
  getAllEmployees,
  getEmployeeDetail,
  timkiemEmployees,
  getHomeProfile,
};

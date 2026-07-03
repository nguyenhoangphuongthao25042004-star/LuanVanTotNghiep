import { phongBanRepository } from "../repositories/phongbanRepository";
import { phongBanMapper } from "../mapper/phongbanMapper";

const findAll = async () => {
  const phongbans = await phongBanRepository.findAll();
  return phongbans.map(phongBanMapper.mapDeptList);
};

const findByID = async (id: string) => {
  const phongban = await phongBanRepository.findByID(id);

  if (!phongban) throw new Error("NOT_FOUND");

  return phongBanMapper.mapDeptDetail(phongban);
};

const createDept = async (data: any) => {
  const pb = await phongBanRepository.findByID(data.id_pb);
  if (pb) throw new Error("DUPLICATE");

  return await phongBanRepository.createPhongBan(data);
};

const updateDept = async (id: string, data: any) => {
  const pb = await phongBanRepository.findByID(id);
  if (!pb) throw new Error("NOT_FOUND");

  return await phongBanRepository.updatePhongBan(id, data);
};

const toggleStatus = async (id: string) => {
  const pb = await phongBanRepository.findByID(id);
  if (!pb) throw new Error("NOT_FOUND");

  const isHoatDong = pb.trang_thai === "hoat_dong";

  if (isHoatDong) {
    const soLuongNhanVien = pb._count?.quyet_dinh_nhan_su || 0;
    const soLuongPhuCap = pb._count?.phu_cap || 0;
    if (soLuongNhanVien > 0 || soLuongPhuCap > 0) throw new Error("NOT_DELETE");
  }

  const newStatus = isHoatDong ? "ngung_hoat_dong" : "hoat_dong";
  return await phongBanRepository.updatePhongBan(id, { trang_thai: newStatus });
};

const getEmployeesByDeptId = async (id: string) => {
  // Kiểm tra phòng ban có tồn tại không
  const pb = await phongBanRepository.findByID(id);
  if (!pb) throw new Error("NOT_FOUND");

  const employees = await phongBanRepository.getEmployeesByDeptId(id);

  return employees.map(phongBanMapper.mapEmployeeListByDept);
};

const deleteDept = async (id: string) => {
  const pb = await phongBanRepository.findByID(id);
  if (!pb) throw new Error("NOT_FOUND");

  const soLuongNhanVien = pb._count?.quyet_dinh_nhan_su || 0;
  const soLuongPhuCap = pb._count?.phu_cap || 0;
  if (soLuongNhanVien > 0 || soLuongPhuCap > 0) throw new Error("NOT_DELETE");
  return await phongBanRepository.softdelete(id);
};

export const phongBanService = {
  findAll,
  findByID,
  createDept,
  updateDept,
  toggleStatus,
  getEmployeesByDeptId,
  deleteDept,
};

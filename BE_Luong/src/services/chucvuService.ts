import { chucVuRepository } from "../repositories/chucvuRepository";
import { chucVuMapper } from "../mapper/chucvuMapper";

const getAllPos = async () => {
  const chucvus = await chucVuRepository.findAll();
  return chucvus.map(chucVuMapper.mapPosList);
};

const getPosDetail = async (id: string) => {
  const chucvu = await chucVuRepository.findByID(id);
  if (!chucvu) throw new Error("NOT_FOUND");
  return chucVuMapper.mapPosList(chucvu);
};

const createPos = async (data: any)=> {
  const cv = await chucVuRepository.findByID(data.id_chuc_vu);
  if(cv) throw new Error("DUPLICATE");

  return await chucVuRepository.create(data);
}

const updatePos = async (id: string, data: any) => {
  const cv = await chucVuRepository.findByID(id);
  if (!cv) throw new Error("NOT_FOUND");

  return await chucVuRepository.update(id, data);
};

const deletePos = async (id: string) => {
  const cv = await chucVuRepository.findByID(id);
  if (!cv) throw new Error("NOT_FOUND");
  
  const soLuongNhanVien = cv._count?.quyet_dinh_nhan_su || 0;
  const soLuongPhuCap = cv._count?.phu_cap || 0;
  if (soLuongNhanVien > 0 || soLuongPhuCap > 0) throw new Error("NOT_DELETE");
  return await chucVuRepository.softdelete(id);
};

const getEmployeesByPosId = async (id: string) => {
  const cv = await chucVuRepository.findByID(id);
  if (!cv) throw new Error("NOT_FOUND");

  const employees = await chucVuRepository.getEmployeesByPosId(id);
  return employees.map(chucVuMapper.mapEmployeeListByPos);
};

export const chucVuService = { getAllPos, getPosDetail, createPos, updatePos, deletePos, getEmployeesByPosId };

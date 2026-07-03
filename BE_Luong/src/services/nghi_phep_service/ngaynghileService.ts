import { ngaynghileMapper } from "../../mapper/nghi_phep_map/ngaynghileMapper";
import { ngaynghileRepository } from "../../repositories/nghi_phep_repo/ngaynghileRepository";
import { parseDateInput } from "../../utils/ngaythang";
import { ngaynghileValidation } from "../../validations/nghi_phep_valida/ngaynghileValidation";

const getAllNgayNghiLe = async () => {
  const data = await ngaynghileRepository.getDataNgayNghiLe();
  return data.map(ngaynghileMapper.toResponse);
};

const getNgayNghiLeDetail = async (id: string) => {
  const data = await ngaynghileRepository.getDetailNgayNghiLe(id);
  if (!data) throw new Error("NOT_FOUND");
  return ngaynghileMapper.toDetailResponse(data);
};

const assertNoOverlap = async (ngayBatDau: string, ngayKetThuc: string, excludeId?: string) => {
  const exists = await ngaynghileRepository.findOverlap(
    parseDateInput(ngayBatDau),
    parseDateInput(ngayKetThuc),
    excludeId,
  );
  if (exists) throw new Error("DUPLICATE_DATE");
};

const createNgayNghiLe = async (data: any) => {
  ngaynghileValidation.validateCreateNgayNghiLe(data);

  const exists = await ngaynghileRepository.getDetailNgayNghiLe(
    data.id_ngay_nghi,
  );
  if (exists) throw new Error("DUPLICATE_ID");

  await assertNoOverlap(data.ngay_bat_dau, data.ngay_ket_thuc);

  const mappedData = ngaynghileMapper.toCreate(data);
  const result = await ngaynghileRepository.createNgayNghiLe(mappedData);
  return ngaynghileMapper.toResponse(result);
};

const updateNgayNghiLe = async (id: string, data: any) => {
  ngaynghileValidation.validateUpdateNgayNghiLe(data);

  const exists = await ngaynghileRepository.getDetailNgayNghiLe(id);
  if (!exists) throw new Error("NOT_FOUND");

  await assertNoOverlap(data.ngay_bat_dau, data.ngay_ket_thuc, id);

  const mappedData = ngaynghileMapper.toUpdate(data);
  const result = await ngaynghileRepository.updateNgayNghiLe(id, mappedData);
  return ngaynghileMapper.toResponse(result);
};

const deleteNgayNghiLe = async (id: string) => {
  const exists = await ngaynghileRepository.getDetailNgayNghiLe(id);
  if (!exists) throw new Error("NOT_FOUND");

  const result = await ngaynghileRepository.deleteNgayNghiLe(id);
  return ngaynghileMapper.toResponse(result);
};

export const ngaynghileService = {
  getAllNgayNghiLe,
  getNgayNghiLeDetail,
  createNgayNghiLe,
  updateNgayNghiLe,
  deleteNgayNghiLe,
};

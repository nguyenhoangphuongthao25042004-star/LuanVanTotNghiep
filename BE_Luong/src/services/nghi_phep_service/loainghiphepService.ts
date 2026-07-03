import { loainghiphepMapper } from "../../mapper/nghi_phep_map/loainghiphepMapper";
import { loainghiphepRepository } from "../../repositories/nghi_phep_repo/loainghiphepRepository";
import { loainghiphepValidation } from "../../validations/nghi_phep_valida/loainghiphepValidation";

const getAllLoaiNghiPhep = async () => {
  const data = await loainghiphepRepository.getDataLoaiNghiPhep();
  return data.map(loainghiphepMapper.toResponse);
};

const getLoaiNghiPhepDetail = async (id: string) => {
  const data = await loainghiphepRepository.getDetailLoaiNghiPhep(id);
  if (!data) throw new Error("NOT_FOUND");
  return loainghiphepMapper.toDetailResponse(data);
};

const assertMaLoaiUnique = async (maLoai: string, excludeId?: string) => {
  const exists = await loainghiphepRepository.getByMaLoai(maLoai);
  if (exists && exists.id_loai_nghi !== excludeId) {
    throw new Error("DUPLICATE_MA_LOAI");
  }
};

const createLoaiNghiPhep = async (data: any) => {
  loainghiphepValidation.validateCreateLoaiNghiPhep(data);

  const exists = await loainghiphepRepository.getDetailLoaiNghiPhep(
    data.id_loai_nghi,
  );
  if (exists) throw new Error("DUPLICATE_ID");

  await assertMaLoaiUnique(data.ma_loai);

  const mappedData = loainghiphepMapper.toCreate(data);
  const result = await loainghiphepRepository.createLoaiNghiPhep(mappedData);
  return loainghiphepMapper.toResponse(result);
};

const updateLoaiNghiPhep = async (id: string, data: any) => {
  loainghiphepValidation.validateUpdateLoaiNghiPhep(data);

  const exists = await loainghiphepRepository.getDetailLoaiNghiPhep(id);
  if (!exists) throw new Error("NOT_FOUND");

  await assertMaLoaiUnique(data.ma_loai, id);

  const mappedData = loainghiphepMapper.toUpdate(data);
  const result = await loainghiphepRepository.updateLoaiNghiPhep(
    id,
    mappedData,
  );
  return loainghiphepMapper.toResponse(result);
};

const deleteLoaiNghiPhep = async (id: string) => {
  const exists = await loainghiphepRepository.getDetailLoaiNghiPhep(id);
  if (!exists) throw new Error("NOT_FOUND");
  if (
    (exists._count?.chinh_sach_nghi_phep || 0) > 0 ||
    (exists._count?.han_muc_nghi_phep_nv || 0) > 0 ||
    (exists._count?.don_nghi_phep || 0) > 0 ||
    (exists._count?.doi_tuong_nghi_phep || 0) > 0
  ) {
    throw new Error("NOT_DELETE");
  }

  const result = await loainghiphepRepository.deleteLoaiNghiPhep(id);
  return loainghiphepMapper.toResponse(result);
};

export const loainghiphepService = {
  getAllLoaiNghiPhep,
  getLoaiNghiPhepDetail,
  createLoaiNghiPhep,
  updateLoaiNghiPhep,
  deleteLoaiNghiPhep,
};

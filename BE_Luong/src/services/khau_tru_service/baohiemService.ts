import { baohiemMapper } from "../../mapper/khau_tru_map/baohiemMapper";
import { baohiemRepository } from "../../repositories/khau_tru_repo/baohiemRepository";
import { loaikhautruRepository } from "../../repositories/khau_tru_repo/loaikhautruRepository";
import { baohiemValidation } from "../../validations/khau_tru_valida/baohiemValidation";

const isForeignKeyError = (error: any) => error?.code === "P2003";

const getAllBaoHiem = async () => {
  const data = await baohiemRepository.GetDataBaoHiem();
  return data.map(baohiemMapper.toResponse);
};

const getBaoHiemDetail = async (id: string) => {
  const data = await baohiemRepository.GetDetailBaoHiem(id);
  if (!data) throw new Error("NOT_FOUND");
  return baohiemMapper.toDetailResponse(data);
};

const assertLoaiKhauTruExists = async (idLoaiKhauTru: string) => {
  const loaiKhauTru = await loaikhautruRepository.GetDetaillLoaiKT(
    idLoaiKhauTru,
  );
  if (!loaiKhauTru) throw new Error("LOAI_KHAU_TRU_NOT_FOUND");
};

const createBaoHiem = async (data: any) => {
  baohiemValidation.validateCreateBaoHiem(data);

  const exists = await baohiemRepository.GetDetailBaoHiem(data.id_bao_hiem);
  if (exists) throw new Error("DUPLICATE_ID");

  await assertLoaiKhauTruExists(data.id_loai_khau_tru);

  const mappedData = baohiemMapper.toCreate(data);

  try {
    const result = await baohiemRepository.CreateBaoHiem(mappedData);
    return baohiemMapper.toResponse(result);
  } catch (error: any) {
    if (isForeignKeyError(error)) throw new Error("LOAI_KHAU_TRU_NOT_FOUND");
    throw error;
  }
};

const updateBaoHiem = async (id: string, data: any) => {
  baohiemValidation.validateUpdateBaoHiem(data);

  const exists = await baohiemRepository.GetDetailBaoHiem(id);
  if (!exists) throw new Error("NOT_FOUND");

  await assertLoaiKhauTruExists(data.id_loai_khau_tru);

  const mappedData = baohiemMapper.toUpdate(data);

  try {
    const result = await baohiemRepository.UpdateBaoHiem(id, mappedData);
    return baohiemMapper.toResponse(result);
  } catch (error: any) {
    if (isForeignKeyError(error)) throw new Error("LOAI_KHAU_TRU_NOT_FOUND");
    throw error;
  }
};

const deleteBaoHiem = async (id: string) => {
  const exists = await baohiemRepository.GetDetailBaoHiem(id);
  if (!exists) throw new Error("NOT_FOUND");
  if ((exists._count?.lich_su_bao_hiem_nv || 0) > 0) {
    throw new Error("NOT_DELETE");
  }

  const result = await baohiemRepository.DeleteBaoHiem(id);
  return baohiemMapper.toResponse(result);
};

export const baohiemService = {
  getAllBaoHiem,
  getBaoHiemDetail,
  createBaoHiem,
  updateBaoHiem,
  deleteBaoHiem,
};

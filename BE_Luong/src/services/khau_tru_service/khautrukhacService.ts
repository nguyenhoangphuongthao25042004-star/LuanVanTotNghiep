import { khautrukhacMapper } from "../../mapper/khau_tru_map/khautrukhacMapper";
import { khautrukhacRepository } from "../../repositories/khau_tru_repo/khautrukhacRepository";
import { loaikhautruRepository } from "../../repositories/khau_tru_repo/loaikhautruRepository";
import { khautrukhacValidation } from "../../validations/khau_tru_valida/khautrukhacValidation";

const isForeignKeyError = (error: any) => error?.code === "P2003";

const getAllKhauTruKhac = async () => {
  const data = await khautrukhacRepository.getDataKhauTruKhac();
  return data.map(khautrukhacMapper.toResponse);
};

const getKhauTruKhacDetail = async (id: string) => {
  const data = await khautrukhacRepository.getDetailKhauTruKhac(id);
  if (!data) throw new Error("NOT_FOUND");
  return khautrukhacMapper.toDetailResponse(data);
};

const assertLoaiKhauTruExists = async (idLoaiKhauTru: string) => {
  const loaiKhauTru = await loaikhautruRepository.GetDetaillLoaiKT(
    idLoaiKhauTru,
  );
  if (!loaiKhauTru) throw new Error("LOAI_KHAU_TRU_NOT_FOUND");
};

const createKhauTruKhac = async (data: any) => {
  khautrukhacValidation.validateCreateKhauTruKhac(data);

  const exists = await khautrukhacRepository.getDetailKhauTruKhac(
    data.id_khau_tru,
  );
  if (exists) throw new Error("DUPLICATE_ID");

  await assertLoaiKhauTruExists(data.id_loai_khau_tru);

  const mappedData = khautrukhacMapper.toCreate(data);

  try {
    const result = await khautrukhacRepository.createKhauTruKhac(mappedData);
    return khautrukhacMapper.toResponse(result);
  } catch (error: any) {
    if (isForeignKeyError(error)) throw new Error("LOAI_KHAU_TRU_NOT_FOUND");
    throw error;
  }
};

const updateKhauTruKhac = async (id: string, data: any) => {
  khautrukhacValidation.validateUpdateKhauTruKhac(data);

  const exists = await khautrukhacRepository.getDetailKhauTruKhac(id);
  if (!exists) throw new Error("NOT_FOUND");

  await assertLoaiKhauTruExists(data.id_loai_khau_tru);

  const mappedData = khautrukhacMapper.toUpdate(data);

  try {
    const result = await khautrukhacRepository.updateKhauTruKhac(
      id,
      mappedData,
    );
    return khautrukhacMapper.toResponse(result);
  } catch (error: any) {
    if (isForeignKeyError(error)) throw new Error("LOAI_KHAU_TRU_NOT_FOUND");
    throw error;
  }
};

const deleteKhauTruKhac = async (id: string) => {
  const exists = await khautrukhacRepository.getDetailKhauTruKhac(id);
  if (!exists) throw new Error("NOT_FOUND");
  if ((exists._count?.lich_su_khau_tru_khac_nv || 0) > 0) {
    throw new Error("NOT_DELETE");
  }

  const result = await khautrukhacRepository.deleteKhauTruKhac(id);
  return khautrukhacMapper.toResponse(result);
};

export const khautrukhacService = {
  getAllKhauTruKhac,
  getKhauTruKhacDetail,
  createKhauTruKhac,
  updateKhauTruKhac,
  deleteKhauTruKhac,
};

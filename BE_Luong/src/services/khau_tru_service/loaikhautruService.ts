import { loaikhautruMapper } from "../../mapper/khau_tru_map/loaikhautruMapper";
import { loaikhautruRepository } from "../../repositories/khau_tru_repo/loaikhautruRepository";

const isUniqueConstraintError = (error: any) => error?.code === "P2002";

const GetData = async () => {
  const data = await loaikhautruRepository.GetDataLoaiKT();
  return data.map(loaikhautruMapper.toResponse);
};

const GetDataDetail = async (id: string) => {
  const data = await loaikhautruRepository.GetDetaillLoaiKT(id);
  if (!data) throw new Error("NOT_FOUND");
  return loaikhautruMapper.toDetailResponse(data);
};

const CreateData = async (data: any) => {
  const exists = await loaikhautruRepository.GetDetaillLoaiKT(
    data.id_loai_khau_tru,
  );
  if (exists) throw new Error("DUPLICATE_ID");

  const mappedData = loaikhautruMapper.toCreate(data);

  try {
    const result = await loaikhautruRepository.CreateLoaiKT(mappedData);
    return loaikhautruMapper.toResponse(result);
  } catch (error: any) {
    if (isUniqueConstraintError(error)) throw new Error("DUPLICATE_MA_LOAI");
    throw error;
  }
};

const UpdateData = async (id: string, data: any) => {
  const exists = await loaikhautruRepository.GetDetaillLoaiKT(id);
  if (!exists) throw new Error("NOT_FOUND");

  const mappedData = loaikhautruMapper.toUpdate(data);

  try {
    const result = await loaikhautruRepository.UpdateLoaiKT(id, mappedData);
    return loaikhautruMapper.toResponse(result);
  } catch (error: any) {
    if (isUniqueConstraintError(error)) throw new Error("DUPLICATE_MA_LOAI");
    throw error;
  }
};

const DeleteData = async (id: string) => {
  const exists = await loaikhautruRepository.GetDetaillLoaiKT(id);
  if (!exists) throw new Error("NOT_FOUND");
  if (
    (exists._count?.bao_hiem || 0) > 0 ||
    (exists._count?.khau_tru_khac || 0) > 0
  ) {
    throw new Error("NOT_DELETE");
  }

  const result = await loaikhautruRepository.DeleteLoaiKT(id);
  return loaikhautruMapper.toResponse(result);
};

export const loaikhautruService = {
  GetData,
  GetDataDetail,
  CreateData,
  UpdateData,
  DeleteData,
};

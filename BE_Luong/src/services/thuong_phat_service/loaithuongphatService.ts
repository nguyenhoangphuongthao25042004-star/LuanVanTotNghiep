import { loaithuongphatMapper } from "../../mapper/thuong_phat_map/loaithuongphatMapper";
import { loaithuongphatRepository } from "../../repositories/thuong_phat_repo/loaithuongphatRepository";
import { loaithuongphatValidation } from "../../validations/thuong_phat_valida/loaithuongphatValidation";

const getAllLoaiThuongPhat = async () => {
  const data = await loaithuongphatRepository.getDataLoaiThuongPhat();
  return data.map(loaithuongphatMapper.toResponse);
};

const getLoaiThuongPhatDetail = async (id: string) => {
  const data = await loaithuongphatRepository.getDetailLoaiThuongPhat(id);
  if (!data) throw new Error("NOT_FOUND");
  return loaithuongphatMapper.toDetailResponse(data);
};

const createLoaiThuongPhat = async (data: any) => {
  loaithuongphatValidation.validateCreateLoaiThuongPhat(data);

  const exists = await loaithuongphatRepository.getDetailLoaiThuongPhat(
    data.id_loai_tp,
  );
  if (exists) throw new Error("DUPLICATE_ID");

  const mappedData = loaithuongphatMapper.toCreate(data);
  const result =
    await loaithuongphatRepository.createLoaiThuongPhat(mappedData);
  return loaithuongphatMapper.toResponse(result);
};

const updateLoaiThuongPhat = async (id: string, data: any) => {
  loaithuongphatValidation.validateUpdateLoaiThuongPhat(data);

  const exists = await loaithuongphatRepository.getDetailLoaiThuongPhat(id);
  if (!exists) throw new Error("NOT_FOUND");

  const mappedData = loaithuongphatMapper.toUpdate(data);
  const result = await loaithuongphatRepository.updateLoaiThuongPhat(
    id,
    mappedData,
  );
  return loaithuongphatMapper.toResponse(result);
};

const deleteLoaiThuongPhat = async (id: string) => {
  const exists = await loaithuongphatRepository.getDetailLoaiThuongPhat(id);
  if (!exists) throw new Error("NOT_FOUND");
  if ((exists._count?.muc_thuong_phat || 0) > 0) {
    throw new Error("NOT_DELETE");
  }

  const result = await loaithuongphatRepository.deleteLoaiThuongPhat(id);
  return loaithuongphatMapper.toResponse(result);
};

export const loaithuongphatService = {
  getAllLoaiThuongPhat,
  getLoaiThuongPhatDetail,
  createLoaiThuongPhat,
  updateLoaiThuongPhat,
  deleteLoaiThuongPhat,
};

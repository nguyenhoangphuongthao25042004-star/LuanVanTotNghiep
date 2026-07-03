import { mucthuongphatMapper } from "../../mapper/thuong_phat_map/mucthuongphatMapper";
import { loaithuongphatRepository } from "../../repositories/thuong_phat_repo/loaithuongphatRepository";
import { mucthuongphatRepository } from "../../repositories/thuong_phat_repo/mucthuongphatRepository";
import { mucthuongphatValidation } from "../../validations/thuong_phat_valida/mucthuongphatValidation";

const getAllMucThuongPhat = async () => {
  const data = await mucthuongphatRepository.getDataMucThuongPhat();
  return data.map(mucthuongphatMapper.toResponse);
};

const getMucThuongPhatDetail = async (id: string) => {
  const data = await mucthuongphatRepository.getDetailMucThuongPhat(id);
  if (!data) throw new Error("NOT_FOUND");
  return mucthuongphatMapper.toDetailResponse(data);
};

const assertLoaiThuongPhatExists = async (idLoaiTp: string) => {
  const loaiThuongPhat =
    await loaithuongphatRepository.getDetailLoaiThuongPhat(idLoaiTp);
  if (!loaiThuongPhat || loaiThuongPhat.trang_thai !== "HOAT_DONG") {
    throw new Error("LOAI_THUONG_PHAT_NOT_FOUND");
  }
};

const createMucThuongPhat = async (data: any) => {
  mucthuongphatValidation.validateCreateMucThuongPhat(data);

  const exists = await mucthuongphatRepository.getDetailMucThuongPhat(
    data.id_muc_tp,
  );
  if (exists) throw new Error("DUPLICATE_ID");

  await assertLoaiThuongPhatExists(data.id_loai_tp);

  const mappedData = mucthuongphatMapper.toCreate(data);
  const result = await mucthuongphatRepository.createMucThuongPhat(mappedData);
  return mucthuongphatMapper.toResponse(result);
};

const updateMucThuongPhat = async (id: string, data: any) => {
  mucthuongphatValidation.validateUpdateMucThuongPhat(data);

  const exists = await mucthuongphatRepository.getDetailMucThuongPhat(id);
  if (!exists) throw new Error("NOT_FOUND");

  await assertLoaiThuongPhatExists(data.id_loai_tp);

  const mappedData = mucthuongphatMapper.toUpdate(data);
  const result = await mucthuongphatRepository.updateMucThuongPhat(
    id,
    mappedData,
  );
  return mucthuongphatMapper.toResponse(result);
};

const deleteMucThuongPhat = async (id: string) => {
  const exists = await mucthuongphatRepository.getDetailMucThuongPhat(id);
  if (!exists) throw new Error("NOT_FOUND");
  if ((exists._count?.quyet_dinh_thuong_phat || 0) > 0) {
    throw new Error("NOT_DELETE");
  }

  const result = await mucthuongphatRepository.deleteMucThuongPhat(id);
  return mucthuongphatMapper.toResponse(result);
};

export const mucthuongphatService = {
  getAllMucThuongPhat,
  getMucThuongPhatDetail,
  createMucThuongPhat,
  updateMucThuongPhat,
  deleteMucThuongPhat,
};

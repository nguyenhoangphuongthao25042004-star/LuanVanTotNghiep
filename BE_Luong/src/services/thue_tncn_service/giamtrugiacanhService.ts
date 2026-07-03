import { giamtrugiacanhMapper } from "../../mapper/thue_tncn_map/giamtrugiacanhMapper";
import { giamtrugiacanhRepository } from "../../repositories/thue_tncn_repo/giamtrugiacanhRepository";
import { giamtrugiacanhValidation } from "../../validations/thue_tncn_valida/giamtrugiacanhValidation";

const getAllGiamTruGiaCanh = async () => {
  const data = await giamtrugiacanhRepository.getDataGiamTruGiaCanh();
  return data.map(giamtrugiacanhMapper.toResponse);
};

const getGiamTruGiaCanhDetail = async (id: string) => {
  const data = await giamtrugiacanhRepository.getDetailGiamTruGiaCanh(id);
  if (!data) throw new Error("NOT_FOUND");
  return giamtrugiacanhMapper.toDetailResponse(data);
};

const createGiamTruGiaCanh = async (data: any) => {
  giamtrugiacanhValidation.validateCreateGiamTruGiaCanh(data);

  const exists = await giamtrugiacanhRepository.getDetailGiamTruGiaCanh(
    data.id_giam_tru,
  );
  if (exists) throw new Error("DUPLICATE_ID");

  const mappedData = giamtrugiacanhMapper.toCreate(data);
  const result =
    await giamtrugiacanhRepository.createGiamTruGiaCanh(mappedData);
  return giamtrugiacanhMapper.toResponse(result);
};

const updateGiamTruGiaCanh = async (id: string, data: any) => {
  giamtrugiacanhValidation.validateUpdateGiamTruGiaCanh(data);

  const exists = await giamtrugiacanhRepository.getDetailGiamTruGiaCanh(id);
  if (!exists) throw new Error("NOT_FOUND");

  const mappedData = giamtrugiacanhMapper.toUpdate(data);
  const result = await giamtrugiacanhRepository.updateGiamTruGiaCanh(
    id,
    mappedData,
  );
  return giamtrugiacanhMapper.toResponse(result);
};

const deleteGiamTruGiaCanh = async (id: string) => {
  const exists = await giamtrugiacanhRepository.getDetailGiamTruGiaCanh(id);
  if (!exists) throw new Error("NOT_FOUND");

  const result = await giamtrugiacanhRepository.deleteGiamTruGiaCanh(id);
  return giamtrugiacanhMapper.toResponse(result);
};

export const giamtrugiacanhService = {
  getAllGiamTruGiaCanh,
  getGiamTruGiaCanhDetail,
  createGiamTruGiaCanh,
  updateGiamTruGiaCanh,
  deleteGiamTruGiaCanh,
};

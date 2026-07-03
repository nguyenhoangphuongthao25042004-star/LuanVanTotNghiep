import { cauhinhotMapper } from "../../mapper/ot_map/cauhinhotMapper";
import { cauhinhotRepository } from "../../repositories/ot_repo/cauhinhotRepository";
import { cauhinhotValidation } from "../../validations/ot_valida/cauhinhotValidation";

const getAllCauHinhOT = async () => {
  const data = await cauhinhotRepository.getDataCauHinhOT();
  return data.map(cauhinhotMapper.toResponse);
};

const getCauHinhOTDetail = async (id: string) => {
  const data = await cauhinhotRepository.getDetailCauHinhOT(id);
  if (!data) throw new Error("NOT_FOUND");
  return cauhinhotMapper.toDetailResponse(data);
};

const createCauHinhOT = async (data: any) => {
  cauhinhotValidation.validateCreateCauHinhOT(data);

  const exists = await cauhinhotRepository.getDetailCauHinhOT(
    data.id_cau_hinh_ot,
  );
  if (exists) throw new Error("DUPLICATE_ID");

  const mappedData = cauhinhotMapper.toCreate(data);
  const result = await cauhinhotRepository.createCauHinhOT(mappedData);
  return cauhinhotMapper.toResponse(result);
};

const updateCauHinhOT = async (id: string, data: any) => {
  cauhinhotValidation.validateUpdateCauHinhOT(data);

  const exists = await cauhinhotRepository.getDetailCauHinhOT(id);
  if (!exists) throw new Error("NOT_FOUND");

  const mappedData = cauhinhotMapper.toUpdate(data);
  const result = await cauhinhotRepository.updateCauHinhOT(id, mappedData);
  return cauhinhotMapper.toResponse(result);
};

const deleteCauHinhOT = async (id: string) => {
  const exists = await cauhinhotRepository.getDetailCauHinhOT(id);
  if (!exists) throw new Error("NOT_FOUND");

  const result = await cauhinhotRepository.deleteCauHinhOT(id);
  return cauhinhotMapper.toResponse(result);
};

export const cauhinhotService = {
  getAllCauHinhOT,
  getCauHinhOTDetail,
  createCauHinhOT,
  updateCauHinhOT,
  deleteCauHinhOT,
};

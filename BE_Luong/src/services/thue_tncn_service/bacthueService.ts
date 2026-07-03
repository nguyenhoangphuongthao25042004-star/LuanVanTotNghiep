import { bacthueMapper } from "../../mapper/thue_tncn_map/bacthueMapper";
import { bacthueRepository } from "../../repositories/thue_tncn_repo/bacthueRepository";
import { parseDateInput } from "../../utils/ngaythang";
import { bacthueValidation } from "../../validations/thue_tncn_valida/bacthueValidation";

const getAllBacThue = async () => {
  const data = await bacthueRepository.getDataBacThue();
  return data.map(bacthueMapper.toResponse);
};

const getBacThueDetail = async (id: string) => {
  const data = await bacthueRepository.getDetailBacThue(id);
  if (!data) throw new Error("NOT_FOUND");
  return bacthueMapper.toDetailResponse(data);
};

const assertNoOverlap = async (data: any, excludeId?: string) => {
  const overlap = await bacthueRepository.findOverlappingBacThue(
    Number(data.thu_nhap_tu),
    Number(data.thu_nhap_den),
    parseDateInput(data.ngay_ap_dung),
    excludeId,
  );

  if (overlap) throw new Error("OVERLAP_RANGE");
};

const createBacThue = async (data: any) => {
  bacthueValidation.validateCreateBacThue(data);

  const exists = await bacthueRepository.getDetailBacThue(data.id_bac_thue);
  if (exists) throw new Error("DUPLICATE_ID");

  await assertNoOverlap(data);

  const mappedData = bacthueMapper.toCreate(data);
  const result = await bacthueRepository.createBacThue(mappedData);
  return bacthueMapper.toResponse(result);
};

const updateBacThue = async (id: string, data: any) => {
  bacthueValidation.validateUpdateBacThue(data);

  const exists = await bacthueRepository.getDetailBacThue(id);
  if (!exists) throw new Error("NOT_FOUND");

  await assertNoOverlap(data, id);

  const mappedData = bacthueMapper.toUpdate(data);
  const result = await bacthueRepository.updateBacThue(id, mappedData);
  return bacthueMapper.toResponse(result);
};

const deleteBacThue = async (id: string) => {
  const exists = await bacthueRepository.getDetailBacThue(id);
  if (!exists) throw new Error("NOT_FOUND");

  const result = await bacthueRepository.deleteBacThue(id);
  return bacthueMapper.toResponse(result);
};

export const bacthueService = {
  getAllBacThue,
  getBacThueDetail,
  createBacThue,
  updateBacThue,
  deleteBacThue,
};

import { nvdoituongMapper } from "../../mapper/nghi_phep_map/nvdoituongMapper";
import { nvdoituongRepository } from "../../repositories/nghi_phep_repo/nvdoituongRepository";
import { nhanVienRepository } from "../../repositories/nhanvienRepository";
import { nvdoituongValidation } from "../../validations/nghi_phep_valida/nvdoituongValidation";

const getAllNvDoiTuong = async (filters: any = {}) => {
  const data = await nvdoituongRepository.getDataNvDoiTuong(filters);
  return data.map(nvdoituongMapper.toResponse);
};

const getNvDoiTuongDetail = async (id: string) => {
  const data = await nvdoituongRepository.getDetailNvDoiTuong(id);
  if (!data) throw new Error("NOT_FOUND");
  return nvdoituongMapper.toDetailResponse(data);
};

const assertEmployeeExists = async (cccd: string) => {
  const employee = await nhanVienRepository.findById(cccd);
  if (!employee) throw new Error("NHAN_VIEN_NOT_FOUND");
};

const createNvDoiTuong = async (body: any) => {
  nvdoituongValidation.validateCreateNvDoiTuong(body);

  const exists = await nvdoituongRepository.getDetailNvDoiTuong(
    body.id_nv_doi_tuong,
  );
  if (exists) throw new Error("DUPLICATE_ID");

  await assertEmployeeExists(body.cccd_nv);

  const result = await nvdoituongRepository.createNvDoiTuong(
    nvdoituongMapper.toCreate(body),
  );
  return nvdoituongMapper.toResponse(result);
};

const updateNvDoiTuong = async (id: string, body: any) => {
  nvdoituongValidation.validateUpdateNvDoiTuong(body);

  const exists = await nvdoituongRepository.getDetailNvDoiTuong(id);
  if (!exists) throw new Error("NOT_FOUND");

  await assertEmployeeExists(exists.cccd_nv);

  const result = await nvdoituongRepository.updateNvDoiTuong(
    id,
    nvdoituongMapper.toUpdate(body),
  );
  return nvdoituongMapper.toResponse(result);
};

const deleteNvDoiTuong = async (id: string) => {
  const exists = await nvdoituongRepository.getDetailNvDoiTuong(id);
  if (!exists) throw new Error("NOT_FOUND");

  const result = await nvdoituongRepository.deleteNvDoiTuong(id);
  return nvdoituongMapper.toResponse(result);
};

export const nvdoituongService = {
  getAllNvDoiTuong,
  getNvDoiTuongDetail,
  createNvDoiTuong,
  updateNvDoiTuong,
  deleteNvDoiTuong,
};

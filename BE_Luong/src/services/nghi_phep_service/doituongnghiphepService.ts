import { doituongnghiphepMapper } from "../../mapper/nghi_phep_map/doituongnghiphepMapper";
import { doituongnghiphepRepository } from "../../repositories/nghi_phep_repo/doituongnghiphepRepository";
import { loainghiphepRepository } from "../../repositories/nghi_phep_repo/loainghiphepRepository";
import { doituongnghiphepValidation } from "../../validations/nghi_phep_valida/doituongnghiphepValidation";

const getAllDoiTuongNghiPhep = async (filters: any = {}) => {
  const data = await doituongnghiphepRepository.getDataDoiTuongNghiPhep(filters);
  return data.map(doituongnghiphepMapper.toResponse);
};

const getDoiTuongNghiPhepDetail = async (id: string) => {
  const data = await doituongnghiphepRepository.getDetailDoiTuongNghiPhep(id);
  if (!data) throw new Error("NOT_FOUND");
  return doituongnghiphepMapper.toDetailResponse(data);
};

const assertLoaiNghiExists = async (idLoaiNghi: string) => {
  const loaiNghi = await loainghiphepRepository.getDetailLoaiNghiPhep(idLoaiNghi);
  if (!loaiNghi || loaiNghi.trang_thai !== "HOAT_DONG") {
    throw new Error("LOAI_NGHI_PHEP_NOT_FOUND");
  }
};

const assertNoDuplicateCode = async (maDoiTuong: string, excludeId?: string) => {
  const exists = await doituongnghiphepRepository.findByCode(maDoiTuong, excludeId);
  if (exists) throw new Error("DUPLICATE_CODE");
};

const createDoiTuongNghiPhep = async (body: any) => {
  doituongnghiphepValidation.validateCreateDoiTuongNghiPhep(body);

  const exists = await doituongnghiphepRepository.getDetailDoiTuongNghiPhep(
    body.id_doi_tuong_nghi,
  );
  if (exists) throw new Error("DUPLICATE_ID");

  await assertLoaiNghiExists(body.id_loai_nghi);
  await assertNoDuplicateCode(body.ma_doi_tuong);

  const result = await doituongnghiphepRepository.createDoiTuongNghiPhep(
    doituongnghiphepMapper.toCreate(body),
  );
  return doituongnghiphepMapper.toResponse(result);
};

const updateDoiTuongNghiPhep = async (id: string, body: any) => {
  doituongnghiphepValidation.validateUpdateDoiTuongNghiPhep(body);

  const exists = await doituongnghiphepRepository.getDetailDoiTuongNghiPhep(id);
  if (!exists) throw new Error("NOT_FOUND");

  await assertLoaiNghiExists(body.id_loai_nghi);
  await assertNoDuplicateCode(body.ma_doi_tuong, id);

  const result = await doituongnghiphepRepository.updateDoiTuongNghiPhep(
    id,
    doituongnghiphepMapper.toUpdate(body),
  );
  return doituongnghiphepMapper.toResponse(result);
};

const deleteDoiTuongNghiPhep = async (id: string) => {
  const exists = await doituongnghiphepRepository.getDetailDoiTuongNghiPhep(id);
  if (!exists) throw new Error("NOT_FOUND");
  if (
    (exists._count?.chinh_sach_nghi_phep || 0) > 0 ||
    (exists._count?.nv_doi_tuong || 0) > 0 ||
    (exists._count?.don_nghi_phep || 0) > 0
  ) {
    throw new Error("NOT_DELETE");
  }

  const result = await doituongnghiphepRepository.deleteDoiTuongNghiPhep(id);
  return doituongnghiphepMapper.toResponse(result);
};

export const doituongnghiphepService = {
  getAllDoiTuongNghiPhep,
  getDoiTuongNghiPhepDetail,
  createDoiTuongNghiPhep,
  updateDoiTuongNghiPhep,
  deleteDoiTuongNghiPhep,
};

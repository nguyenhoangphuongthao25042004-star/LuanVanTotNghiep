import { chinhsachnghiphepMapper } from "../../mapper/nghi_phep_map/chinhsachnghiphepMapper";
import { chinhsachnghiphepRepository } from "../../repositories/nghi_phep_repo/chinhsachnghiphepRepository";
import { loainghiphepRepository } from "../../repositories/nghi_phep_repo/loainghiphepRepository";
import { chinhsachnghiphepValidation } from "../../validations/nghi_phep_valida/chinhsachnghiphepValidation";

const getAllChinhSachNghiPhep = async () => {
  const data = await chinhsachnghiphepRepository.getDataChinhSachNghiPhep();
  return data.map(chinhsachnghiphepMapper.toResponse);
};

const getChinhSachNghiPhepDetail = async (id: string) => {
  const data =
    await chinhsachnghiphepRepository.getDetailChinhSachNghiPhep(id);
  if (!data) throw new Error("NOT_FOUND");
  return chinhsachnghiphepMapper.toDetailResponse(data);
};

const assertLoaiNghiPhepExists = async (idLoaiNghi: string) => {
  const loaiNghi = await loainghiphepRepository.getDetailLoaiNghiPhep(
    idLoaiNghi,
  );
  if (!loaiNghi || loaiNghi.trang_thai !== "HOAT_DONG") {
    throw new Error("LOAI_NGHI_PHEP_NOT_FOUND");
  }
};

const assertNoDuplicatePolicy = async (data: any, excludeId?: string) => {
  const duplicate = await chinhsachnghiphepRepository.findDuplicateChinhSach(
    data.id_loai_nghi,
    Number(data.nam),
    data.doi_tuong_ap_dung,
    data.gia_tri_doi_tuong || null,
    excludeId,
  );

  if (duplicate) throw new Error("DUPLICATE_POLICY");
};

const assertDoiTuongNghiPhepValid = async (data: any) => {
  if (data.doi_tuong_ap_dung !== "DOI_TUONG") return;

  const doiTuong = await chinhsachnghiphepRepository.getDoiTuongNghiPhep(
    data.id_doi_tuong_nghi,
  );
  if (!doiTuong || doiTuong.trang_thai !== "HOAT_DONG") {
    throw new Error("DOI_TUONG_NGHI_PHEP_NOT_FOUND");
  }
  if (doiTuong.id_loai_nghi !== data.id_loai_nghi) {
    throw new Error("DOI_TUONG_KHONG_THUOC_LOAI_NGHI");
  }
};

const createChinhSachNghiPhep = async (data: any) => {
  chinhsachnghiphepValidation.validateCreateChinhSachNghiPhep(data);

  const exists = await chinhsachnghiphepRepository.getDetailChinhSachNghiPhep(
    data.id_chinh_sach,
  );
  if (exists) throw new Error("DUPLICATE_ID");

  await assertLoaiNghiPhepExists(data.id_loai_nghi);
  await assertDoiTuongNghiPhepValid(data);
  await assertNoDuplicatePolicy(data);

  const mappedData = chinhsachnghiphepMapper.toCreate(data);
  const result =
    await chinhsachnghiphepRepository.createChinhSachNghiPhep(mappedData);
  return chinhsachnghiphepMapper.toResponse(result);
};

const updateChinhSachNghiPhep = async (id: string, data: any) => {
  chinhsachnghiphepValidation.validateUpdateChinhSachNghiPhep(data);

  const exists =
    await chinhsachnghiphepRepository.getDetailChinhSachNghiPhep(id);
  if (!exists) throw new Error("NOT_FOUND");

  await assertLoaiNghiPhepExists(data.id_loai_nghi);
  await assertDoiTuongNghiPhepValid(data);
  await assertNoDuplicatePolicy(data, id);

  const mappedData = chinhsachnghiphepMapper.toUpdate(data);
  const result = await chinhsachnghiphepRepository.updateChinhSachNghiPhep(
    id,
    mappedData,
  );
  return chinhsachnghiphepMapper.toResponse(result);
};

const deleteChinhSachNghiPhep = async (id: string) => {
  const exists =
    await chinhsachnghiphepRepository.getDetailChinhSachNghiPhep(id);
  if (!exists) throw new Error("NOT_FOUND");
  if (
    (exists._count?.nv_doi_tuong || 0) > 0 ||
    (exists._count?.don_nghi_phep || 0) > 0
  ) {
    throw new Error("NOT_DELETE");
  }

  const result =
    await chinhsachnghiphepRepository.deleteChinhSachNghiPhep(id);
  return chinhsachnghiphepMapper.toResponse(result);
};

export const chinhsachnghiphepService = {
  getAllChinhSachNghiPhep,
  getChinhSachNghiPhepDetail,
  createChinhSachNghiPhep,
  updateChinhSachNghiPhep,
  deleteChinhSachNghiPhep,
};

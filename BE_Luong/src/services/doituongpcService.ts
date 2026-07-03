import { doituongpcMapper } from "../mapper/doituongphucapMapper";
import { doituongpcRepository } from "../repositories/doituongpcRepository";
import { doituongpcValidation } from "../validations/doituongphucapValidation";
import { prisma } from "../config/prisma";

const assertLeaveTarget = async (id?: string | null) => {
  if (!id) return;
  const target = await prisma.doi_tuong_nghi_phep.findUnique({ where: { id_doi_tuong_nghi: id } });
  if (!target || target.trang_thai !== "HOAT_DONG") throw new Error("DOI_TUONG_NGHI_PHEP_NOT_FOUND");
};

const GetData = async (filters: any = {}) => {
  const req = await doituongpcRepository.getAllDoiTuongPC(filters);
  return req.map(doituongpcMapper.toResponse);
};

const GetDataDetail = async (id: string) => {
  const data = await doituongpcRepository.getDetail(id);
  if (!data) {
    throw new Error("Doi tuong phu cap khong ton tai");
  }
  return doituongpcMapper.toDetailResponse(data);
};

const CreateData = async (data: any) => {
  doituongpcValidation.validateCreate(data);
  const existing = await doituongpcRepository.getDetail(data.id_doi_tuong);

  if (existing) {
    throw new Error("Ma doi tuong da ton tai");
  }

  await assertLeaveTarget(data.id_doi_tuong_nghi);

  return doituongpcRepository.createDoiTuongPC(data);
};

const UpdateData = async (id: string, data: any) => {
  doituongpcValidation.validateUpdate(data);

  const existing = await doituongpcRepository.getDetail(id);
  if (!existing) {
    throw new Error("Doi tuong phu cap khong ton tai");
  }


  await assertLeaveTarget(data.id_doi_tuong_nghi);

  return doituongpcRepository.updateDoiTuongPC(id, data);
};

const DeleteData = async (id: string) => {
  const existing = await doituongpcRepository.getDetail(id);
  if (!existing) {
    throw new Error("Doi tuong phu cap khong ton tai");
  }
  if ((existing._count?.phu_cap || 0) > 0) {
    throw new Error("NOT_DELETE");
  }

  return doituongpcRepository.deleteDoiTuongPC(id);
};

export const doituongpcService = {
  GetData,
  GetDataDetail,
  CreateData,
  UpdateData,
  DeleteData,
};

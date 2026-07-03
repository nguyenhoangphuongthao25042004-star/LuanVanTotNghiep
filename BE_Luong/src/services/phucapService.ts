import { prisma } from "../config/prisma";
import { phucapMapper } from "../mapper/phucapMapper";
import { phuCapRepository } from "../repositories/phucapRepository";
import phucapValidation from "../validations/phucapValidation";

const getAllPhuCap = async () => {
  const data = await phuCapRepository.getAllPhuCap();
  return data.map(phucapMapper.toPhuCapResponse);
};

const createPhuCap = async (body: any) => {
  phucapValidation.validateCreatePhuCap(body);
  const { pham_vi_ap_dung, id_pban, id_chuc_vu, id_doi_tuong } = body;
  if (pham_vi_ap_dung === "PHONG_BAN") {
    const phongBan = await prisma.phong_ban.findUnique({
      where: { id_pb: id_pban },
    });
    if (!phongBan) {
      throw new Error("Phòng ban không tồn tại");
    }
  }
  if (pham_vi_ap_dung === "CHUC_VU") {
    const chucVu = await prisma.chuc_vu.findUnique({
      where: { id_chuc_vu: id_chuc_vu },
    });
    if (!chucVu) {
      throw new Error("Chức vụ không tồn tại");
    }
  }
  if (pham_vi_ap_dung === "DOI_TUONG") {
    const doiTuong = await prisma.doi_tuong_phu_cap.findUnique({
      where: { id_doi_tuong: id_doi_tuong },
    });
    if (!doiTuong) {
      throw new Error("Đối tượng không tồn tại");
    }
  }
  const phuCap = await phuCapRepository.createPhuCap(
    phucapMapper.toCreatePhuCap(body),
  );
  return phuCap;
};

const getDetailPhuCap = async (id: string) => {
  const data = await phuCapRepository.getDetailPhuCap(id);
  if (!data) {
    throw new Error("Phụ cấp không tồn tại");
  }
  return phucapMapper.toDetailPhuCapResponse(data);
};

const deletePhuCap = async (id: string) => {
  const phuCap = await phuCapRepository.getDetailPhuCap(id);
  if (!phuCap) {
    throw new Error("Phụ cấp không tồn tại");
  }
  return await phuCapRepository.deletePhuCap(id);
};

const updatePhuCap = async (id: string, body: any) => {
  phucapValidation.validateUpdatePhuCap(body);
  const existingPhuCap = await phuCapRepository.getDetailPhuCap(id);
  if (!existingPhuCap) {
    throw new Error("Phụ cấp không tồn tại");
  }
  const loaiPhuCap = await prisma.loai_phu_cap.findUnique({
    where: { id_loai_pc: body.id_loai_pc },
  });
  if (!loaiPhuCap) {
    throw new Error("Loại phụ cấp không tồn tại");
  }
  const { pham_vi_ap_dung, id_pban, id_chuc_vu, id_doi_tuong } = body;
  if (pham_vi_ap_dung === "PHONG_BAN") {
    const phongBan = await prisma.phong_ban.findUnique({
      where: { id_pb: id_pban },
    });
    if (!phongBan) {
      throw new Error("Phòng ban không tồn tại");
    }
  }
  if (pham_vi_ap_dung === "CHUC_VU") {
    const chucVu = await prisma.chuc_vu.findUnique({
      where: { id_chuc_vu: id_chuc_vu },
    });
    if (!chucVu) {
      throw new Error("Chức vụ không tồn tại");
    }
  }
  if (pham_vi_ap_dung === "DOI_TUONG") {
    const doiTuong = await prisma.doi_tuong_phu_cap.findUnique({
      where: { id_doi_tuong: id_doi_tuong },
    });
    if (!doiTuong) {
      throw new Error("Đối tượng không tồn tại");
    }
  }
  return await phuCapRepository.updatePhuCap(
    id,
    phucapMapper.toUpdatePhuCap(body),
  );
};

export const phucapService = {
  getAllPhuCap,
  createPhuCap,
  getDetailPhuCap,
  deletePhuCap,
  updatePhuCap,
};

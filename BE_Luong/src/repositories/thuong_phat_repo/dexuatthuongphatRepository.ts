import { prisma } from "../../config/prisma";

const currentNhanSuInclude = {
  quyet_dinh_nhan_su: {
    where: { trang_thai: "HIEU_LUC" },
    orderBy: { ngay_hieu_luc: "desc" as const },
    take: 1,
    include: { phong_ban: true, chuc_vu: true },
  },
};

const detailInclude = {
  nhan_vien: { include: currentNhanSuInclude },
  muc_thuong_phat: { include: { loai_thuong_phat: true } },
  quyet_dinh: true,
};

const proposalInclude = {
  phong_ban: true,
  truong_phong_lap: true,
  hr_xu_ly: true,
  giam_doc_duyet: true,
  chi_tiet: {
    include: detailInclude,
    orderBy: { id_chi_tiet: "asc" as const },
  },
};

const getEmployee = (cccd: string) =>
  prisma.nhan_vien.findUnique({ where: { cccd }, include: currentNhanSuInclude });

const getMucThuongPhat = (id_muc_tp: string) =>
  prisma.muc_thuong_phat.findUnique({
    where: { id_muc_tp },
    include: { loai_thuong_phat: true },
  });

const countProposals = () => prisma.de_xuat_thuong_phat.count();

const countDecisions = () => prisma.quyet_dinh_thuong_phat.count();

const createProposal = (proposal: any, details: any[]) =>
  prisma.$transaction(async (tx) => {
    await tx.de_xuat_thuong_phat.create({ data: proposal });
    await tx.chi_tiet_de_xuat_thuong_phat.createMany({ data: details });
    return tx.de_xuat_thuong_phat.findUnique({
      where: { id_de_xuat: proposal.id_de_xuat },
      include: proposalInclude,
    });
  });

const getProposalById = (id_de_xuat: string) =>
  prisma.de_xuat_thuong_phat.findUnique({
    where: { id_de_xuat },
    include: proposalInclude,
  });

const getProposals = (filters: any = {}) =>
  prisma.de_xuat_thuong_phat.findMany({
    where: {
      ...(filters.trang_thai ? { trang_thai: String(filters.trang_thai) } : {}),
      ...(filters.id_pb ? { id_pb: String(filters.id_pb) } : {}),
      ...(filters.cccd_truong_phong_lap
        ? { cccd_truong_phong_lap: String(filters.cccd_truong_phong_lap) }
        : {}),
      ...(filters.thang ? { thang: Number(filters.thang) } : {}),
      ...(filters.nam ? { nam: Number(filters.nam) } : {}),
    },
    include: proposalInclude,
    orderBy: { created_at: "desc" },
  });

const updateProposal = (id_de_xuat: string, data: any) =>
  prisma.de_xuat_thuong_phat.update({
    where: { id_de_xuat },
    data,
    include: proposalInclude,
  });

const applyProposal = (proposal: any, decisions: any[]) =>
  prisma.$transaction(async (tx) => {
    for (const decision of decisions) {
      await tx.quyet_dinh_thuong_phat.create({ data: decision.data });
      await tx.chi_tiet_de_xuat_thuong_phat.update({
        where: { id_chi_tiet: decision.id_chi_tiet },
        data: { id_qd_tp: decision.data.id_qd_tp },
      });
    }
    return tx.de_xuat_thuong_phat.update({
      where: { id_de_xuat: proposal.id_de_xuat },
      data: {
        trang_thai: "APPLIED",
        cccd_giam_doc_duyet: proposal.cccd_giam_doc_duyet,
        ngay_giam_doc_duyet: new Date(),
        phan_hoi_giam_doc: proposal.phan_hoi_giam_doc,
      },
      include: proposalInclude,
    });
  });

export const dexuatthuongphatRepository = {
  getEmployee,
  getMucThuongPhat,
  countProposals,
  countDecisions,
  createProposal,
  getProposalById,
  getProposals,
  updateProposal,
  applyProposal,
};

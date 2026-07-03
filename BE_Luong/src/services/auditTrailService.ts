import { prisma } from "../config/prisma";

const makeAuditId = () => `AUD${Date.now()}${Math.random().toString(36).slice(2, 7).toUpperCase()}`.slice(0, 26);

const write = async ({
  user,
  hanh_dong,
  doi_tuong,
  id_doi_tuong,
  du_lieu_cu,
  du_lieu_moi,
  ghi_chu,
}: {
  user?: any;
  hanh_dong: string;
  doi_tuong: string;
  id_doi_tuong: string;
  du_lieu_cu?: any;
  du_lieu_moi?: any;
  ghi_chu?: string;
}) => {
  try {
    await prisma.audit_trail.create({
      data: {
        id_audit: makeAuditId(),
        actor_cccd: user?.cccd || null,
        actor_role: user?.role || null,
        hanh_dong,
        doi_tuong,
        id_doi_tuong,
        du_lieu_cu,
        du_lieu_moi,
        ghi_chu,
      },
    });
  } catch (error) {
    console.error("AUDIT_TRAIL_WRITE_FAILED", error);
  }
};

export const auditTrailService = { write };

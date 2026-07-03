ALTER TYPE "TrangThaiGanKpiP3" ADD VALUE IF NOT EXISTS 'HR_REVIEW';

ALTER TABLE "gan_kpi_p3"
ADD COLUMN "phan_hoi_giam_doc" TEXT,
ADD COLUMN "rejected_at" TIMESTAMP(3),
ADD COLUMN "hr_resubmitted_at" TIMESTAMP(3);

-- Early-leave grace period (mirrors existing so_phut_cho_phep_di_muon)
ALTER TABLE "ca_lam_viec" ADD COLUMN IF NOT EXISTS "so_phut_cho_phep_ve_som" INTEGER NOT NULL DEFAULT 5;

-- Explicit Business Trip / WFH day counts on the monthly attendance sheet
ALTER TABLE "bang_cong_thang" ADD COLUMN IF NOT EXISTS "so_ngay_cong_tac" DECIMAL(5,2) NOT NULL DEFAULT 0;
ALTER TABLE "bang_cong_thang" ADD COLUMN IF NOT EXISTS "so_ngay_wfh" DECIMAL(5,2) NOT NULL DEFAULT 0;

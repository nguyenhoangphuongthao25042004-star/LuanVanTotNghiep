-- Payroll adjustment deadline + distinct temp-payslip-sent timestamp (published now dedicated to real Publish action)
ALTER TABLE "ky_luong" ADD COLUMN IF NOT EXISTS "han_dieu_chinh" DATE;
ALTER TABLE "ky_luong" ADD COLUMN IF NOT EXISTS "ngay_gui_tam" TIMESTAMP(3);

-- Evidence attachment on payroll adjustment requests
ALTER TABLE "phan_hoi_phieu_luong" ADD COLUMN IF NOT EXISTS "tep_dinh_kem" VARCHAR(500);

-- WAIT_EMPLOYEE_CONFIRM (21 chars) exceeds the original VarChar(20) trang_thai column
ALTER TABLE "ky_luong" ALTER COLUMN "trang_thai" TYPE VARCHAR(30);

-- Rename in-flight ky_luong states to the full DRAFT..LOCKED vocabulary (SUBMITTED->PENDING_APPROVAL introduces
-- the previously-unused APPROVED/PUBLISHED states as real, distinct steps instead of collapsing into LOCKED).
UPDATE "ky_luong" SET "trang_thai" = 'WAIT_EMPLOYEE_CONFIRM' WHERE "trang_thai" = 'SENT_TEMP';
UPDATE "ky_luong" SET "trang_thai" = 'PENDING_APPROVAL' WHERE "trang_thai" = 'SUBMITTED';

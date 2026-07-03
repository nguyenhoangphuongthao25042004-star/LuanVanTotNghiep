/*
  Warnings:

  - Existing reward/punishment rows will be backfilled from their configured reward/punishment level.

*/
-- AlterTable
ALTER TABLE "bac_thue_tncn" ALTER COLUMN "updated_at" SET DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "han_muc_nghi_phep_nv" ALTER COLUMN "updated_at" SET DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "khau_tru_khac" ALTER COLUMN "updated_at" SET DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "quyet_dinh_thuong_phat" ADD COLUMN     "co_tinh_thue" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "gia_tri_ap_dung" DECIMAL(15,2) NOT NULL DEFAULT 0,
ADD COLUMN     "hinh_thuc_ap_dung" VARCHAR(30) NOT NULL DEFAULT 'CONG_TIEN',
ADD COLUMN     "loai_ap_dung" VARCHAR(20) NOT NULL DEFAULT 'THUONG',
ADD COLUMN     "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'HIEU_LUC',
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

UPDATE "quyet_dinh_thuong_phat" qd
SET
  "gia_tri_ap_dung" = mtp."gia_tri",
  "hinh_thuc_ap_dung" = mtp."hinh_thuc",
  "loai_ap_dung" = ltp."loai",
  "co_tinh_thue" = mtp."co_tinh_thue",
  "updated_at" = CURRENT_TIMESTAMP
FROM "muc_thuong_phat" mtp
JOIN "loai_thuong_phat" ltp ON ltp."id_loai_tp" = mtp."id_loai_tp"
WHERE qd."id_muc_tp" = mtp."id_muc_tp";

-- CreateIndex
CREATE INDEX "quyet_dinh_thuong_phat_cccd_nv_idx" ON "quyet_dinh_thuong_phat"("cccd_nv");

-- CreateIndex
CREATE INDEX "quyet_dinh_thuong_phat_loai_ap_dung_idx" ON "quyet_dinh_thuong_phat"("loai_ap_dung");

-- CreateIndex
CREATE INDEX "quyet_dinh_thuong_phat_trang_thai_idx" ON "quyet_dinh_thuong_phat"("trang_thai");

-- CreateIndex
CREATE INDEX "quyet_dinh_thuong_phat_cccd_nv_loai_ap_dung_idx" ON "quyet_dinh_thuong_phat"("cccd_nv", "loai_ap_dung");

-- CreateIndex
CREATE INDEX "quyet_dinh_thuong_phat_cccd_nv_loai_ap_dung_trang_thai_idx" ON "quyet_dinh_thuong_phat"("cccd_nv", "loai_ap_dung", "trang_thai");

ALTER TABLE "bang_cong_thang"
  ADD COLUMN IF NOT EXISTS "id_pb" VARCHAR(5),
  ADD COLUMN IF NOT EXISTS "xac_nhan_nhan_vien" VARCHAR(30) NOT NULL DEFAULT 'CHO_XAC_NHAN',
  ADD COLUMN IF NOT EXISTS "ngay_xac_nhan_nhan_vien" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "xac_nhan_truong_phong" VARCHAR(40) NOT NULL DEFAULT 'CHO_TRUONG_PHONG_XAC_NHAN',
  ADD COLUMN IF NOT EXISTS "cccd_truong_phong_xac_nhan" CHAR(12),
  ADD COLUMN IF NOT EXISTS "ngay_xac_nhan_truong_phong" TIMESTAMP(3);

CREATE INDEX IF NOT EXISTS "bang_cong_thang_id_pb_idx" ON "bang_cong_thang"("id_pb");
CREATE INDEX IF NOT EXISTS "bang_cong_thang_xac_nhan_nhan_vien_idx" ON "bang_cong_thang"("xac_nhan_nhan_vien");
CREATE INDEX IF NOT EXISTS "bang_cong_thang_xac_nhan_truong_phong_idx" ON "bang_cong_thang"("xac_nhan_truong_phong");

UPDATE "bang_cong_thang" AS bct
SET "id_pb" = (
  SELECT q."id_pban_moi"
  FROM "quyet_dinh_nhan_su" q
  WHERE q."cccd" = bct."cccd_nv" AND q."trang_thai" = 'HIEU_LUC'
  ORDER BY q."ngay_hieu_luc" DESC
  LIMIT 1
);

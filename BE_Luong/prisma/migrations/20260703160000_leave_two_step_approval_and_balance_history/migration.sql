-- Two-step approval: manager approval stage fields on don_nghi_phep
ALTER TABLE "don_nghi_phep" ADD COLUMN IF NOT EXISTS "cccd_quan_ly_duyet" CHAR(12);
ALTER TABLE "don_nghi_phep" ADD COLUMN IF NOT EXISTS "ngay_quan_ly_duyet" DATE;
ALTER TABLE "don_nghi_phep" ADD COLUMN IF NOT EXISTS "ghi_chu_quan_ly_duyet" TEXT;

DO $$ BEGIN
  ALTER TABLE "don_nghi_phep"
    ADD CONSTRAINT "don_nghi_phep_cccd_quan_ly_duyet_fkey"
    FOREIGN KEY ("cccd_quan_ly_duyet") REFERENCES "nhan_vien"("cccd") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE INDEX IF NOT EXISTS "don_nghi_phep_cccd_quan_ly_duyet_idx" ON "don_nghi_phep"("cccd_quan_ly_duyet");

-- Leave-balance manual adjustment history
CREATE TABLE IF NOT EXISTS "lich_su_dieu_chinh_han_muc" (
  "id_lich_su" VARCHAR(20) NOT NULL,
  "id_han_muc" VARCHAR(10) NOT NULL,
  "cccd_nv" CHAR(12) NOT NULL,
  "id_loai_nghi" VARCHAR(10) NOT NULL,
  "nam" INTEGER NOT NULL,
  "loai_dieu_chinh" VARCHAR(20) NOT NULL,
  "so_ngay_dieu_chinh" DECIMAL(5,2) NOT NULL,
  "so_ngay_con_lai_truoc" DECIMAL(5,2) NOT NULL,
  "so_ngay_con_lai_sau" DECIMAL(5,2) NOT NULL,
  "ly_do" TEXT NOT NULL,
  "cccd_nguoi_dieu_chinh" CHAR(12),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "lich_su_dieu_chinh_han_muc_pkey" PRIMARY KEY ("id_lich_su")
);

DO $$ BEGIN
  ALTER TABLE "lich_su_dieu_chinh_han_muc"
    ADD CONSTRAINT "lich_su_dieu_chinh_han_muc_id_han_muc_fkey"
    FOREIGN KEY ("id_han_muc") REFERENCES "han_muc_nghi_phep_nv"("id_han_muc") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE "lich_su_dieu_chinh_han_muc"
    ADD CONSTRAINT "lich_su_dieu_chinh_han_muc_cccd_nv_fkey"
    FOREIGN KEY ("cccd_nv") REFERENCES "nhan_vien"("cccd") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE "lich_su_dieu_chinh_han_muc"
    ADD CONSTRAINT "lich_su_dieu_chinh_han_muc_cccd_nguoi_dieu_chinh_fkey"
    FOREIGN KEY ("cccd_nguoi_dieu_chinh") REFERENCES "nhan_vien"("cccd") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE INDEX IF NOT EXISTS "lich_su_dieu_chinh_han_muc_id_han_muc_idx" ON "lich_su_dieu_chinh_han_muc"("id_han_muc");
CREATE INDEX IF NOT EXISTS "lich_su_dieu_chinh_han_muc_cccd_nv_idx" ON "lich_su_dieu_chinh_han_muc"("cccd_nv");
CREATE INDEX IF NOT EXISTS "lich_su_dieu_chinh_han_muc_cccd_nguoi_dieu_chinh_idx" ON "lich_su_dieu_chinh_han_muc"("cccd_nguoi_dieu_chinh");

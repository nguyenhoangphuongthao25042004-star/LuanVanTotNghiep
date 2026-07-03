ALTER TABLE "don_bo_sung_cong" ALTER COLUMN "gio_de_xuat" DROP NOT NULL;
ALTER TABLE "don_bo_sung_cong" ADD COLUMN IF NOT EXISTS "gio_vao_de_xuat" VARCHAR(5);
ALTER TABLE "don_bo_sung_cong" ADD COLUMN IF NOT EXISTS "gio_ra_de_xuat" VARCHAR(5);
ALTER TABLE "don_bo_sung_cong" ADD COLUMN IF NOT EXISTS "gia_tri_ngay_cong_de_xuat" DECIMAL(3,1);
ALTER TABLE "don_bo_sung_cong" ADD COLUMN IF NOT EXISTS "so_gio_ot_de_xuat" DECIMAL(6,2);
ALTER TABLE "don_bo_sung_cong" ADD COLUMN IF NOT EXISTS "trang_thai_de_xuat" VARCHAR(30);
ALTER TABLE "don_bo_sung_cong" ADD COLUMN IF NOT EXISTS "tep_dinh_kem" VARCHAR(255);
ALTER TABLE "don_bo_sung_cong" ADD COLUMN IF NOT EXISTS "phan_hoi_hr" TEXT;
ALTER TABLE "don_bo_sung_cong" ADD COLUMN IF NOT EXISTS "cccd_hr_xu_ly" CHAR(12);
ALTER TABLE "don_bo_sung_cong" ADD COLUMN IF NOT EXISTS "ngay_hr_xu_ly" TIMESTAMP(3);

CREATE TABLE IF NOT EXISTS "lich_su_dieu_chinh_cong" (
  "id_lich_su" VARCHAR(18) PRIMARY KEY,
  "id_ngay_cong" VARCHAR(18) NOT NULL,
  "id_don_bo_sung_cong" VARCHAR(18),
  "cccd_nv" CHAR(12) NOT NULL,
  "cccd_nguoi_dieu_chinh" CHAR(12),
  "truoc_dieu_chinh" JSONB NOT NULL,
  "sau_dieu_chinh" JSONB NOT NULL,
  "ly_do" TEXT NOT NULL,
  "thoi_gian_dieu_chinh" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "lich_su_dieu_chinh_cong_id_ngay_cong_idx" ON "lich_su_dieu_chinh_cong"("id_ngay_cong");
CREATE INDEX IF NOT EXISTS "lich_su_dieu_chinh_cong_id_don_bo_sung_cong_idx" ON "lich_su_dieu_chinh_cong"("id_don_bo_sung_cong");
CREATE INDEX IF NOT EXISTS "lich_su_dieu_chinh_cong_cccd_nv_idx" ON "lich_su_dieu_chinh_cong"("cccd_nv");
CREATE INDEX IF NOT EXISTS "lich_su_dieu_chinh_cong_cccd_nguoi_dieu_chinh_idx" ON "lich_su_dieu_chinh_cong"("cccd_nguoi_dieu_chinh");
CREATE INDEX IF NOT EXISTS "lich_su_dieu_chinh_cong_thoi_gian_dieu_chinh_idx" ON "lich_su_dieu_chinh_cong"("thoi_gian_dieu_chinh");

ALTER TABLE "lich_su_dieu_chinh_cong"
  ADD CONSTRAINT "lich_su_dieu_chinh_cong_id_ngay_cong_fkey"
  FOREIGN KEY ("id_ngay_cong") REFERENCES "ngay_cong"("id_ngay_cong") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "lich_su_dieu_chinh_cong"
  ADD CONSTRAINT "lich_su_dieu_chinh_cong_cccd_nv_fkey"
  FOREIGN KEY ("cccd_nv") REFERENCES "nhan_vien"("cccd") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "lich_su_dieu_chinh_cong"
  ADD CONSTRAINT "lich_su_dieu_chinh_cong_cccd_nguoi_dieu_chinh_fkey"
  FOREIGN KEY ("cccd_nguoi_dieu_chinh") REFERENCES "nhan_vien"("cccd") ON DELETE SET NULL ON UPDATE CASCADE;

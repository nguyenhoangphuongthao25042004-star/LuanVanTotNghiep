-- Upgrade existing face-attendance tables for device sync and log-driven payroll.

ALTER TABLE "ho_so_khuon_mat" ALTER COLUMN "id_ho_so" TYPE VARCHAR(18);
ALTER TABLE "ho_so_khuon_mat" ALTER COLUMN "trang_thai" TYPE VARCHAR(30);
ALTER TABLE "ho_so_khuon_mat" ADD COLUMN IF NOT EXISTS "ma_khuon_mat" VARCHAR(80);
ALTER TABLE "ho_so_khuon_mat" ADD COLUMN IF NOT EXISTS "ma_thiet_bi_dang_ky" VARCHAR(50);
ALTER TABLE "ho_so_khuon_mat" ADD COLUMN IF NOT EXISTS "lan_dong_bo_cuoi" TIMESTAMP(3);
ALTER TABLE "ho_so_khuon_mat" ADD COLUMN IF NOT EXISTS "du_lieu_mau" JSONB;
ALTER TABLE "ho_so_khuon_mat" ADD COLUMN IF NOT EXISTS "ghi_chu" TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS "ho_so_khuon_mat_ma_khuon_mat_key" ON "ho_so_khuon_mat"("ma_khuon_mat");
CREATE INDEX IF NOT EXISTS "ho_so_khuon_mat_ma_thiet_bi_dang_ky_idx" ON "ho_so_khuon_mat"("ma_thiet_bi_dang_ky");

ALTER TABLE "nhat_ky_nhan_dien_khuon_mat" ALTER COLUMN "id_nhat_ky" TYPE VARCHAR(22);
ALTER TABLE "nhat_ky_nhan_dien_khuon_mat" ALTER COLUMN "cccd_nv" SET NOT NULL;
ALTER TABLE "nhat_ky_nhan_dien_khuon_mat" ALTER COLUMN "do_tin_cay" TYPE DECIMAL(6,4);
ALTER TABLE "nhat_ky_nhan_dien_khuon_mat" ALTER COLUMN "do_tin_cay" SET DEFAULT 1;
ALTER TABLE "nhat_ky_nhan_dien_khuon_mat" ALTER COLUMN "ket_qua" SET DEFAULT 'THANH_CONG';
ALTER TABLE "nhat_ky_nhan_dien_khuon_mat" ADD COLUMN IF NOT EXISTS "nguon_sync" VARCHAR(20) NOT NULL DEFAULT 'ONLINE';
ALTER TABLE "nhat_ky_nhan_dien_khuon_mat" ADD COLUMN IF NOT EXISTS "ma_su_kien_thiet_bi" VARCHAR(100);
ALTER TABLE "nhat_ky_nhan_dien_khuon_mat" ADD COLUMN IF NOT EXISTS "id_log_cham_cong" VARCHAR(18);
ALTER TABLE "nhat_ky_nhan_dien_khuon_mat" ADD COLUMN IF NOT EXISTS "loi_dong_bo" TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS "nhat_ky_nhan_dien_khuon_mat_id_log_cham_cong_key" ON "nhat_ky_nhan_dien_khuon_mat"("id_log_cham_cong");
CREATE UNIQUE INDEX IF NOT EXISTS "nhat_ky_nhan_dien_khuon_mat_cccd_nv_thoi_gian_nhan_dien_key" ON "nhat_ky_nhan_dien_khuon_mat"("cccd_nv", "thoi_gian_nhan_dien");
CREATE UNIQUE INDEX IF NOT EXISTS "nhat_ky_nhan_dien_khuon_mat_ma_thiet_bi_ma_su_kien_thiet_bi_key" ON "nhat_ky_nhan_dien_khuon_mat"("ma_thiet_bi", "ma_su_kien_thiet_bi");

ALTER TABLE "nhat_ky_nhan_dien_khuon_mat"
  ADD CONSTRAINT "nhat_ky_nhan_dien_khuon_mat_id_log_cham_cong_fkey"
  FOREIGN KEY ("id_log_cham_cong") REFERENCES "log_cham_cong"("id_log_cham_cong")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "lich_su_dieu_chinh_cong" ALTER COLUMN "id_lich_su" TYPE VARCHAR(22);
ALTER TABLE "lich_su_dieu_chinh_cong" ADD COLUMN IF NOT EXISTS "loai_dieu_chinh" VARCHAR(30) NOT NULL DEFAULT 'HR_DIEU_CHINH';

ALTER TABLE "lich_su_dieu_chinh_cong"
  ADD CONSTRAINT "lich_su_dieu_chinh_cong_id_don_bo_sung_cong_fkey"
  FOREIGN KEY ("id_don_bo_sung_cong") REFERENCES "don_bo_sung_cong"("id_don_bo_sung_cong")
  ON DELETE SET NULL ON UPDATE CASCADE;

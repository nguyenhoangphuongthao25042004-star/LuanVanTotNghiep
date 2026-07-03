CREATE TABLE "ho_so_khuon_mat" (
  "id_ho_so" VARCHAR(10) PRIMARY KEY,
  "cccd_nv" CHAR(12) NOT NULL,
  "tep_embedding" VARCHAR(255) NOT NULL,
  "anh_dai_dien" VARCHAR(255),
  "ngay_dang_ky" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "ngay_cap_nhat" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'DA_DANG_KY'
);

CREATE TABLE "nhat_ky_nhan_dien_khuon_mat" (
  "id_nhat_ky" VARCHAR(10) PRIMARY KEY,
  "cccd_nv" CHAR(12),
  "thoi_gian_nhan_dien" TIMESTAMP(3) NOT NULL,
  "do_tin_cay" DECIMAL(5,4) NOT NULL,
  "ket_qua" VARCHAR(30) NOT NULL,
  "anh_chup" VARCHAR(255),
  "ma_thiet_bi" VARCHAR(50),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX "ho_so_khuon_mat_cccd_nv_key" ON "ho_so_khuon_mat"("cccd_nv");
CREATE INDEX "ho_so_khuon_mat_trang_thai_idx" ON "ho_so_khuon_mat"("trang_thai");
CREATE INDEX "ho_so_khuon_mat_ngay_dang_ky_idx" ON "ho_so_khuon_mat"("ngay_dang_ky");
CREATE INDEX "nhat_ky_nhan_dien_khuon_mat_cccd_nv_idx" ON "nhat_ky_nhan_dien_khuon_mat"("cccd_nv");
CREATE INDEX "nhat_ky_nhan_dien_khuon_mat_thoi_gian_nhan_dien_idx" ON "nhat_ky_nhan_dien_khuon_mat"("thoi_gian_nhan_dien");
CREATE INDEX "nhat_ky_nhan_dien_khuon_mat_ket_qua_idx" ON "nhat_ky_nhan_dien_khuon_mat"("ket_qua");
CREATE INDEX "nhat_ky_nhan_dien_khuon_mat_ma_thiet_bi_idx" ON "nhat_ky_nhan_dien_khuon_mat"("ma_thiet_bi");

ALTER TABLE "ho_so_khuon_mat" ADD CONSTRAINT "ho_so_khuon_mat_cccd_nv_fkey" FOREIGN KEY ("cccd_nv") REFERENCES "nhan_vien"("cccd") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "nhat_ky_nhan_dien_khuon_mat" ADD CONSTRAINT "nhat_ky_nhan_dien_khuon_mat_cccd_nv_fkey" FOREIGN KEY ("cccd_nv") REFERENCES "nhan_vien"("cccd") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "de_xuat_thuong_phat" (
  "id_de_xuat" VARCHAR(18) PRIMARY KEY,
  "id_pb" VARCHAR(5) NOT NULL,
  "tieu_de" VARCHAR(150) NOT NULL,
  "thang" INTEGER,
  "nam" INTEGER,
  "ly_do_chung" TEXT,
  "trang_thai" VARCHAR(30) NOT NULL DEFAULT 'DRAFT',
  "cccd_truong_phong_lap" CHAR(12) NOT NULL,
  "cccd_hr_xu_ly" CHAR(12),
  "cccd_giam_doc_duyet" CHAR(12),
  "ngay_nop_hr" TIMESTAMP(3),
  "ngay_hr_gui_duyet" TIMESTAMP(3),
  "ngay_giam_doc_duyet" TIMESTAMP(3),
  "phan_hoi_hr" TEXT,
  "phan_hoi_giam_doc" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "chi_tiet_de_xuat_thuong_phat" (
  "id_chi_tiet" VARCHAR(20) PRIMARY KEY,
  "id_de_xuat" VARCHAR(18) NOT NULL,
  "cccd_nv" CHAR(12) NOT NULL,
  "id_muc_tp" VARCHAR(10) NOT NULL,
  "gia_tri_de_xuat" DECIMAL(15,2) NOT NULL,
  "hinh_thuc_de_xuat" VARCHAR(30) NOT NULL,
  "loai_ap_dung" VARCHAR(20) NOT NULL,
  "co_tinh_thue" BOOLEAN NOT NULL DEFAULT true,
  "ly_do" TEXT,
  "id_qd_tp" VARCHAR(10),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX "chi_tiet_de_xuat_thuong_phat_id_qd_tp_key" ON "chi_tiet_de_xuat_thuong_phat"("id_qd_tp");
CREATE INDEX "de_xuat_thuong_phat_id_pb_idx" ON "de_xuat_thuong_phat"("id_pb");
CREATE INDEX "de_xuat_thuong_phat_trang_thai_idx" ON "de_xuat_thuong_phat"("trang_thai");
CREATE INDEX "de_xuat_thuong_phat_cccd_truong_phong_lap_idx" ON "de_xuat_thuong_phat"("cccd_truong_phong_lap");
CREATE INDEX "de_xuat_thuong_phat_cccd_hr_xu_ly_idx" ON "de_xuat_thuong_phat"("cccd_hr_xu_ly");
CREATE INDEX "de_xuat_thuong_phat_cccd_giam_doc_duyet_idx" ON "de_xuat_thuong_phat"("cccd_giam_doc_duyet");
CREATE INDEX "de_xuat_thuong_phat_thang_nam_idx" ON "de_xuat_thuong_phat"("thang", "nam");
CREATE INDEX "chi_tiet_de_xuat_thuong_phat_id_de_xuat_idx" ON "chi_tiet_de_xuat_thuong_phat"("id_de_xuat");
CREATE INDEX "chi_tiet_de_xuat_thuong_phat_cccd_nv_idx" ON "chi_tiet_de_xuat_thuong_phat"("cccd_nv");
CREATE INDEX "chi_tiet_de_xuat_thuong_phat_id_muc_tp_idx" ON "chi_tiet_de_xuat_thuong_phat"("id_muc_tp");
CREATE INDEX "chi_tiet_de_xuat_thuong_phat_loai_ap_dung_idx" ON "chi_tiet_de_xuat_thuong_phat"("loai_ap_dung");

ALTER TABLE "de_xuat_thuong_phat" ADD CONSTRAINT "de_xuat_thuong_phat_id_pb_fkey" FOREIGN KEY ("id_pb") REFERENCES "phong_ban"("id_pb") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "de_xuat_thuong_phat" ADD CONSTRAINT "de_xuat_thuong_phat_cccd_truong_phong_lap_fkey" FOREIGN KEY ("cccd_truong_phong_lap") REFERENCES "nhan_vien"("cccd") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "de_xuat_thuong_phat" ADD CONSTRAINT "de_xuat_thuong_phat_cccd_hr_xu_ly_fkey" FOREIGN KEY ("cccd_hr_xu_ly") REFERENCES "nhan_vien"("cccd") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "de_xuat_thuong_phat" ADD CONSTRAINT "de_xuat_thuong_phat_cccd_giam_doc_duyet_fkey" FOREIGN KEY ("cccd_giam_doc_duyet") REFERENCES "nhan_vien"("cccd") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "chi_tiet_de_xuat_thuong_phat" ADD CONSTRAINT "chi_tiet_de_xuat_thuong_phat_id_de_xuat_fkey" FOREIGN KEY ("id_de_xuat") REFERENCES "de_xuat_thuong_phat"("id_de_xuat") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "chi_tiet_de_xuat_thuong_phat" ADD CONSTRAINT "chi_tiet_de_xuat_thuong_phat_cccd_nv_fkey" FOREIGN KEY ("cccd_nv") REFERENCES "nhan_vien"("cccd") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "chi_tiet_de_xuat_thuong_phat" ADD CONSTRAINT "chi_tiet_de_xuat_thuong_phat_id_muc_tp_fkey" FOREIGN KEY ("id_muc_tp") REFERENCES "muc_thuong_phat"("id_muc_tp") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "chi_tiet_de_xuat_thuong_phat" ADD CONSTRAINT "chi_tiet_de_xuat_thuong_phat_id_qd_tp_fkey" FOREIGN KEY ("id_qd_tp") REFERENCES "quyet_dinh_thuong_phat"("id_qd_tp") ON DELETE SET NULL ON UPDATE CASCADE;

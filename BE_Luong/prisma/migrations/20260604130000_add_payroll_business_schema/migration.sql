DROP TABLE IF EXISTS "phieu_luong" CASCADE;
DROP TABLE IF EXISTS "ky_luong" CASCADE;

CREATE TABLE "ky_luong" (
  "id_ky_luong" VARCHAR(10) PRIMARY KEY,
  "thang" INTEGER NOT NULL,
  "nam" INTEGER NOT NULL,
  "ten_ky_luong" VARCHAR(150) NOT NULL,
  "ngay_khoa_luong" DATE NOT NULL,
  "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
  "ly_do_tu_choi" TEXT,
  "cccd_hr_tao" CHAR(12),
  "cccd_nguoi_duyet" CHAR(12),
  "ngay_gui_duyet" TIMESTAMP(3),
  "ngay_duyet" TIMESTAMP(3),
  "ngay_cong_bo" TIMESTAMP(3),
  "ngay_khoa" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "phieu_luong" (
  "id_phieu_luong" VARCHAR(18) PRIMARY KEY,
  "id_ky_luong" VARCHAR(10) NOT NULL,
  "cccd_nv" CHAR(12) NOT NULL,
  "id_pb" VARCHAR(5),
  "id_bang_cong_thang" VARCHAR(18),
  "p1" DECIMAL(15,2) NOT NULL DEFAULT 0,
  "p2" DECIMAL(15,2) NOT NULL DEFAULT 0,
  "p3" DECIMAL(15,2) NOT NULL DEFAULT 0,
  "so_ngay_cong_chuan" DECIMAL(5,2) NOT NULL DEFAULT 0,
  "so_ngay_cong_thuc_te" DECIMAL(5,2) NOT NULL DEFAULT 0,
  "so_gio_ot_thuc_te" DECIMAL(6,2) NOT NULL DEFAULT 0,
  "luong_thoi_gian" DECIMAL(15,2) NOT NULL DEFAULT 0,
  "tong_phu_cap" DECIMAL(15,2) NOT NULL DEFAULT 0,
  "phu_cap_chiu_thue" DECIMAL(15,2) NOT NULL DEFAULT 0,
  "phu_cap_khong_chiu_thue" DECIMAL(15,2) NOT NULL DEFAULT 0,
  "tong_thuong" DECIMAL(15,2) NOT NULL DEFAULT 0,
  "tong_tien_phat" DECIMAL(15,2) NOT NULL DEFAULT 0,
  "tong_tien_ot" DECIMAL(15,2) NOT NULL DEFAULT 0,
  "tien_ot_chiu_thue" DECIMAL(15,2) NOT NULL DEFAULT 0,
  "tong_thu_nhap" DECIMAL(15,2) NOT NULL DEFAULT 0,
  "luong_dong_bao_hiem" DECIMAL(15,2) NOT NULL DEFAULT 0,
  "tong_ty_le_bao_hiem" DECIMAL(6,2) NOT NULL DEFAULT 0,
  "tien_bao_hiem" DECIMAL(15,2) NOT NULL DEFAULT 0,
  "thu_nhap_chiu_thue" DECIMAL(15,2) NOT NULL DEFAULT 0,
  "giam_tru_ban_than" DECIMAL(15,2) NOT NULL DEFAULT 0,
  "so_nguoi_phu_thuoc" INTEGER NOT NULL DEFAULT 0,
  "giam_tru_nguoi_phu_thuoc" DECIMAL(15,2) NOT NULL DEFAULT 0,
  "tong_giam_tru_gia_canh" DECIMAL(15,2) NOT NULL DEFAULT 0,
  "thu_nhap_tinh_thue" DECIMAL(15,2) NOT NULL DEFAULT 0,
  "thue_tncn" DECIMAL(15,2) NOT NULL DEFAULT 0,
  "tong_khau_tru" DECIMAL(15,2) NOT NULL DEFAULT 0,
  "luong_thuc_linh" DECIMAL(15,2) NOT NULL DEFAULT 0,
  "chi_tiet_phu_cap" JSONB,
  "chi_tiet_thuong" JSONB,
  "chi_tiet_khau_tru" JSONB,
  "chi_tiet_bao_hiem" JSONB,
  "chi_tiet_thue" JSONB,
  "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'GENERATED',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX "ky_luong_thang_nam_key" ON "ky_luong"("thang", "nam");
CREATE UNIQUE INDEX "phieu_luong_id_ky_luong_cccd_nv_key" ON "phieu_luong"("id_ky_luong", "cccd_nv");
CREATE INDEX "ky_luong_trang_thai_idx" ON "ky_luong"("trang_thai");
CREATE INDEX "phieu_luong_id_ky_luong_idx" ON "phieu_luong"("id_ky_luong");
CREATE INDEX "phieu_luong_cccd_nv_idx" ON "phieu_luong"("cccd_nv");
CREATE INDEX "phieu_luong_id_pb_idx" ON "phieu_luong"("id_pb");
CREATE INDEX "phieu_luong_trang_thai_idx" ON "phieu_luong"("trang_thai");

ALTER TABLE "ky_luong" ADD CONSTRAINT "ky_luong_cccd_hr_tao_fkey" FOREIGN KEY ("cccd_hr_tao") REFERENCES "nhan_vien"("cccd") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ky_luong" ADD CONSTRAINT "ky_luong_cccd_nguoi_duyet_fkey" FOREIGN KEY ("cccd_nguoi_duyet") REFERENCES "nhan_vien"("cccd") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "phieu_luong" ADD CONSTRAINT "phieu_luong_id_ky_luong_fkey" FOREIGN KEY ("id_ky_luong") REFERENCES "ky_luong"("id_ky_luong") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "phieu_luong" ADD CONSTRAINT "phieu_luong_cccd_nv_fkey" FOREIGN KEY ("cccd_nv") REFERENCES "nhan_vien"("cccd") ON DELETE RESTRICT ON UPDATE CASCADE;

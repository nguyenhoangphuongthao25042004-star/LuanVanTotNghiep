DROP TABLE IF EXISTS "phan_anh_cham_cong" CASCADE;
DROP TABLE IF EXISTS "ngoai_le_cham_cong" CASCADE;
DROP TABLE IF EXISTS "ngay_cham_cong" CASCADE;
DROP TABLE IF EXISTS "chi_tiet_cham_cong" CASCADE;
DROP TABLE IF EXISTS "bang_cham_cong_thang" CASCADE;
DROP TABLE IF EXISTS "doi_tuong_cham_cong" CASCADE;
DROP TABLE IF EXISTS "log_cham_cong" CASCADE;
DROP TABLE IF EXISTS "phan_ca_nhan_vien" CASCADE;
DROP TABLE IF EXISTS "ngay_cong" CASCADE;
DROP TABLE IF EXISTS "don_bo_sung_cong" CASCADE;
DROP TABLE IF EXISTS "don_ot" CASCADE;
DROP TABLE IF EXISTS "bang_cong_thang" CASCADE;
DROP TABLE IF EXISTS "ca_lam_viec" CASCADE;
DROP TABLE IF EXISTS "ky_cong" CASCADE;

CREATE TABLE "ky_cong" (
  "id_ky_cong" VARCHAR(7) PRIMARY KEY,
  "thang" INTEGER NOT NULL,
  "nam" INTEGER NOT NULL,
  "so_ngay_cong_chuan" DECIMAL(5,2) NOT NULL,
  "ngay_chot_cong" INTEGER NOT NULL,
  "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'OPEN',
  "mo_luc" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "dong_luc" TIMESTAMP(3),
  "cccd_hr_tao" CHAR(12),
  "cccd_nguoi_chot" CHAR(12),
  "ghi_chu" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "ca_lam_viec" (
  "ma_ca" VARCHAR(10) PRIMARY KEY,
  "ten_ca" VARCHAR(100) NOT NULL,
  "gio_bat_dau" VARCHAR(5) NOT NULL,
  "gio_ket_thuc" VARCHAR(5) NOT NULL,
  "so_gio_nghi_trua" DECIMAL(5,2) NOT NULL DEFAULT 1,
  "so_gio_chuan" DECIMAL(5,2) NOT NULL DEFAULT 8,
  "so_phut_cho_phep_di_muon" INTEGER NOT NULL DEFAULT 5,
  "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'HOAT_DONG',
  "ghi_chu" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "phan_ca_nhan_vien" (
  "id_phan_ca" VARCHAR(18) PRIMARY KEY,
  "cccd_nv" CHAR(12) NOT NULL,
  "ma_ca" VARCHAR(10) NOT NULL,
  "tu_ngay" DATE NOT NULL,
  "den_ngay" DATE,
  "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'HIEU_LUC',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "id_pb" VARCHAR(5)
);

CREATE TABLE "log_cham_cong" (
  "id_log_cham_cong" VARCHAR(18) PRIMARY KEY,
  "cccd_nv" CHAR(12) NOT NULL,
  "ngay_log" DATE NOT NULL,
  "gio_log" VARCHAR(5) NOT NULL,
  "loai_log" VARCHAR(20) NOT NULL,
  "nguon_cham_cong" VARCHAR(30) NOT NULL,
  "ma_thiet_bi" VARCHAR(50),
  "dia_diem" VARCHAR(150),
  "ghi_chu" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "ngay_cong" (
  "id_ngay_cong" VARCHAR(18) PRIMARY KEY,
  "id_ky_cong" VARCHAR(7) NOT NULL,
  "cccd_nv" CHAR(12) NOT NULL,
  "ma_ca" VARCHAR(10),
  "ngay" DATE NOT NULL,
  "thu" VARCHAR(20),
  "trang_thai" VARCHAR(30) NOT NULL DEFAULT 'CHUA_XU_LY',
  "gio_vao_dau_tien" VARCHAR(5),
  "gio_ra_cuoi_cung" VARCHAR(5),
  "so_gio_thuc_te" DECIMAL(6,2) NOT NULL DEFAULT 0,
  "gia_tri_ngay_cong" DECIMAL(3,1) NOT NULL DEFAULT 0,
  "so_phut_di_muon" INTEGER NOT NULL DEFAULT 0,
  "so_phut_ve_som" INTEGER NOT NULL DEFAULT 0,
  "so_gio_ot_thuc_te" DECIMAL(6,2) NOT NULL DEFAULT 0,
  "ghi_chu" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "don_bo_sung_cong" (
  "id_don_bo_sung_cong" VARCHAR(18) PRIMARY KEY,
  "id_ky_cong" VARCHAR(7) NOT NULL,
  "cccd_nv" CHAR(12) NOT NULL,
  "ngay" DATE NOT NULL,
  "loai_loi" VARCHAR(30) NOT NULL,
  "gio_de_xuat" VARCHAR(5) NOT NULL,
  "ly_do" TEXT NOT NULL,
  "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  "cap_duyet" VARCHAR(30) NOT NULL DEFAULT 'TRUONG_PHONG',
  "phan_hoi" TEXT,
  "cccd_nguoi_duyet" CHAR(12),
  "ngay_duyet" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "don_ot" (
  "id_don_ot" VARCHAR(18) PRIMARY KEY,
  "id_ky_cong" VARCHAR(7) NOT NULL,
  "cccd_nv" CHAR(12) NOT NULL,
  "ngay" DATE NOT NULL,
  "gio_bat_dau" VARCHAR(5) NOT NULL,
  "gio_ket_thuc" VARCHAR(5) NOT NULL,
  "so_gio_dang_ky" DECIMAL(6,2) NOT NULL DEFAULT 0,
  "so_gio_thuc_te" DECIMAL(6,2) NOT NULL DEFAULT 0,
  "ly_do" TEXT,
  "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  "cap_duyet" VARCHAR(30) NOT NULL DEFAULT 'TRUONG_PHONG',
  "phan_hoi" TEXT,
  "cccd_nguoi_duyet" CHAR(12),
  "ngay_duyet" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "bang_cong_thang" (
  "id_bang_cong_thang" VARCHAR(18) PRIMARY KEY,
  "id_ky_cong" VARCHAR(7) NOT NULL,
  "cccd_nv" CHAR(12) NOT NULL,
  "so_ngay_cong_chuan" DECIMAL(5,2) NOT NULL,
  "so_ngay_cong_thuc_te" DECIMAL(5,2) NOT NULL DEFAULT 0,
  "so_ngay_nghi_huong_luong" DECIMAL(5,2) NOT NULL DEFAULT 0,
  "so_ngay_nghi_khong_luong" DECIMAL(5,2) NOT NULL DEFAULT 0,
  "so_ngay_nghi_om" DECIMAL(5,2) NOT NULL DEFAULT 0,
  "so_lan_di_muon" INTEGER NOT NULL DEFAULT 0,
  "tong_phut_di_muon" INTEGER NOT NULL DEFAULT 0,
  "so_lan_ve_som" INTEGER NOT NULL DEFAULT 0,
  "tong_phut_ve_som" INTEGER NOT NULL DEFAULT 0,
  "so_gio_ot_thuc_te" DECIMAL(6,2) NOT NULL DEFAULT 0,
  "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX "ky_cong_thang_nam_key" ON "ky_cong"("thang", "nam");
CREATE UNIQUE INDEX "ngay_cong_cccd_nv_ngay_key" ON "ngay_cong"("cccd_nv", "ngay");
CREATE UNIQUE INDEX "bang_cong_thang_id_ky_cong_cccd_nv_key" ON "bang_cong_thang"("id_ky_cong", "cccd_nv");

CREATE INDEX "ky_cong_trang_thai_idx" ON "ky_cong"("trang_thai");
CREATE INDEX "ca_lam_viec_trang_thai_idx" ON "ca_lam_viec"("trang_thai");
CREATE INDEX "phan_ca_nhan_vien_cccd_nv_idx" ON "phan_ca_nhan_vien"("cccd_nv");
CREATE INDEX "phan_ca_nhan_vien_ma_ca_idx" ON "phan_ca_nhan_vien"("ma_ca");
CREATE INDEX "log_cham_cong_cccd_nv_idx" ON "log_cham_cong"("cccd_nv");
CREATE INDEX "log_cham_cong_ngay_log_idx" ON "log_cham_cong"("ngay_log");
CREATE INDEX "ngay_cong_id_ky_cong_idx" ON "ngay_cong"("id_ky_cong");
CREATE INDEX "don_bo_sung_cong_id_ky_cong_idx" ON "don_bo_sung_cong"("id_ky_cong");
CREATE INDEX "don_ot_id_ky_cong_idx" ON "don_ot"("id_ky_cong");
CREATE INDEX "bang_cong_thang_id_ky_cong_idx" ON "bang_cong_thang"("id_ky_cong");

ALTER TABLE "ky_cong" ADD CONSTRAINT "ky_cong_cccd_hr_tao_fkey" FOREIGN KEY ("cccd_hr_tao") REFERENCES "nhan_vien"("cccd") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ky_cong" ADD CONSTRAINT "ky_cong_cccd_nguoi_chot_fkey" FOREIGN KEY ("cccd_nguoi_chot") REFERENCES "nhan_vien"("cccd") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "phan_ca_nhan_vien" ADD CONSTRAINT "phan_ca_nhan_vien_cccd_nv_fkey" FOREIGN KEY ("cccd_nv") REFERENCES "nhan_vien"("cccd") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "phan_ca_nhan_vien" ADD CONSTRAINT "phan_ca_nhan_vien_ma_ca_fkey" FOREIGN KEY ("ma_ca") REFERENCES "ca_lam_viec"("ma_ca") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "phan_ca_nhan_vien" ADD CONSTRAINT "phan_ca_nhan_vien_id_pb_fkey" FOREIGN KEY ("id_pb") REFERENCES "phong_ban"("id_pb") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "log_cham_cong" ADD CONSTRAINT "log_cham_cong_cccd_nv_fkey" FOREIGN KEY ("cccd_nv") REFERENCES "nhan_vien"("cccd") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ngay_cong" ADD CONSTRAINT "ngay_cong_id_ky_cong_fkey" FOREIGN KEY ("id_ky_cong") REFERENCES "ky_cong"("id_ky_cong") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ngay_cong" ADD CONSTRAINT "ngay_cong_cccd_nv_fkey" FOREIGN KEY ("cccd_nv") REFERENCES "nhan_vien"("cccd") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "don_bo_sung_cong" ADD CONSTRAINT "don_bo_sung_cong_id_ky_cong_fkey" FOREIGN KEY ("id_ky_cong") REFERENCES "ky_cong"("id_ky_cong") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "don_bo_sung_cong" ADD CONSTRAINT "don_bo_sung_cong_cccd_nv_fkey" FOREIGN KEY ("cccd_nv") REFERENCES "nhan_vien"("cccd") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "don_bo_sung_cong" ADD CONSTRAINT "don_bo_sung_cong_cccd_nguoi_duyet_fkey" FOREIGN KEY ("cccd_nguoi_duyet") REFERENCES "nhan_vien"("cccd") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "don_ot" ADD CONSTRAINT "don_ot_id_ky_cong_fkey" FOREIGN KEY ("id_ky_cong") REFERENCES "ky_cong"("id_ky_cong") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "don_ot" ADD CONSTRAINT "don_ot_cccd_nv_fkey" FOREIGN KEY ("cccd_nv") REFERENCES "nhan_vien"("cccd") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "don_ot" ADD CONSTRAINT "don_ot_cccd_nguoi_duyet_fkey" FOREIGN KEY ("cccd_nguoi_duyet") REFERENCES "nhan_vien"("cccd") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "bang_cong_thang" ADD CONSTRAINT "bang_cong_thang_id_ky_cong_fkey" FOREIGN KEY ("id_ky_cong") REFERENCES "ky_cong"("id_ky_cong") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "bang_cong_thang" ADD CONSTRAINT "bang_cong_thang_cccd_nv_fkey" FOREIGN KEY ("cccd_nv") REFERENCES "nhan_vien"("cccd") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TYPE "TrangThaiGanKpiP3" AS ENUM ('DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED', 'EVALUATED');

ALTER TABLE "nhom_chuc_danh"
ADD COLUMN "luong_p3_toi_da" DECIMAL(15,2) NOT NULL DEFAULT 0;

CREATE TABLE "cau_hinh_he_so_p3" (
  "id" VARCHAR(10) NOT NULL,
  "diem_tu" DECIMAL(7,2) NOT NULL,
  "diem_den" DECIMAL(7,2) NOT NULL,
  "he_so" DECIMAL(5,2) NOT NULL,
  "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'AP_DUNG',
  "mo_ta" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "cau_hinh_he_so_p3_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "danh_muc_kpi_p3" (
  "id" VARCHAR(10) NOT NULL,
  "ten_kpi" VARCHAR(150) NOT NULL,
  "don_vi_tinh" VARCHAR(50),
  "mo_ta" TEXT,
  "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'AP_DUNG',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "danh_muc_kpi_p3_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "khung_kpi_p3" (
  "id" VARCHAR(10) NOT NULL,
  "id_pb" VARCHAR(5) NOT NULL,
  "nam" INTEGER NOT NULL,
  "quy" INTEGER NOT NULL,
  "ten_khung" VARCHAR(150) NOT NULL,
  "mo_ta" TEXT,
  "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'AP_DUNG',
  "cccd_hr_tao" CHAR(12),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "khung_kpi_p3_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "chi_tiet_khung_kpi_p3" (
  "id" VARCHAR(12) NOT NULL,
  "id_khung" VARCHAR(10) NOT NULL,
  "id_kpi" VARCHAR(10),
  "ten_kpi_snapshot" VARCHAR(150) NOT NULL,
  "don_vi_tinh_snapshot" VARCHAR(50),
  "trong_so" DECIMAL(5,2) NOT NULL,
  "mo_ta" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "chi_tiet_khung_kpi_p3_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "gan_kpi_p3" (
  "id" VARCHAR(10) NOT NULL,
  "id_khung" VARCHAR(10) NOT NULL,
  "cccd_nv" CHAR(12) NOT NULL,
  "cccd_truong_phong" CHAR(12) NOT NULL,
  "cccd_nguoi_duyet" CHAR(12),
  "id_nhom_chuc_danh_snapshot" VARCHAR(10),
  "thang" INTEGER NOT NULL,
  "nam" INTEGER NOT NULL,
  "tong_diem" DECIMAL(7,2),
  "he_so_kpi" DECIMAL(5,2),
  "luong_p3_toi_da_snapshot" DECIMAL(15,2),
  "luong_p3_thuc_nhan" DECIMAL(15,2),
  "trang_thai" "TrangThaiGanKpiP3" NOT NULL DEFAULT 'DRAFT',
  "submitted_at" TIMESTAMP(3),
  "approved_at" TIMESTAMP(3),
  "evaluated_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "gan_kpi_p3_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "chi_tiet_gan_kpi_p3" (
  "id" VARCHAR(12) NOT NULL,
  "id_gan_kpi" VARCHAR(10) NOT NULL,
  "id_chi_tiet_khung" VARCHAR(12),
  "id_kpi" VARCHAR(10),
  "ten_kpi_snapshot" VARCHAR(150) NOT NULL,
  "don_vi_tinh_snapshot" VARCHAR(50),
  "trong_so_snapshot" DECIMAL(5,2) NOT NULL,
  "diem_target" DECIMAL(12,2) NOT NULL,
  "diem_dat" DECIMAL(12,2),
  "diem_quy_doi" DECIMAL(7,2),
  "ghi_chu" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "chi_tiet_gan_kpi_p3_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "danh_muc_kpi_p3_ten_kpi_key" ON "danh_muc_kpi_p3"("ten_kpi");
CREATE UNIQUE INDEX "khung_kpi_p3_id_pb_nam_quy_key" ON "khung_kpi_p3"("id_pb", "nam", "quy");
CREATE UNIQUE INDEX "chi_tiet_khung_kpi_p3_id_khung_id_kpi_key" ON "chi_tiet_khung_kpi_p3"("id_khung", "id_kpi");
CREATE UNIQUE INDEX "gan_kpi_p3_cccd_nv_thang_nam_key" ON "gan_kpi_p3"("cccd_nv", "thang", "nam");

CREATE INDEX "cau_hinh_he_so_p3_diem_tu_diem_den_idx" ON "cau_hinh_he_so_p3"("diem_tu", "diem_den");
CREATE INDEX "cau_hinh_he_so_p3_trang_thai_idx" ON "cau_hinh_he_so_p3"("trang_thai");
CREATE INDEX "danh_muc_kpi_p3_trang_thai_idx" ON "danh_muc_kpi_p3"("trang_thai");
CREATE INDEX "khung_kpi_p3_id_pb_idx" ON "khung_kpi_p3"("id_pb");
CREATE INDEX "khung_kpi_p3_nam_quy_idx" ON "khung_kpi_p3"("nam", "quy");
CREATE INDEX "khung_kpi_p3_trang_thai_idx" ON "khung_kpi_p3"("trang_thai");
CREATE INDEX "chi_tiet_khung_kpi_p3_id_khung_idx" ON "chi_tiet_khung_kpi_p3"("id_khung");
CREATE INDEX "chi_tiet_khung_kpi_p3_id_kpi_idx" ON "chi_tiet_khung_kpi_p3"("id_kpi");
CREATE INDEX "gan_kpi_p3_id_khung_idx" ON "gan_kpi_p3"("id_khung");
CREATE INDEX "gan_kpi_p3_cccd_truong_phong_idx" ON "gan_kpi_p3"("cccd_truong_phong");
CREATE INDEX "gan_kpi_p3_cccd_nguoi_duyet_idx" ON "gan_kpi_p3"("cccd_nguoi_duyet");
CREATE INDEX "gan_kpi_p3_thang_nam_idx" ON "gan_kpi_p3"("thang", "nam");
CREATE INDEX "gan_kpi_p3_trang_thai_idx" ON "gan_kpi_p3"("trang_thai");
CREATE INDEX "chi_tiet_gan_kpi_p3_id_gan_kpi_idx" ON "chi_tiet_gan_kpi_p3"("id_gan_kpi");
CREATE INDEX "chi_tiet_gan_kpi_p3_id_chi_tiet_khung_idx" ON "chi_tiet_gan_kpi_p3"("id_chi_tiet_khung");
CREATE INDEX "chi_tiet_gan_kpi_p3_id_kpi_idx" ON "chi_tiet_gan_kpi_p3"("id_kpi");

ALTER TABLE "khung_kpi_p3"
ADD CONSTRAINT "khung_kpi_p3_id_pb_fkey" FOREIGN KEY ("id_pb") REFERENCES "phong_ban"("id_pb") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "khung_kpi_p3"
ADD CONSTRAINT "khung_kpi_p3_cccd_hr_tao_fkey" FOREIGN KEY ("cccd_hr_tao") REFERENCES "nhan_vien"("cccd") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "chi_tiet_khung_kpi_p3"
ADD CONSTRAINT "chi_tiet_khung_kpi_p3_id_khung_fkey" FOREIGN KEY ("id_khung") REFERENCES "khung_kpi_p3"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "chi_tiet_khung_kpi_p3"
ADD CONSTRAINT "chi_tiet_khung_kpi_p3_id_kpi_fkey" FOREIGN KEY ("id_kpi") REFERENCES "danh_muc_kpi_p3"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "gan_kpi_p3"
ADD CONSTRAINT "gan_kpi_p3_id_khung_fkey" FOREIGN KEY ("id_khung") REFERENCES "khung_kpi_p3"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "gan_kpi_p3"
ADD CONSTRAINT "gan_kpi_p3_cccd_nv_fkey" FOREIGN KEY ("cccd_nv") REFERENCES "nhan_vien"("cccd") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "gan_kpi_p3"
ADD CONSTRAINT "gan_kpi_p3_cccd_truong_phong_fkey" FOREIGN KEY ("cccd_truong_phong") REFERENCES "nhan_vien"("cccd") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "gan_kpi_p3"
ADD CONSTRAINT "gan_kpi_p3_cccd_nguoi_duyet_fkey" FOREIGN KEY ("cccd_nguoi_duyet") REFERENCES "nhan_vien"("cccd") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "gan_kpi_p3"
ADD CONSTRAINT "gan_kpi_p3_id_nhom_chuc_danh_snapshot_fkey" FOREIGN KEY ("id_nhom_chuc_danh_snapshot") REFERENCES "nhom_chuc_danh"("id_nhom_chuc_danh") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "chi_tiet_gan_kpi_p3"
ADD CONSTRAINT "chi_tiet_gan_kpi_p3_id_gan_kpi_fkey" FOREIGN KEY ("id_gan_kpi") REFERENCES "gan_kpi_p3"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "chi_tiet_gan_kpi_p3"
ADD CONSTRAINT "chi_tiet_gan_kpi_p3_id_chi_tiet_khung_fkey" FOREIGN KEY ("id_chi_tiet_khung") REFERENCES "chi_tiet_khung_kpi_p3"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "chi_tiet_gan_kpi_p3"
ADD CONSTRAINT "chi_tiet_gan_kpi_p3_id_kpi_fkey" FOREIGN KEY ("id_kpi") REFERENCES "danh_muc_kpi_p3"("id") ON DELETE SET NULL ON UPDATE CASCADE;

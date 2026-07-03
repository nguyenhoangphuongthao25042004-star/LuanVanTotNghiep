CREATE TYPE "TrangThaiBangChamCong" AS ENUM ('DRAFT', 'SENT', 'MANAGER_LOCKED', 'HR_LOCKED');
CREATE TYPE "TrangThaiChiTietChamCong" AS ENUM ('PENDING', 'EMPLOYEE_CONFIRMED', 'DISPUTED', 'MANAGER_CONFIRMED', 'HR_LOCKED');
CREATE TYPE "TrangThaiPhanAnhChamCong" AS ENUM ('OPEN', 'RESOLVED', 'REJECTED');

CREATE TABLE "bang_cham_cong_thang" (
  "id" VARCHAR(12) NOT NULL,
  "thang" INTEGER NOT NULL,
  "nam" INTEGER NOT NULL,
  "ten_bang" VARCHAR(150) NOT NULL,
  "trang_thai" "TrangThaiBangChamCong" NOT NULL DEFAULT 'DRAFT',
  "cccd_hr_tao" CHAR(12),
  "sent_at" TIMESTAMP(3),
  "manager_locked_at" TIMESTAMP(3),
  "hr_locked_at" TIMESTAMP(3),
  "ghi_chu" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "bang_cham_cong_thang_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "chi_tiet_cham_cong" (
  "id" VARCHAR(14) NOT NULL,
  "id_bang" VARCHAR(12) NOT NULL,
  "cccd_nv" CHAR(12) NOT NULL,
  "id_pb" VARCHAR(5),
  "thang" INTEGER NOT NULL,
  "nam" INTEGER NOT NULL,
  "so_ngay_cong" DECIMAL(5,2) NOT NULL DEFAULT 0,
  "so_ngay_nghi_phep" DECIMAL(5,2) NOT NULL DEFAULT 0,
  "so_ngay_nghi_khong_phep" DECIMAL(5,2) NOT NULL DEFAULT 0,
  "so_lan_di_muon" INTEGER NOT NULL DEFAULT 0,
  "so_gio_ot" DECIMAL(6,2) NOT NULL DEFAULT 0,
  "trang_thai" "TrangThaiChiTietChamCong" NOT NULL DEFAULT 'PENDING',
  "employee_confirmed_at" TIMESTAMP(3),
  "manager_confirmed_at" TIMESTAMP(3),
  "hr_locked_at" TIMESTAMP(3),
  "ghi_chu" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "chi_tiet_cham_cong_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "phan_anh_cham_cong" (
  "id" VARCHAR(14) NOT NULL,
  "id_bang" VARCHAR(12) NOT NULL,
  "id_chi_tiet" VARCHAR(14) NOT NULL,
  "cccd_nv" CHAR(12) NOT NULL,
  "noi_dung" TEXT NOT NULL,
  "trang_thai" "TrangThaiPhanAnhChamCong" NOT NULL DEFAULT 'OPEN',
  "phan_hoi_truong_phong" TEXT,
  "cccd_truong_phong_xu_ly" CHAR(12),
  "resolved_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "phan_anh_cham_cong_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "bang_cham_cong_thang_thang_nam_key" ON "bang_cham_cong_thang"("thang", "nam");
CREATE INDEX "bang_cham_cong_thang_trang_thai_idx" ON "bang_cham_cong_thang"("trang_thai");
CREATE INDEX "bang_cham_cong_thang_cccd_hr_tao_idx" ON "bang_cham_cong_thang"("cccd_hr_tao");

CREATE UNIQUE INDEX "chi_tiet_cham_cong_cccd_nv_thang_nam_key" ON "chi_tiet_cham_cong"("cccd_nv", "thang", "nam");
CREATE INDEX "chi_tiet_cham_cong_id_bang_idx" ON "chi_tiet_cham_cong"("id_bang");
CREATE INDEX "chi_tiet_cham_cong_id_pb_idx" ON "chi_tiet_cham_cong"("id_pb");
CREATE INDEX "chi_tiet_cham_cong_trang_thai_idx" ON "chi_tiet_cham_cong"("trang_thai");

CREATE INDEX "phan_anh_cham_cong_id_bang_idx" ON "phan_anh_cham_cong"("id_bang");
CREATE INDEX "phan_anh_cham_cong_id_chi_tiet_idx" ON "phan_anh_cham_cong"("id_chi_tiet");
CREATE INDEX "phan_anh_cham_cong_cccd_nv_idx" ON "phan_anh_cham_cong"("cccd_nv");
CREATE INDEX "phan_anh_cham_cong_trang_thai_idx" ON "phan_anh_cham_cong"("trang_thai");

ALTER TABLE "bang_cham_cong_thang"
ADD CONSTRAINT "bang_cham_cong_thang_cccd_hr_tao_fkey"
FOREIGN KEY ("cccd_hr_tao") REFERENCES "nhan_vien"("cccd") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "chi_tiet_cham_cong"
ADD CONSTRAINT "chi_tiet_cham_cong_id_bang_fkey"
FOREIGN KEY ("id_bang") REFERENCES "bang_cham_cong_thang"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "chi_tiet_cham_cong"
ADD CONSTRAINT "chi_tiet_cham_cong_cccd_nv_fkey"
FOREIGN KEY ("cccd_nv") REFERENCES "nhan_vien"("cccd") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "chi_tiet_cham_cong"
ADD CONSTRAINT "chi_tiet_cham_cong_id_pb_fkey"
FOREIGN KEY ("id_pb") REFERENCES "phong_ban"("id_pb") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "phan_anh_cham_cong"
ADD CONSTRAINT "phan_anh_cham_cong_id_bang_fkey"
FOREIGN KEY ("id_bang") REFERENCES "bang_cham_cong_thang"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "phan_anh_cham_cong"
ADD CONSTRAINT "phan_anh_cham_cong_id_chi_tiet_fkey"
FOREIGN KEY ("id_chi_tiet") REFERENCES "chi_tiet_cham_cong"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "phan_anh_cham_cong"
ADD CONSTRAINT "phan_anh_cham_cong_cccd_nv_fkey"
FOREIGN KEY ("cccd_nv") REFERENCES "nhan_vien"("cccd") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "phan_anh_cham_cong"
ADD CONSTRAINT "phan_anh_cham_cong_cccd_truong_phong_xu_ly_fkey"
FOREIGN KEY ("cccd_truong_phong_xu_ly") REFERENCES "nhan_vien"("cccd") ON DELETE SET NULL ON UPDATE CASCADE;

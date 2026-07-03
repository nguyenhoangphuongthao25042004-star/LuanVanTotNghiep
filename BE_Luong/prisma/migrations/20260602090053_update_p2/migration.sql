/*
  Warnings:

  - You are about to drop the column `id_bac_luong` on the `quyet_dinh_luong` table. All the data in the column will be lost.
  - You are about to drop the `bac_luong` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `id_bang_luong_cv` to the `quyet_dinh_luong` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "TrangThaiPhieuDanhGiaP2" AS ENUM ('DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED');

-- DropForeignKey
ALTER TABLE "bac_luong" DROP CONSTRAINT "bac_luong_id_chuc_vu_fkey";

-- DropForeignKey
ALTER TABLE "quyet_dinh_luong" DROP CONSTRAINT "quyet_dinh_luong_id_bac_luong_id_chuc_vu_fkey";

-- AlterTable
ALTER TABLE "chuc_vu" ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "id_nhom_chuc_danh" VARCHAR(10),
ADD COLUMN     "luong_p2_toi_da" DECIMAL(15,2) NOT NULL DEFAULT 0,
ADD COLUMN     "mo_ta" TEXT,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "quyet_dinh_luong" DROP COLUMN "id_bac_luong",
ADD COLUMN     "id_bang_luong_cv" VARCHAR(10) NOT NULL;

-- DropTable
DROP TABLE "bac_luong";

-- CreateTable
CREATE TABLE "nhom_chuc_danh" (
    "id_nhom_chuc_danh" VARCHAR(10) NOT NULL,
    "ten_nhom" VARCHAR(100) NOT NULL,
    "mo_ta" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "nhom_chuc_danh_pkey" PRIMARY KEY ("id_nhom_chuc_danh")
);

-- CreateTable
CREATE TABLE "danh_muc_tieu_chi" (
    "id" VARCHAR(10) NOT NULL,
    "ten_tieu_chi" VARCHAR(150) NOT NULL,
    "mo_ta" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "danh_muc_tieu_chi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cau_hinh_tieu_chi_chuc_vu" (
    "id" VARCHAR(10) NOT NULL,
    "id_chuc_vu" VARCHAR(5) NOT NULL,
    "id_tieu_chi" VARCHAR(10) NOT NULL,
    "trong_so" DECIMAL(5,2) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cau_hinh_tieu_chi_chuc_vu_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "phieu_danh_gia_p2" (
    "id" VARCHAR(10) NOT NULL,
    "cccd_nv" CHAR(12) NOT NULL,
    "cccd_manager" CHAR(12) NOT NULL,
    "ky_danh_gia" VARCHAR(20) NOT NULL,
    "tong_diem_nang_luc" DECIMAL(5,2),
    "ty_le_nang_luc" DECIMAL(5,2),
    "luong_p1_snapshot" DECIMAL(15,2),
    "luong_p2_toi_da_snapshot" DECIMAL(15,2),
    "luong_p2_thuc_nhan" DECIMAL(15,2),
    "trang_thai" "TrangThaiPhieuDanhGiaP2" NOT NULL DEFAULT 'DRAFT',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "phieu_danh_gia_p2_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "chi_tiet_danh_gia_p2" (
    "id" VARCHAR(10) NOT NULL,
    "id_phieu" VARCHAR(10) NOT NULL,
    "id_tieu_chi" VARCHAR(10),
    "ten_tieu_chi_snapshot" VARCHAR(150) NOT NULL,
    "trong_so_snapshot" DECIMAL(5,2) NOT NULL,
    "diem_toi_da_snapshot" INTEGER NOT NULL DEFAULT 10,
    "diem_dat" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "chi_tiet_danh_gia_p2_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "nhom_danh_gia" (
    "id" VARCHAR(10) NOT NULL,
    "ten_nhom" VARCHAR(100) NOT NULL,
    "trong_so" DECIMAL(5,2) NOT NULL,

    CONSTRAINT "nhom_danh_gia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tieu_chi_danh_gia" (
    "id" VARCHAR(10) NOT NULL,
    "ma_tieu_chi" VARCHAR(20) NOT NULL,
    "id_nhom" VARCHAR(10) NOT NULL,
    "noi_dung" TEXT NOT NULL,
    "cap_do" INTEGER NOT NULL,
    "diem" INTEGER NOT NULL,

    CONSTRAINT "tieu_chi_danh_gia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cau_hinh_he_so" (
    "id" VARCHAR(10) NOT NULL,
    "diem_toi_da" INTEGER NOT NULL,
    "he_so_min" DECIMAL(5,2) NOT NULL,
    "he_so_max" DECIMAL(5,2) NOT NULL,
    "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'AP_DUNG',

    CONSTRAINT "cau_hinh_he_so_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cau_hinh_luong" (
    "id" VARCHAR(10) NOT NULL,
    "luong_co_so" DECIMAL(15,2) NOT NULL,
    "bien_do" DECIMAL(5,2) NOT NULL,
    "so_bac" INTEGER NOT NULL,
    "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'AP_DUNG',

    CONSTRAINT "cau_hinh_luong_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cvu_danhgia" (
    "id_cvu_danhgia" VARCHAR(10) NOT NULL,
    "id_chuc_vu" VARCHAR(5) NOT NULL,
    "tong_diem" INTEGER NOT NULL,
    "he_so" DECIMAL(5,2) NOT NULL,
    "luong_chuan" DECIMAL(15,2) NOT NULL,
    "ngay_danh_gia" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'AP_DUNG',

    CONSTRAINT "cvu_danhgia_pkey" PRIMARY KEY ("id_cvu_danhgia")
);

-- CreateTable
CREATE TABLE "cvu_tieu_chi_chi_tiet" (
    "id" VARCHAR(12) NOT NULL,
    "id_cvu_danhgia" VARCHAR(10) NOT NULL,
    "id_tieu_chi_danh_gia" VARCHAR(10) NOT NULL,
    "cap_do_duoc_chon" INTEGER NOT NULL,
    "diem_dat_duoc" INTEGER NOT NULL,

    CONSTRAINT "cvu_tieu_chi_chi_tiet_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bang_luong_chuc_vu" (
    "id_bang_luong_cv" VARCHAR(10) NOT NULL,
    "id_cvu_danhgia" VARCHAR(10) NOT NULL,
    "bac" INTEGER NOT NULL,
    "ty_le" DECIMAL(5,2) NOT NULL,
    "luong" DECIMAL(15,2) NOT NULL,
    "ngay_ap_dung" DATE NOT NULL,
    "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'AP_DUNG',

    CONSTRAINT "bang_luong_chuc_vu_pkey" PRIMARY KEY ("id_bang_luong_cv")
);

-- CreateIndex
CREATE UNIQUE INDEX "nhom_chuc_danh_ten_nhom_key" ON "nhom_chuc_danh"("ten_nhom");

-- CreateIndex
CREATE UNIQUE INDEX "danh_muc_tieu_chi_ten_tieu_chi_key" ON "danh_muc_tieu_chi"("ten_tieu_chi");

-- CreateIndex
CREATE INDEX "cau_hinh_tieu_chi_chuc_vu_id_tieu_chi_idx" ON "cau_hinh_tieu_chi_chuc_vu"("id_tieu_chi");

-- CreateIndex
CREATE UNIQUE INDEX "cau_hinh_tieu_chi_chuc_vu_id_chuc_vu_id_tieu_chi_key" ON "cau_hinh_tieu_chi_chuc_vu"("id_chuc_vu", "id_tieu_chi");

-- CreateIndex
CREATE INDEX "phieu_danh_gia_p2_cccd_manager_idx" ON "phieu_danh_gia_p2"("cccd_manager");

-- CreateIndex
CREATE INDEX "phieu_danh_gia_p2_ky_danh_gia_idx" ON "phieu_danh_gia_p2"("ky_danh_gia");

-- CreateIndex
CREATE INDEX "phieu_danh_gia_p2_trang_thai_idx" ON "phieu_danh_gia_p2"("trang_thai");

-- CreateIndex
CREATE UNIQUE INDEX "phieu_danh_gia_p2_cccd_nv_ky_danh_gia_key" ON "phieu_danh_gia_p2"("cccd_nv", "ky_danh_gia");

-- CreateIndex
CREATE INDEX "chi_tiet_danh_gia_p2_id_phieu_idx" ON "chi_tiet_danh_gia_p2"("id_phieu");

-- CreateIndex
CREATE INDEX "chi_tiet_danh_gia_p2_id_tieu_chi_idx" ON "chi_tiet_danh_gia_p2"("id_tieu_chi");

-- CreateIndex
CREATE UNIQUE INDEX "tieu_chi_danh_gia_ma_tieu_chi_cap_do_key" ON "tieu_chi_danh_gia"("ma_tieu_chi", "cap_do");

-- CreateIndex
CREATE UNIQUE INDEX "cvu_tieu_chi_chi_tiet_id_cvu_danhgia_id_tieu_chi_danh_gia_key" ON "cvu_tieu_chi_chi_tiet"("id_cvu_danhgia", "id_tieu_chi_danh_gia");

-- CreateIndex
CREATE UNIQUE INDEX "bang_luong_chuc_vu_id_cvu_danhgia_bac_key" ON "bang_luong_chuc_vu"("id_cvu_danhgia", "bac");

-- CreateIndex
CREATE INDEX "chuc_vu_id_nhom_chuc_danh_idx" ON "chuc_vu"("id_nhom_chuc_danh");

-- AddForeignKey
ALTER TABLE "chuc_vu" ADD CONSTRAINT "chuc_vu_id_nhom_chuc_danh_fkey" FOREIGN KEY ("id_nhom_chuc_danh") REFERENCES "nhom_chuc_danh"("id_nhom_chuc_danh") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cau_hinh_tieu_chi_chuc_vu" ADD CONSTRAINT "cau_hinh_tieu_chi_chuc_vu_id_chuc_vu_fkey" FOREIGN KEY ("id_chuc_vu") REFERENCES "chuc_vu"("id_chuc_vu") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cau_hinh_tieu_chi_chuc_vu" ADD CONSTRAINT "cau_hinh_tieu_chi_chuc_vu_id_tieu_chi_fkey" FOREIGN KEY ("id_tieu_chi") REFERENCES "danh_muc_tieu_chi"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "phieu_danh_gia_p2" ADD CONSTRAINT "phieu_danh_gia_p2_cccd_nv_fkey" FOREIGN KEY ("cccd_nv") REFERENCES "nhan_vien"("cccd") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "phieu_danh_gia_p2" ADD CONSTRAINT "phieu_danh_gia_p2_cccd_manager_fkey" FOREIGN KEY ("cccd_manager") REFERENCES "nhan_vien"("cccd") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "chi_tiet_danh_gia_p2" ADD CONSTRAINT "chi_tiet_danh_gia_p2_id_phieu_fkey" FOREIGN KEY ("id_phieu") REFERENCES "phieu_danh_gia_p2"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "chi_tiet_danh_gia_p2" ADD CONSTRAINT "chi_tiet_danh_gia_p2_id_tieu_chi_fkey" FOREIGN KEY ("id_tieu_chi") REFERENCES "danh_muc_tieu_chi"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tieu_chi_danh_gia" ADD CONSTRAINT "tieu_chi_danh_gia_id_nhom_fkey" FOREIGN KEY ("id_nhom") REFERENCES "nhom_danh_gia"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cvu_danhgia" ADD CONSTRAINT "cvu_danhgia_id_chuc_vu_fkey" FOREIGN KEY ("id_chuc_vu") REFERENCES "chuc_vu"("id_chuc_vu") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "cvu_tieu_chi_chi_tiet" ADD CONSTRAINT "cvu_tieu_chi_chi_tiet_id_cvu_danhgia_fkey" FOREIGN KEY ("id_cvu_danhgia") REFERENCES "cvu_danhgia"("id_cvu_danhgia") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cvu_tieu_chi_chi_tiet" ADD CONSTRAINT "cvu_tieu_chi_chi_tiet_id_tieu_chi_danh_gia_fkey" FOREIGN KEY ("id_tieu_chi_danh_gia") REFERENCES "tieu_chi_danh_gia"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bang_luong_chuc_vu" ADD CONSTRAINT "bang_luong_chuc_vu_id_cvu_danhgia_fkey" FOREIGN KEY ("id_cvu_danhgia") REFERENCES "cvu_danhgia"("id_cvu_danhgia") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quyet_dinh_luong" ADD CONSTRAINT "quyet_dinh_luong_id_bang_luong_cv_fkey" FOREIGN KEY ("id_bang_luong_cv") REFERENCES "bang_luong_chuc_vu"("id_bang_luong_cv") ON DELETE RESTRICT ON UPDATE CASCADE;

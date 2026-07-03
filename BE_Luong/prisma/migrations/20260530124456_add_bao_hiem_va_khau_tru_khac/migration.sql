/*
  Warnings:

  - You are about to alter the column `phan_tram_thue` on the `bac_thue_tncn` table. The data in that column could be lost. The data in that column will be cast from `Decimal(15,2)` to `Decimal(5,2)`.
  - You are about to drop the column `loai_tinh` on the `loai_khau_tru` table. All the data in the column will be lost.
  - You are about to drop the `khau_tru_nhan_vien` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `muc_khau_tru` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[ma_loai]` on the table `loai_khau_tru` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `updated_at` to the `bac_thue_tncn` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `giam_tru_gia_canh` table without a default value. This is not possible if the table is not empty.
  - Added the required column `ma_loai` to the `loai_khau_tru` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "khau_tru_nhan_vien" DROP CONSTRAINT "khau_tru_nhan_vien_cccd_nv_fkey";

-- DropForeignKey
ALTER TABLE "khau_tru_nhan_vien" DROP CONSTRAINT "khau_tru_nhan_vien_id_muc_khau_tru_fkey";

-- DropForeignKey
ALTER TABLE "muc_khau_tru" DROP CONSTRAINT "muc_khau_tru_id_loai_khau_tru_fkey";

-- AlterTable
ALTER TABLE "bac_thue_tncn" ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "phan_tram_thue" SET DATA TYPE DECIMAL(5,2);

-- AlterTable
ALTER TABLE "giam_tru_gia_canh" ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "lich_su_thue_tncn" ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "loai_khau_tru" DROP COLUMN "loai_tinh",
ADD COLUMN     "ma_loai" VARCHAR(30),
ADD COLUMN     "mo_ta" TEXT,
ALTER COLUMN "trang_thai" SET DEFAULT 'HOAT_DONG';

UPDATE "loai_khau_tru"
SET "ma_loai" = "id_loai_khau_tru"
WHERE "ma_loai" IS NULL;

ALTER TABLE "loai_khau_tru"
ALTER COLUMN "ma_loai" SET NOT NULL;

-- DropTable
DROP TABLE "khau_tru_nhan_vien";

-- DropTable
DROP TABLE "muc_khau_tru";

-- CreateTable
CREATE TABLE "bao_hiem" (
    "id_bao_hiem" VARCHAR(10) NOT NULL,
    "ma_bao_hiem" VARCHAR(20) NOT NULL,
    "ten_bao_hiem" VARCHAR(100) NOT NULL,
    "phan_tram_nld" DECIMAL(5,2) NOT NULL,
    "phan_tram_cong_ty" DECIMAL(5,2) NOT NULL,
    "ngay_ap_dung" DATE NOT NULL,
    "ngay_ket_thuc" DATE,
    "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'AP_DUNG',
    "id_loai_khau_tru" VARCHAR(10) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bao_hiem_pkey" PRIMARY KEY ("id_bao_hiem")
);

-- CreateTable
CREATE TABLE "khau_tru_khac" (
    "id_khau_tru" VARCHAR(10) NOT NULL,
    "ten_khau_tru" VARCHAR(100) NOT NULL,
    "id_loai_khau_tru" VARCHAR(10) NOT NULL,
    "kieu_tinh" VARCHAR(20) NOT NULL,
    "gia_tri" DECIMAL(15,2) NOT NULL,
    "bat_buoc" BOOLEAN NOT NULL DEFAULT false,
    "mo_ta" TEXT,
    "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'AP_DUNG',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "khau_tru_khac_pkey" PRIMARY KEY ("id_khau_tru")
);

-- CreateTable
CREATE TABLE "lich_su_bao_hiem_nv" (
    "id_lich_su_bh" VARCHAR(10) NOT NULL,
    "cccd_nv" CHAR(12) NOT NULL,
    "id_bao_hiem" VARCHAR(10) NOT NULL,
    "thang" INTEGER NOT NULL,
    "nam" INTEGER NOT NULL,
    "so_tien_nld" DECIMAL(15,2) NOT NULL,
    "so_tien_cong_ty" DECIMAL(15,2) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lich_su_bao_hiem_nv_pkey" PRIMARY KEY ("id_lich_su_bh")
);

-- CreateTable
CREATE TABLE "lich_su_khau_tru_khac_nv" (
    "id_lich_su_khau_tru" VARCHAR(10) NOT NULL,
    "cccd_nv" CHAR(12) NOT NULL,
    "id_khau_tru" VARCHAR(10) NOT NULL,
    "thang" INTEGER NOT NULL,
    "nam" INTEGER NOT NULL,
    "so_tien_ap_dung" DECIMAL(15,2) NOT NULL,
    "ghi_chu" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lich_su_khau_tru_khac_nv_pkey" PRIMARY KEY ("id_lich_su_khau_tru")
);

-- CreateIndex
CREATE UNIQUE INDEX "bao_hiem_ma_bao_hiem_key" ON "bao_hiem"("ma_bao_hiem");

-- CreateIndex
CREATE UNIQUE INDEX "loai_khau_tru_ma_loai_key" ON "loai_khau_tru"("ma_loai");

-- AddForeignKey
ALTER TABLE "bao_hiem" ADD CONSTRAINT "bao_hiem_id_loai_khau_tru_fkey" FOREIGN KEY ("id_loai_khau_tru") REFERENCES "loai_khau_tru"("id_loai_khau_tru") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "khau_tru_khac" ADD CONSTRAINT "khau_tru_khac_id_loai_khau_tru_fkey" FOREIGN KEY ("id_loai_khau_tru") REFERENCES "loai_khau_tru"("id_loai_khau_tru") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lich_su_bao_hiem_nv" ADD CONSTRAINT "lich_su_bao_hiem_nv_cccd_nv_fkey" FOREIGN KEY ("cccd_nv") REFERENCES "nhan_vien"("cccd") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lich_su_bao_hiem_nv" ADD CONSTRAINT "lich_su_bao_hiem_nv_id_bao_hiem_fkey" FOREIGN KEY ("id_bao_hiem") REFERENCES "bao_hiem"("id_bao_hiem") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lich_su_khau_tru_khac_nv" ADD CONSTRAINT "lich_su_khau_tru_khac_nv_cccd_nv_fkey" FOREIGN KEY ("cccd_nv") REFERENCES "nhan_vien"("cccd") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lich_su_khau_tru_khac_nv" ADD CONSTRAINT "lich_su_khau_tru_khac_nv_id_khau_tru_fkey" FOREIGN KEY ("id_khau_tru") REFERENCES "khau_tru_khac"("id_khau_tru") ON DELETE RESTRICT ON UPDATE CASCADE;

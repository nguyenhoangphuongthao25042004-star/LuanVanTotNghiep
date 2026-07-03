/*
  Warnings:

  - You are about to drop the column `ma_doi_tuong_nghi` on the `don_nghi_phep` table. All the data in the column will be lost.
  - You are about to drop the column `ma_doi_tuong` on the `nv_doi_tuong` table. All the data in the column will be lost.
  - You are about to drop the column `ten_doi_tuong` on the `nv_doi_tuong` table. All the data in the column will be lost.
  - Added the required column `id_doi_tuong_nghi` to the `nv_doi_tuong` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "nv_doi_tuong_cccd_nv_ma_doi_tuong_trang_thai_idx";

-- DropIndex
DROP INDEX "nv_doi_tuong_ma_doi_tuong_idx";

-- AlterTable
ALTER TABLE "chinh_sach_nghi_phep" ADD COLUMN     "id_doi_tuong_nghi" VARCHAR(10);

-- AlterTable
ALTER TABLE "don_nghi_phep" DROP COLUMN "ma_doi_tuong_nghi",
ADD COLUMN     "id_doi_tuong_nghi" VARCHAR(10);

-- AlterTable
ALTER TABLE "ngay_nghi_le" ADD COLUMN     "ngay_bat_dau" DATE,
ADD COLUMN     "ngay_ket_thuc" DATE,
ADD COLUMN     "so_ngay" DECIMAL(5,2) NOT NULL DEFAULT 1;

-- AlterTable
ALTER TABLE "nv_doi_tuong" DROP COLUMN "ma_doi_tuong",
DROP COLUMN "ten_doi_tuong",
ADD COLUMN     "id_doi_tuong_nghi" VARCHAR(10) NOT NULL;

-- CreateTable
CREATE TABLE "doi_tuong_nghi_phep" (
    "id_doi_tuong_nghi" VARCHAR(10) NOT NULL,
    "id_loai_nghi" VARCHAR(10) NOT NULL,
    "ma_doi_tuong" VARCHAR(30) NOT NULL,
    "ten_doi_tuong" VARCHAR(100) NOT NULL,
    "mo_ta" TEXT,
    "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'HOAT_DONG',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "doi_tuong_nghi_phep_pkey" PRIMARY KEY ("id_doi_tuong_nghi")
);

-- CreateIndex
CREATE UNIQUE INDEX "doi_tuong_nghi_phep_ma_doi_tuong_key" ON "doi_tuong_nghi_phep"("ma_doi_tuong");

-- CreateIndex
CREATE INDEX "doi_tuong_nghi_phep_id_loai_nghi_idx" ON "doi_tuong_nghi_phep"("id_loai_nghi");

-- CreateIndex
CREATE INDEX "doi_tuong_nghi_phep_trang_thai_idx" ON "doi_tuong_nghi_phep"("trang_thai");

-- CreateIndex
CREATE INDEX "don_nghi_phep_id_doi_tuong_nghi_idx" ON "don_nghi_phep"("id_doi_tuong_nghi");

-- CreateIndex
CREATE INDEX "nv_doi_tuong_id_doi_tuong_nghi_idx" ON "nv_doi_tuong"("id_doi_tuong_nghi");

-- CreateIndex
CREATE INDEX "nv_doi_tuong_cccd_nv_id_doi_tuong_nghi_trang_thai_idx" ON "nv_doi_tuong"("cccd_nv", "id_doi_tuong_nghi", "trang_thai");

-- AddForeignKey
ALTER TABLE "doi_tuong_nghi_phep" ADD CONSTRAINT "doi_tuong_nghi_phep_id_loai_nghi_fkey" FOREIGN KEY ("id_loai_nghi") REFERENCES "loai_nghi_phep"("id_loai_nghi") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "chinh_sach_nghi_phep" ADD CONSTRAINT "chinh_sach_nghi_phep_id_doi_tuong_nghi_fkey" FOREIGN KEY ("id_doi_tuong_nghi") REFERENCES "doi_tuong_nghi_phep"("id_doi_tuong_nghi") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nv_doi_tuong" ADD CONSTRAINT "nv_doi_tuong_id_doi_tuong_nghi_fkey" FOREIGN KEY ("id_doi_tuong_nghi") REFERENCES "doi_tuong_nghi_phep"("id_doi_tuong_nghi") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "don_nghi_phep" ADD CONSTRAINT "don_nghi_phep_id_doi_tuong_nghi_fkey" FOREIGN KEY ("id_doi_tuong_nghi") REFERENCES "doi_tuong_nghi_phep"("id_doi_tuong_nghi") ON DELETE SET NULL ON UPDATE CASCADE;

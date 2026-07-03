/*
  Warnings:

  - You are about to drop the column `created_at` on the `loai_phu_cap` table. All the data in the column will be lost.
  - You are about to drop the column `updated_at` on the `loai_phu_cap` table. All the data in the column will be lost.
  - You are about to drop the column `created_at` on the `phu_cap` table. All the data in the column will be lost.
  - You are about to drop the column `updated_at` on the `phu_cap` table. All the data in the column will be lost.
  - You are about to drop the `doi_tuong_ap_dung` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `pham_vi_ap_dung` to the `phu_cap` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "doi_tuong_ap_dung" DROP CONSTRAINT "doi_tuong_ap_dung_cccd_nv_fkey";

-- DropForeignKey
ALTER TABLE "doi_tuong_ap_dung" DROP CONSTRAINT "doi_tuong_ap_dung_id_chuc_vu_fkey";

-- DropForeignKey
ALTER TABLE "doi_tuong_ap_dung" DROP CONSTRAINT "doi_tuong_ap_dung_id_pban_fkey";

-- DropForeignKey
ALTER TABLE "phu_cap" DROP CONSTRAINT "phu_cap_id_doi_tuong_fkey";

-- AlterTable
ALTER TABLE "loai_phu_cap" DROP COLUMN "created_at",
DROP COLUMN "updated_at";

-- AlterTable
ALTER TABLE "phu_cap" DROP COLUMN "created_at",
DROP COLUMN "updated_at",
ADD COLUMN     "id_chuc_vu" VARCHAR(5),
ADD COLUMN     "id_pban" VARCHAR(5),
ADD COLUMN     "pham_vi_ap_dung" VARCHAR(30) NOT NULL,
ALTER COLUMN "id_doi_tuong" DROP NOT NULL;

-- DropTable
DROP TABLE "doi_tuong_ap_dung";

-- CreateTable
CREATE TABLE "doi_tuong_phu_cap" (
    "id_doi_tuong" VARCHAR(10) NOT NULL,
    "ten_doi_tuong" VARCHAR(100) NOT NULL,
    "mo_ta" TEXT,
    "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'HOAT_DONG',

    CONSTRAINT "doi_tuong_phu_cap_pkey" PRIMARY KEY ("id_doi_tuong")
);

-- AddForeignKey
ALTER TABLE "phu_cap" ADD CONSTRAINT "phu_cap_id_pban_fkey" FOREIGN KEY ("id_pban") REFERENCES "phong_ban"("id_pb") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "phu_cap" ADD CONSTRAINT "phu_cap_id_chuc_vu_fkey" FOREIGN KEY ("id_chuc_vu") REFERENCES "chuc_vu"("id_chuc_vu") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "phu_cap" ADD CONSTRAINT "phu_cap_id_doi_tuong_fkey" FOREIGN KEY ("id_doi_tuong") REFERENCES "doi_tuong_phu_cap"("id_doi_tuong") ON DELETE SET NULL ON UPDATE CASCADE;

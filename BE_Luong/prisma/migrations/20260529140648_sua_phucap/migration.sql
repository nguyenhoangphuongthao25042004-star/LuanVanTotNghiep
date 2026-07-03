/*
  Warnings:

  - You are about to drop the column `ten_doi_tuong` on the `doi_tuong_ap_dung` table. All the data in the column will be lost.
  - You are about to alter the column `kieu_tinh` on the `phu_cap` table. The data in that column could be lost. The data in that column will be cast from `VarChar(30)` to `VarChar(20)`.
  - You are about to drop the `lich_su_phu_cap` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `muc_phu_cap` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `phu_cap_chuc_vu` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `phu_cap_doi_tuong` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `phu_cap_nhan_vien` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `phu_cap_phong_ban` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `loai_doi_tuong` to the `doi_tuong_ap_dung` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `doi_tuong_ap_dung` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `loai_phu_cap` table without a default value. This is not possible if the table is not empty.
  - Added the required column `gia_tri` to the `phu_cap` table without a default value. This is not possible if the table is not empty.
  - Added the required column `id_doi_tuong` to the `phu_cap` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "lich_su_phu_cap" DROP CONSTRAINT "lich_su_phu_cap_id_phu_cap_fkey";

-- DropForeignKey
ALTER TABLE "muc_phu_cap" DROP CONSTRAINT "muc_phu_cap_id_phu_cap_fkey";

-- DropForeignKey
ALTER TABLE "phu_cap_chuc_vu" DROP CONSTRAINT "phu_cap_chuc_vu_id_chuc_vu_fkey";

-- DropForeignKey
ALTER TABLE "phu_cap_chuc_vu" DROP CONSTRAINT "phu_cap_chuc_vu_id_phu_cap_fkey";

-- DropForeignKey
ALTER TABLE "phu_cap_doi_tuong" DROP CONSTRAINT "phu_cap_doi_tuong_id_doi_tuong_fkey";

-- DropForeignKey
ALTER TABLE "phu_cap_doi_tuong" DROP CONSTRAINT "phu_cap_doi_tuong_id_phu_cap_fkey";

-- DropForeignKey
ALTER TABLE "phu_cap_nhan_vien" DROP CONSTRAINT "phu_cap_nhan_vien_cccd_nv_fkey";

-- DropForeignKey
ALTER TABLE "phu_cap_nhan_vien" DROP CONSTRAINT "phu_cap_nhan_vien_id_phu_cap_fkey";

-- DropForeignKey
ALTER TABLE "phu_cap_phong_ban" DROP CONSTRAINT "phu_cap_phong_ban_id_pban_fkey";

-- DropForeignKey
ALTER TABLE "phu_cap_phong_ban" DROP CONSTRAINT "phu_cap_phong_ban_id_phu_cap_fkey";

-- AlterTable
ALTER TABLE "doi_tuong_ap_dung" DROP COLUMN "ten_doi_tuong",
ADD COLUMN     "cccd_nv" CHAR(12),
ADD COLUMN     "id_chuc_vu" VARCHAR(5),
ADD COLUMN     "id_pban" VARCHAR(5),
ADD COLUMN     "loai_doi_tuong" VARCHAR(30) NOT NULL,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "loai_phu_cap" ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "phu_cap" ADD COLUMN     "gia_tri" DECIMAL(15,2) NOT NULL,
ADD COLUMN     "id_doi_tuong" VARCHAR(10) NOT NULL,
ALTER COLUMN "kieu_tinh" SET DATA TYPE VARCHAR(20);

-- DropTable
DROP TABLE "lich_su_phu_cap";

-- DropTable
DROP TABLE "muc_phu_cap";

-- DropTable
DROP TABLE "phu_cap_chuc_vu";

-- DropTable
DROP TABLE "phu_cap_doi_tuong";

-- DropTable
DROP TABLE "phu_cap_nhan_vien";

-- DropTable
DROP TABLE "phu_cap_phong_ban";

-- AddForeignKey
ALTER TABLE "doi_tuong_ap_dung" ADD CONSTRAINT "doi_tuong_ap_dung_cccd_nv_fkey" FOREIGN KEY ("cccd_nv") REFERENCES "nhan_vien"("cccd") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "doi_tuong_ap_dung" ADD CONSTRAINT "doi_tuong_ap_dung_id_pban_fkey" FOREIGN KEY ("id_pban") REFERENCES "phong_ban"("id_pb") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "doi_tuong_ap_dung" ADD CONSTRAINT "doi_tuong_ap_dung_id_chuc_vu_fkey" FOREIGN KEY ("id_chuc_vu") REFERENCES "chuc_vu"("id_chuc_vu") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "phu_cap" ADD CONSTRAINT "phu_cap_id_doi_tuong_fkey" FOREIGN KEY ("id_doi_tuong") REFERENCES "doi_tuong_ap_dung"("id_doi_tuong") ON DELETE RESTRICT ON UPDATE CASCADE;

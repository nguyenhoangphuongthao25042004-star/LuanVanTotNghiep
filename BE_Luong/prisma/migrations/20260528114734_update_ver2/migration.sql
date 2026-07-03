/*
  Warnings:

  - You are about to drop the column `ngay_ap_dung` on the `chuc_vu` table. All the data in the column will be lost.
  - You are about to drop the column `trang_thai` on the `chuc_vu` table. All the data in the column will be lost.
  - You are about to drop the column `trang_thai` on the `muc_khau_tru` table. All the data in the column will be lost.
  - You are about to drop the column `id_muc_phu_cap` on the `phu_cap_chuc_vu` table. All the data in the column will be lost.
  - You are about to drop the column `id_muc_phu_cap` on the `phu_cap_nhan_vien` table. All the data in the column will be lost.
  - You are about to drop the column `id_muc_phu_cap` on the `phu_cap_phong_ban` table. All the data in the column will be lost.
  - Added the required column `id_phu_cap` to the `phu_cap_chuc_vu` table without a default value. This is not possible if the table is not empty.
  - Added the required column `id_phu_cap` to the `phu_cap_nhan_vien` table without a default value. This is not possible if the table is not empty.
  - Added the required column `id_phu_cap` to the `phu_cap_phong_ban` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "phu_cap_chuc_vu" DROP CONSTRAINT "phu_cap_chuc_vu_id_muc_phu_cap_fkey";

-- DropForeignKey
ALTER TABLE "phu_cap_nhan_vien" DROP CONSTRAINT "phu_cap_nhan_vien_id_muc_phu_cap_fkey";

-- DropForeignKey
ALTER TABLE "phu_cap_phong_ban" DROP CONSTRAINT "phu_cap_phong_ban_id_muc_phu_cap_fkey";

-- AlterTable
ALTER TABLE "chuc_vu" DROP COLUMN "ngay_ap_dung",
DROP COLUMN "trang_thai";

-- AlterTable
ALTER TABLE "loai_khau_tru" ADD COLUMN     "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'AP_DUNG';

-- AlterTable
ALTER TABLE "muc_khau_tru" DROP COLUMN "trang_thai";

-- AlterTable
ALTER TABLE "phu_cap" ADD COLUMN     "trang_thai" VARCHAR(20) DEFAULT 'AP_DUNG';

-- AlterTable
ALTER TABLE "phu_cap_chuc_vu" DROP COLUMN "id_muc_phu_cap",
ADD COLUMN     "id_phu_cap" VARCHAR(10) NOT NULL;

-- AlterTable
ALTER TABLE "phu_cap_nhan_vien" DROP COLUMN "id_muc_phu_cap",
ADD COLUMN     "id_phu_cap" VARCHAR(10) NOT NULL;

-- AlterTable
ALTER TABLE "phu_cap_phong_ban" DROP COLUMN "id_muc_phu_cap",
ADD COLUMN     "id_phu_cap" VARCHAR(10) NOT NULL;

-- AlterTable
ALTER TABLE "quyet_dinh_luong" ADD COLUMN     "trang_thai" VARCHAR(20) DEFAULT 'HIEU_LUC';

-- AddForeignKey
ALTER TABLE "phu_cap_nhan_vien" ADD CONSTRAINT "phu_cap_nhan_vien_id_phu_cap_fkey" FOREIGN KEY ("id_phu_cap") REFERENCES "phu_cap"("id_pc") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "phu_cap_phong_ban" ADD CONSTRAINT "phu_cap_phong_ban_id_phu_cap_fkey" FOREIGN KEY ("id_phu_cap") REFERENCES "phu_cap"("id_pc") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "phu_cap_chuc_vu" ADD CONSTRAINT "phu_cap_chuc_vu_id_phu_cap_fkey" FOREIGN KEY ("id_phu_cap") REFERENCES "phu_cap"("id_pc") ON DELETE RESTRICT ON UPDATE CASCADE;

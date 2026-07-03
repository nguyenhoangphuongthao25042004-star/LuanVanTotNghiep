/*
  Warnings:

  - Added the required column `updated_at` to the `phu_cap` table without a default value. This is not possible if the table is not empty.
  - Made the column `trang_thai` on table `phu_cap` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "chuc_vu" ADD COLUMN     "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'hoat_dong';

-- AlterTable
ALTER TABLE "loai_phu_cap" ADD COLUMN     "mo_ta" TEXT,
ADD COLUMN     "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'HOAT_DONG';

-- AlterTable
ALTER TABLE "muc_phu_cap" ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "phu_cap" ADD COLUMN     "chu_ky_chi_tra" VARCHAR(20),
ADD COLUMN     "co_tinh_thue" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "mo_ta" TEXT,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL,
ALTER COLUMN "trang_thai" SET NOT NULL;

-- AlterTable
ALTER TABLE "phu_cap_chuc_vu" ADD COLUMN     "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'AP_DUNG';

-- AlterTable
ALTER TABLE "phu_cap_nhan_vien" ADD COLUMN     "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'AP_DUNG';

-- AlterTable
ALTER TABLE "phu_cap_phong_ban" ADD COLUMN     "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'AP_DUNG';

-- CreateTable
CREATE TABLE "doi_tuong_ap_dung" (
    "id_doi_tuong" VARCHAR(10) NOT NULL,
    "ten_doi_tuong" VARCHAR(100) NOT NULL,
    "mo_ta" TEXT,
    "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'HOAT_DONG',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "doi_tuong_ap_dung_pkey" PRIMARY KEY ("id_doi_tuong")
);

-- CreateTable
CREATE TABLE "phu_cap_doi_tuong" (
    "id_pc_doi_tuong" VARCHAR(10) NOT NULL,
    "id_phu_cap" VARCHAR(10) NOT NULL,
    "id_doi_tuong" VARCHAR(10) NOT NULL,
    "ngay_bat_dau" DATE NOT NULL,
    "ngay_ket_thuc" DATE,
    "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'AP_DUNG',

    CONSTRAINT "phu_cap_doi_tuong_pkey" PRIMARY KEY ("id_pc_doi_tuong")
);

-- CreateTable
CREATE TABLE "lich_su_phu_cap" (
    "id_lich_su" VARCHAR(10) NOT NULL,
    "id_phu_cap" VARCHAR(10) NOT NULL,
    "hanh_dong" VARCHAR(50) NOT NULL,
    "gia_tri_cu" DECIMAL(15,2),
    "gia_tri_moi" DECIMAL(15,2),
    "nguoi_thuc_hien" VARCHAR(100),
    "ghi_chu" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lich_su_phu_cap_pkey" PRIMARY KEY ("id_lich_su")
);

-- AddForeignKey
ALTER TABLE "phu_cap_doi_tuong" ADD CONSTRAINT "phu_cap_doi_tuong_id_phu_cap_fkey" FOREIGN KEY ("id_phu_cap") REFERENCES "phu_cap"("id_pc") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "phu_cap_doi_tuong" ADD CONSTRAINT "phu_cap_doi_tuong_id_doi_tuong_fkey" FOREIGN KEY ("id_doi_tuong") REFERENCES "doi_tuong_ap_dung"("id_doi_tuong") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lich_su_phu_cap" ADD CONSTRAINT "lich_su_phu_cap_id_phu_cap_fkey" FOREIGN KEY ("id_phu_cap") REFERENCES "phu_cap"("id_pc") ON DELETE RESTRICT ON UPDATE CASCADE;

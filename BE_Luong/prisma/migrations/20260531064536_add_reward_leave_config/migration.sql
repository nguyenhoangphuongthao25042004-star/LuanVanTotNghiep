-- AlterTable
ALTER TABLE "loai_thuong_phat" ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "mo_ta" TEXT,
ADD COLUMN     "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'HOAT_DONG',
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "muc_thuong_phat" ADD COLUMN     "co_tinh_thue" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "mo_ta" TEXT,
ADD COLUMN     "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'AP_DUNG',
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateTable
CREATE TABLE "loai_nghi_phep" (
    "id_loai_nghi" VARCHAR(10) NOT NULL,
    "ten_loai" VARCHAR(100) NOT NULL,
    "ma_loai" VARCHAR(30) NOT NULL,
    "huong_luong" BOOLEAN NOT NULL DEFAULT true,
    "mo_ta" TEXT,
    "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'HOAT_DONG',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "loai_nghi_phep_pkey" PRIMARY KEY ("id_loai_nghi")
);

-- CreateTable
CREATE TABLE "chinh_sach_nghi_phep" (
    "id_chinh_sach" VARCHAR(10) NOT NULL,
    "id_loai_nghi" VARCHAR(10) NOT NULL,
    "nam" INTEGER NOT NULL,
    "doi_tuong_ap_dung" VARCHAR(30) NOT NULL,
    "gia_tri_doi_tuong" VARCHAR(30),
    "so_ngay" DECIMAL(5,2) NOT NULL,
    "ngay_ap_dung" DATE NOT NULL,
    "ngay_ket_thuc" DATE,
    "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'AP_DUNG',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "chinh_sach_nghi_phep_pkey" PRIMARY KEY ("id_chinh_sach")
);

-- CreateTable
CREATE TABLE "han_muc_nghi_phep_nv" (
    "id_han_muc" VARCHAR(10) NOT NULL,
    "cccd_nv" CHAR(12) NOT NULL,
    "id_loai_nghi" VARCHAR(10) NOT NULL,
    "nam" INTEGER NOT NULL,
    "so_ngay_duoc_nghi" DECIMAL(5,2) NOT NULL,
    "so_ngay_da_nghi" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "so_ngay_con_lai" DECIMAL(5,2) NOT NULL,
    "ghi_chu" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "han_muc_nghi_phep_nv_pkey" PRIMARY KEY ("id_han_muc")
);

-- CreateTable
CREATE TABLE "ngay_nghi_le" (
    "id_ngay_nghi" VARCHAR(10) NOT NULL,
    "ten_ngay_nghi" VARCHAR(100) NOT NULL,
    "ngay" DATE NOT NULL,
    "nam" INTEGER NOT NULL,
    "huong_luong" BOOLEAN NOT NULL DEFAULT true,
    "mo_ta" TEXT,
    "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'HOAT_DONG',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ngay_nghi_le_pkey" PRIMARY KEY ("id_ngay_nghi")
);

-- CreateIndex
CREATE UNIQUE INDEX "loai_nghi_phep_ma_loai_key" ON "loai_nghi_phep"("ma_loai");

-- CreateIndex
CREATE UNIQUE INDEX "chinh_sach_nghi_phep_id_loai_nghi_nam_doi_tuong_ap_dung_gia_key" ON "chinh_sach_nghi_phep"("id_loai_nghi", "nam", "doi_tuong_ap_dung", "gia_tri_doi_tuong");

-- CreateIndex
CREATE UNIQUE INDEX "han_muc_nghi_phep_nv_cccd_nv_id_loai_nghi_nam_key" ON "han_muc_nghi_phep_nv"("cccd_nv", "id_loai_nghi", "nam");

-- AddForeignKey
ALTER TABLE "chinh_sach_nghi_phep" ADD CONSTRAINT "chinh_sach_nghi_phep_id_loai_nghi_fkey" FOREIGN KEY ("id_loai_nghi") REFERENCES "loai_nghi_phep"("id_loai_nghi") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "han_muc_nghi_phep_nv" ADD CONSTRAINT "han_muc_nghi_phep_nv_cccd_nv_fkey" FOREIGN KEY ("cccd_nv") REFERENCES "nhan_vien"("cccd") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "han_muc_nghi_phep_nv" ADD CONSTRAINT "han_muc_nghi_phep_nv_id_loai_nghi_fkey" FOREIGN KEY ("id_loai_nghi") REFERENCES "loai_nghi_phep"("id_loai_nghi") ON DELETE RESTRICT ON UPDATE CASCADE;

-- CreateTable
CREATE TABLE "nv_doi_tuong" (
    "id_nv_doi_tuong" VARCHAR(10) NOT NULL,
    "cccd_nv" CHAR(12) NOT NULL,
    "ma_doi_tuong" VARCHAR(30) NOT NULL,
    "ten_doi_tuong" VARCHAR(100) NOT NULL,
    "id_chinh_sach" VARCHAR(10),
    "id_don_nghi" VARCHAR(10),
    "ngay_bat_dau" DATE NOT NULL,
    "ngay_ket_thuc" DATE,
    "ghi_chu" TEXT,
    "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'HIEU_LUC',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "nv_doi_tuong_pkey" PRIMARY KEY ("id_nv_doi_tuong")
);

-- CreateTable
CREATE TABLE "don_nghi_phep" (
    "id_don_nghi" VARCHAR(10) NOT NULL,
    "cccd_nv" CHAR(12) NOT NULL,
    "id_loai_nghi" VARCHAR(10) NOT NULL,
    "id_chinh_sach" VARCHAR(10),
    "id_han_muc" VARCHAR(10),
    "ma_doi_tuong_nghi" VARCHAR(30),
    "tu_ngay" DATE NOT NULL,
    "den_ngay" DATE NOT NULL,
    "so_ngay_yeu_cau" DECIMAL(5,2) NOT NULL,
    "so_ngay_duyet" DECIMAL(5,2),
    "ly_do" TEXT,
    "nguoi_duyet" CHAR(12),
    "ngay_duyet" DATE,
    "ghi_chu_duyet" TEXT,
    "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'CHO_DUYET',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "don_nghi_phep_pkey" PRIMARY KEY ("id_don_nghi")
);

-- CreateIndex
CREATE UNIQUE INDEX "nv_doi_tuong_id_don_nghi_key" ON "nv_doi_tuong"("id_don_nghi");

-- CreateIndex
CREATE INDEX "nv_doi_tuong_cccd_nv_idx" ON "nv_doi_tuong"("cccd_nv");

-- CreateIndex
CREATE INDEX "nv_doi_tuong_ma_doi_tuong_idx" ON "nv_doi_tuong"("ma_doi_tuong");

-- CreateIndex
CREATE INDEX "nv_doi_tuong_trang_thai_idx" ON "nv_doi_tuong"("trang_thai");

-- CreateIndex
CREATE INDEX "nv_doi_tuong_cccd_nv_ma_doi_tuong_trang_thai_idx" ON "nv_doi_tuong"("cccd_nv", "ma_doi_tuong", "trang_thai");

-- CreateIndex
CREATE INDEX "don_nghi_phep_cccd_nv_idx" ON "don_nghi_phep"("cccd_nv");

-- CreateIndex
CREATE INDEX "don_nghi_phep_id_loai_nghi_idx" ON "don_nghi_phep"("id_loai_nghi");

-- CreateIndex
CREATE INDEX "don_nghi_phep_trang_thai_idx" ON "don_nghi_phep"("trang_thai");

-- CreateIndex
CREATE INDEX "don_nghi_phep_cccd_nv_trang_thai_idx" ON "don_nghi_phep"("cccd_nv", "trang_thai");

-- CreateIndex
CREATE INDEX "don_nghi_phep_tu_ngay_den_ngay_idx" ON "don_nghi_phep"("tu_ngay", "den_ngay");

-- AddForeignKey
ALTER TABLE "nv_doi_tuong" ADD CONSTRAINT "nv_doi_tuong_cccd_nv_fkey" FOREIGN KEY ("cccd_nv") REFERENCES "nhan_vien"("cccd") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nv_doi_tuong" ADD CONSTRAINT "nv_doi_tuong_id_chinh_sach_fkey" FOREIGN KEY ("id_chinh_sach") REFERENCES "chinh_sach_nghi_phep"("id_chinh_sach") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nv_doi_tuong" ADD CONSTRAINT "nv_doi_tuong_id_don_nghi_fkey" FOREIGN KEY ("id_don_nghi") REFERENCES "don_nghi_phep"("id_don_nghi") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "don_nghi_phep" ADD CONSTRAINT "don_nghi_phep_cccd_nv_fkey" FOREIGN KEY ("cccd_nv") REFERENCES "nhan_vien"("cccd") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "don_nghi_phep" ADD CONSTRAINT "don_nghi_phep_nguoi_duyet_fkey" FOREIGN KEY ("nguoi_duyet") REFERENCES "nhan_vien"("cccd") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "don_nghi_phep" ADD CONSTRAINT "don_nghi_phep_id_loai_nghi_fkey" FOREIGN KEY ("id_loai_nghi") REFERENCES "loai_nghi_phep"("id_loai_nghi") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "don_nghi_phep" ADD CONSTRAINT "don_nghi_phep_id_chinh_sach_fkey" FOREIGN KEY ("id_chinh_sach") REFERENCES "chinh_sach_nghi_phep"("id_chinh_sach") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "don_nghi_phep" ADD CONSTRAINT "don_nghi_phep_id_han_muc_fkey" FOREIGN KEY ("id_han_muc") REFERENCES "han_muc_nghi_phep_nv"("id_han_muc") ON DELETE SET NULL ON UPDATE CASCADE;

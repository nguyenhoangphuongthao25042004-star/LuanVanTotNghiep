CREATE TABLE "quyet_dinh_nhan_su_ngoai_he_thong" (
  "id" VARCHAR(20) NOT NULL,
  "so_quyet_dinh" VARCHAR(50) NOT NULL,
  "cccd_nv" CHAR(12) NOT NULL,
  "loai_quyet_dinh" VARCHAR(50) NOT NULL,
  "gia_tri_truoc" TEXT,
  "gia_tri_sau" TEXT NOT NULL,
  "ngay_hieu_luc" DATE NOT NULL,
  "ly_do" TEXT,
  "trang_thai" VARCHAR(30) NOT NULL DEFAULT 'CHO_HIEU_LUC',
  "cccd_hr_ghi_nhan" CHAR(12),
  "applied_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "quyet_dinh_nhan_su_ngoai_he_thong_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "quyet_dinh_nhan_su_ngoai_he_thong_so_quyet_dinh_key" ON "quyet_dinh_nhan_su_ngoai_he_thong"("so_quyet_dinh");
CREATE INDEX "quyet_dinh_nhan_su_ngoai_he_thong_cccd_nv_idx" ON "quyet_dinh_nhan_su_ngoai_he_thong"("cccd_nv");
CREATE INDEX "quyet_dinh_nhan_su_ngoai_he_thong_loai_quyet_dinh_idx" ON "quyet_dinh_nhan_su_ngoai_he_thong"("loai_quyet_dinh");
CREATE INDEX "quyet_dinh_nhan_su_ngoai_he_thong_ngay_hieu_luc_idx" ON "quyet_dinh_nhan_su_ngoai_he_thong"("ngay_hieu_luc");
CREATE INDEX "quyet_dinh_nhan_su_ngoai_he_thong_trang_thai_idx" ON "quyet_dinh_nhan_su_ngoai_he_thong"("trang_thai");

CREATE TABLE "lich_su_thay_doi_nhan_su" (
  "id" VARCHAR(20) NOT NULL,
  "cccd_nv" CHAR(12) NOT NULL,
  "so_quyet_dinh" VARCHAR(50),
  "loai_thay_doi" VARCHAR(50) NOT NULL,
  "gia_tri_truoc" TEXT,
  "gia_tri_sau" TEXT,
  "ngay_hieu_luc" DATE NOT NULL,
  "ly_do" TEXT,
  "nguoi_thuc_hien" VARCHAR(100),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "lich_su_thay_doi_nhan_su_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "lich_su_thay_doi_nhan_su_cccd_nv_idx" ON "lich_su_thay_doi_nhan_su"("cccd_nv");
CREATE INDEX "lich_su_thay_doi_nhan_su_so_quyet_dinh_idx" ON "lich_su_thay_doi_nhan_su"("so_quyet_dinh");
CREATE INDEX "lich_su_thay_doi_nhan_su_loai_thay_doi_idx" ON "lich_su_thay_doi_nhan_su"("loai_thay_doi");
CREATE INDEX "lich_su_thay_doi_nhan_su_ngay_hieu_luc_idx" ON "lich_su_thay_doi_nhan_su"("ngay_hieu_luc");

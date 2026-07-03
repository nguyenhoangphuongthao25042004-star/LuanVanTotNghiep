CREATE TABLE "ca_lam_viec" (
  "id" VARCHAR(10) NOT NULL,
  "ten_ca" VARCHAR(100) NOT NULL,
  "gio_bat_dau" VARCHAR(5) NOT NULL,
  "gio_ket_thuc" VARCHAR(5) NOT NULL,
  "so_gio_chuan" DECIMAL(5,2) NOT NULL DEFAULT 8,
  "gio_nghi_trua" DECIMAL(5,2) NOT NULL DEFAULT 1,
  "linh_hoat" BOOLEAN NOT NULL DEFAULT false,
  "mo_ta" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ca_lam_viec_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "doi_tuong_cham_cong" (
  "id" VARCHAR(10) NOT NULL,
  "ten_doi_tuong" VARCHAR(100) NOT NULL,
  "loai" VARCHAR(30) NOT NULL DEFAULT 'STANDARD',
  "id_ca" VARCHAR(10),
  "bat_buoc_checkout" BOOLEAN NOT NULL DEFAULT true,
  "tinh_theo_gio" BOOLEAN NOT NULL DEFAULT true,
  "cho_phep_remote" BOOLEAN NOT NULL DEFAULT false,
  "mo_ta" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "doi_tuong_cham_cong_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "log_cham_cong" (
  "id" VARCHAR(18) NOT NULL,
  "cccd_nv" CHAR(12) NOT NULL,
  "thoi_gian" TIMESTAMP(3) NOT NULL,
  "loai_log" VARCHAR(20) NOT NULL,
  "nguon" VARCHAR(50),
  "dia_diem" VARCHAR(150),
  "ghi_chu" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "log_cham_cong_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ngoai_le_cham_cong" (
  "id" VARCHAR(18) NOT NULL,
  "cccd_nv" CHAR(12) NOT NULL,
  "ngay" DATE NOT NULL,
  "loai" VARCHAR(30) NOT NULL,
  "noi_dung" TEXT NOT NULL,
  "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'OPEN',
  "gio_bo_sung" VARCHAR(5),
  "phan_hoi" TEXT,
  "cccd_nguoi_duyet" CHAR(12),
  "resolved_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ngoai_le_cham_cong_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "doi_tuong_cham_cong_id_ca_idx" ON "doi_tuong_cham_cong"("id_ca");
CREATE INDEX "doi_tuong_cham_cong_loai_idx" ON "doi_tuong_cham_cong"("loai");
CREATE INDEX "log_cham_cong_cccd_nv_idx" ON "log_cham_cong"("cccd_nv");
CREATE INDEX "log_cham_cong_thoi_gian_idx" ON "log_cham_cong"("thoi_gian");
CREATE INDEX "log_cham_cong_loai_log_idx" ON "log_cham_cong"("loai_log");
CREATE INDEX "ngoai_le_cham_cong_cccd_nv_idx" ON "ngoai_le_cham_cong"("cccd_nv");
CREATE INDEX "ngoai_le_cham_cong_ngay_idx" ON "ngoai_le_cham_cong"("ngay");
CREATE INDEX "ngoai_le_cham_cong_trang_thai_idx" ON "ngoai_le_cham_cong"("trang_thai");

ALTER TABLE "doi_tuong_cham_cong"
ADD CONSTRAINT "doi_tuong_cham_cong_id_ca_fkey"
FOREIGN KEY ("id_ca") REFERENCES "ca_lam_viec"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "log_cham_cong"
ADD CONSTRAINT "log_cham_cong_cccd_nv_fkey"
FOREIGN KEY ("cccd_nv") REFERENCES "nhan_vien"("cccd") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "ngoai_le_cham_cong"
ADD CONSTRAINT "ngoai_le_cham_cong_cccd_nv_fkey"
FOREIGN KEY ("cccd_nv") REFERENCES "nhan_vien"("cccd") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "ngoai_le_cham_cong"
ADD CONSTRAINT "ngoai_le_cham_cong_cccd_nguoi_duyet_fkey"
FOREIGN KEY ("cccd_nguoi_duyet") REFERENCES "nhan_vien"("cccd") ON DELETE SET NULL ON UPDATE CASCADE;

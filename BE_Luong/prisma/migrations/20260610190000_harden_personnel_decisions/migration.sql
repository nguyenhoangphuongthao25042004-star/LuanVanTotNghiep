ALTER TABLE "quyet_dinh_nhan_su_ngoai_he_thong"
ADD COLUMN IF NOT EXISTS "nguon_nhap" VARCHAR(20) NOT NULL DEFAULT 'DIRECT',
ADD COLUMN IF NOT EXISTS "ten_file_import" VARCHAR(255),
ADD COLUMN IF NOT EXISTS "row_index" INTEGER,
ADD COLUMN IF NOT EXISTS "nguoi_ky" VARCHAR(100),
ADD COLUMN IF NOT EXISTS "ghi_chu_he_thong" TEXT;

CREATE INDEX IF NOT EXISTS "quyet_dinh_nhan_su_ngoai_he_thong_nguon_nhap_idx"
ON "quyet_dinh_nhan_su_ngoai_he_thong"("nguon_nhap");

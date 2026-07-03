DROP INDEX IF EXISTS "quyet_dinh_nhan_su_ngoai_he_thong_nguon_nhap_idx";

ALTER TABLE "quyet_dinh_nhan_su_ngoai_he_thong"
DROP COLUMN IF EXISTS "nguon_nhap",
DROP COLUMN IF EXISTS "ten_file_import",
DROP COLUMN IF EXISTS "row_index";

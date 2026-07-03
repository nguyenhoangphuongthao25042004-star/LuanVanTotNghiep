-- P1 no longer uses job-evaluation criteria. Admin configures band spread/count,
-- HR supplies midpoint salary per position, and the system derives salary bands.

ALTER TABLE "bang_luong_chuc_vu" DROP CONSTRAINT IF EXISTS "bang_luong_chuc_vu_id_cvu_danhgia_fkey";
ALTER TABLE "bang_luong_chuc_vu" DROP CONSTRAINT IF EXISTS "bang_luong_chuc_vu_id_cvu_danhgia_bac_key";
ALTER TABLE "cvu_danhgia" DROP CONSTRAINT IF EXISTS "cvu_danhgia_id_chuc_vu_fkey";
ALTER TABLE "cvu_tieu_chi_chi_tiet" DROP CONSTRAINT IF EXISTS "cvu_tieu_chi_chi_tiet_id_cvu_danhgia_fkey";
ALTER TABLE "cvu_tieu_chi_chi_tiet" DROP CONSTRAINT IF EXISTS "cvu_tieu_chi_chi_tiet_id_tieu_chi_danh_gia_fkey";
ALTER TABLE "tieu_chi_danh_gia" DROP CONSTRAINT IF EXISTS "tieu_chi_danh_gia_id_nhom_fkey";

DROP TABLE IF EXISTS "cvu_tieu_chi_chi_tiet";
DROP TABLE IF EXISTS "tieu_chi_danh_gia";
DROP TABLE IF EXISTS "nhom_danh_gia";
DROP TABLE IF EXISTS "cau_hinh_he_so";

ALTER TABLE "cau_hinh_luong" DROP COLUMN IF EXISTS "luong_co_so";

ALTER TABLE "cvu_danhgia" RENAME TO "cau_hinh_luong_p1_chuc_vu";
ALTER TABLE "cau_hinh_luong_p1_chuc_vu" RENAME COLUMN "id_cvu_danhgia" TO "id_cau_hinh_p1";
ALTER TABLE "cau_hinh_luong_p1_chuc_vu" RENAME COLUMN "luong_chuan" TO "luong_muc_giua";
ALTER TABLE "cau_hinh_luong_p1_chuc_vu" RENAME COLUMN "ngay_danh_gia" TO "ngay_tao";

ALTER TABLE "cau_hinh_luong_p1_chuc_vu" DROP COLUMN IF EXISTS "tong_diem";
ALTER TABLE "cau_hinh_luong_p1_chuc_vu" DROP COLUMN IF EXISTS "he_so";
ALTER TABLE "cau_hinh_luong_p1_chuc_vu" ADD COLUMN IF NOT EXISTS "id_cau_hinh_luong" VARCHAR(10);

UPDATE "cau_hinh_luong_p1_chuc_vu"
SET "id_cau_hinh_luong" = (
  SELECT "id"
  FROM "cau_hinh_luong"
  WHERE "trang_thai" = 'AP_DUNG'
  ORDER BY "id" DESC
  LIMIT 1
)
WHERE "id_cau_hinh_luong" IS NULL;

ALTER TABLE "bang_luong_chuc_vu" RENAME COLUMN "id_cvu_danhgia" TO "id_cau_hinh_p1";

ALTER TABLE "cau_hinh_luong_p1_chuc_vu"
  ADD CONSTRAINT "cau_hinh_luong_p1_chuc_vu_id_chuc_vu_fkey"
  FOREIGN KEY ("id_chuc_vu") REFERENCES "chuc_vu"("id_chuc_vu")
  ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE "cau_hinh_luong_p1_chuc_vu"
  ADD CONSTRAINT "cau_hinh_luong_p1_chuc_vu_id_cau_hinh_luong_fkey"
  FOREIGN KEY ("id_cau_hinh_luong") REFERENCES "cau_hinh_luong"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "bang_luong_chuc_vu"
  ADD CONSTRAINT "bang_luong_chuc_vu_id_cau_hinh_p1_fkey"
  FOREIGN KEY ("id_cau_hinh_p1") REFERENCES "cau_hinh_luong_p1_chuc_vu"("id_cau_hinh_p1")
  ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE INDEX IF NOT EXISTS "cau_hinh_luong_p1_chuc_vu_id_chuc_vu_idx"
  ON "cau_hinh_luong_p1_chuc_vu"("id_chuc_vu");

CREATE INDEX IF NOT EXISTS "cau_hinh_luong_p1_chuc_vu_id_cau_hinh_luong_idx"
  ON "cau_hinh_luong_p1_chuc_vu"("id_cau_hinh_luong");

CREATE UNIQUE INDEX IF NOT EXISTS "bang_luong_chuc_vu_id_cau_hinh_p1_bac_key"
  ON "bang_luong_chuc_vu"("id_cau_hinh_p1", "bac");

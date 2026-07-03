-- P3 workflow change:
-- - HR no longer creates department KPI frameworks.
-- - Department managers create employee KPI criteria/targets directly.
-- - Approved KPI sheets are immutable; month-end evaluation writes final result once for HR visibility.

ALTER TABLE "gan_kpi_p3" ADD COLUMN IF NOT EXISTS "id_pb_snapshot" VARCHAR(5);

UPDATE "gan_kpi_p3" g
SET "id_pb_snapshot" = k."id_pb"
FROM "khung_kpi_p3" k
WHERE g."id_khung" = k."id"
  AND g."id_pb_snapshot" IS NULL;

UPDATE "gan_kpi_p3" g
SET "id_pb_snapshot" = qdns."id_pban_moi"
FROM (
  SELECT DISTINCT ON ("cccd") "cccd", "id_pban_moi"
  FROM "quyet_dinh_nhan_su"
  WHERE "trang_thai" = 'HIEU_LUC'
  ORDER BY "cccd", "ngay_hieu_luc" DESC
) qdns
WHERE g."cccd_nv" = qdns."cccd"
  AND g."id_pb_snapshot" IS NULL;

ALTER TABLE "chi_tiet_gan_kpi_p3" DROP CONSTRAINT IF EXISTS "chi_tiet_gan_kpi_p3_id_chi_tiet_khung_fkey";
ALTER TABLE "gan_kpi_p3" DROP CONSTRAINT IF EXISTS "gan_kpi_p3_id_khung_fkey";
ALTER TABLE "chi_tiet_khung_kpi_p3" DROP CONSTRAINT IF EXISTS "chi_tiet_khung_kpi_p3_id_khung_fkey";
ALTER TABLE "chi_tiet_khung_kpi_p3" DROP CONSTRAINT IF EXISTS "chi_tiet_khung_kpi_p3_id_kpi_fkey";
ALTER TABLE "khung_kpi_p3" DROP CONSTRAINT IF EXISTS "khung_kpi_p3_id_pb_fkey";
ALTER TABLE "khung_kpi_p3" DROP CONSTRAINT IF EXISTS "khung_kpi_p3_cccd_hr_tao_fkey";

DROP INDEX IF EXISTS "gan_kpi_p3_id_khung_idx";
DROP INDEX IF EXISTS "chi_tiet_gan_kpi_p3_id_chi_tiet_khung_idx";

ALTER TABLE "gan_kpi_p3" DROP COLUMN IF EXISTS "id_khung";
ALTER TABLE "chi_tiet_gan_kpi_p3" DROP COLUMN IF EXISTS "id_chi_tiet_khung";

DROP TABLE IF EXISTS "chi_tiet_khung_kpi_p3";
DROP TABLE IF EXISTS "khung_kpi_p3";

CREATE INDEX IF NOT EXISTS "gan_kpi_p3_id_pb_snapshot_idx"
  ON "gan_kpi_p3"("id_pb_snapshot");

ALTER TABLE "bao_hiem"
  DROP COLUMN "ma_bao_hiem",
  DROP COLUMN "created_at",
  DROP COLUMN "updated_at",
  ALTER COLUMN "id_bao_hiem" TYPE VARCHAR(20);

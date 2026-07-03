WITH ranked_open AS (
  SELECT "id_ky_cong",
         ROW_NUMBER() OVER (ORDER BY "nam" ASC, "thang" ASC) AS rn
  FROM "ky_cong"
  WHERE "trang_thai" = 'OPEN'
)
UPDATE "ky_cong" AS kc
SET "trang_thai" = 'CHUA_MO',
    "mo_luc" = NOW(),
    "dong_luc" = NULL,
    "cccd_nguoi_chot" = NULL
FROM ranked_open ro
WHERE kc."id_ky_cong" = ro."id_ky_cong"
  AND ro.rn > 1;

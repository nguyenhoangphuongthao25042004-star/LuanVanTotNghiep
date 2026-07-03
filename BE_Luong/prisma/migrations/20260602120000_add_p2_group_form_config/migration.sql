CREATE TABLE "cau_hinh_tieu_chi_nhom_chuc_danh" (
    "id" VARCHAR(12) NOT NULL,
    "id_nhom_chuc_danh" VARCHAR(10) NOT NULL,
    "id_tieu_chi" VARCHAR(10) NOT NULL,
    "trong_so" DECIMAL(5,2) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cau_hinh_tieu_chi_nhom_chuc_danh_pkey" PRIMARY KEY ("id")
);

INSERT INTO "cau_hinh_tieu_chi_nhom_chuc_danh" (
    "id",
    "id_nhom_chuc_danh",
    "id_tieu_chi",
    "trong_so"
)
SELECT
    LEFT('P2G' || ROW_NUMBER() OVER (ORDER BY copied."id_nhom_chuc_danh", copied."id_tieu_chi")::TEXT, 12) AS "id",
    copied."id_nhom_chuc_danh",
    copied."id_tieu_chi",
    copied."trong_so"
FROM (
    SELECT DISTINCT ON (cv."id_nhom_chuc_danh", cfg."id_tieu_chi")
        cv."id_nhom_chuc_danh",
        cfg."id_tieu_chi",
        cfg."trong_so"
    FROM "cau_hinh_tieu_chi_chuc_vu" cfg
    JOIN "chuc_vu" cv ON cv."id_chuc_vu" = cfg."id_chuc_vu"
    WHERE cv."id_nhom_chuc_danh" IS NOT NULL
    ORDER BY cv."id_nhom_chuc_danh", cfg."id_tieu_chi", cfg."id"
) copied;

CREATE INDEX "cau_hinh_tieu_chi_nhom_chuc_danh_id_tieu_chi_idx" ON "cau_hinh_tieu_chi_nhom_chuc_danh"("id_tieu_chi");
CREATE UNIQUE INDEX "cau_hinh_tieu_chi_nhom_chuc_danh_id_nhom_chuc_danh_id_tieu_chi_key" ON "cau_hinh_tieu_chi_nhom_chuc_danh"("id_nhom_chuc_danh", "id_tieu_chi");

ALTER TABLE "cau_hinh_tieu_chi_nhom_chuc_danh" ADD CONSTRAINT "cau_hinh_tieu_chi_nhom_chuc_danh_id_nhom_chuc_danh_fkey" FOREIGN KEY ("id_nhom_chuc_danh") REFERENCES "nhom_chuc_danh"("id_nhom_chuc_danh") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "cau_hinh_tieu_chi_nhom_chuc_danh" ADD CONSTRAINT "cau_hinh_tieu_chi_nhom_chuc_danh_id_tieu_chi_fkey" FOREIGN KEY ("id_tieu_chi") REFERENCES "danh_muc_tieu_chi"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

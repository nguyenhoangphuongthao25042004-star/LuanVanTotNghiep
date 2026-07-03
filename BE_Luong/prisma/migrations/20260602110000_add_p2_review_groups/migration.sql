CREATE TABLE "nhom_danh_gia_p2" (
    "id" VARCHAR(10) NOT NULL,
    "ten_nhom" VARCHAR(100) NOT NULL,
    "mo_ta" TEXT,
    "trong_so" DECIMAL(5,2),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "nhom_danh_gia_p2_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "nhom_danh_gia_p2_ten_nhom_key" ON "nhom_danh_gia_p2"("ten_nhom");

ALTER TABLE "danh_muc_tieu_chi" ADD COLUMN "id_nhom_danh_gia_p2" VARCHAR(10);

CREATE INDEX "danh_muc_tieu_chi_id_nhom_danh_gia_p2_idx" ON "danh_muc_tieu_chi"("id_nhom_danh_gia_p2");

ALTER TABLE "danh_muc_tieu_chi" ADD CONSTRAINT "danh_muc_tieu_chi_id_nhom_danh_gia_p2_fkey" FOREIGN KEY ("id_nhom_danh_gia_p2") REFERENCES "nhom_danh_gia_p2"("id") ON DELETE SET NULL ON UPDATE CASCADE;

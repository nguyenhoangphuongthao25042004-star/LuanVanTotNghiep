CREATE TABLE "ky_danh_gia_p2" (
    "id" VARCHAR(20) NOT NULL,
    "ten_ky" VARCHAR(150) NOT NULL,
    "ngay_bat_dau" DATE NOT NULL,
    "ngay_ket_thuc" DATE NOT NULL,
    "mo_ta" TEXT,
    "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'SAP_DIEN_RA',
    "cccd_nguoi_tao" CHAR(12),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ky_danh_gia_p2_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ky_danh_gia_p2_ngay_bat_dau_idx" ON "ky_danh_gia_p2"("ngay_bat_dau");
CREATE INDEX "ky_danh_gia_p2_ngay_ket_thuc_idx" ON "ky_danh_gia_p2"("ngay_ket_thuc");
CREATE INDEX "ky_danh_gia_p2_trang_thai_idx" ON "ky_danh_gia_p2"("trang_thai");

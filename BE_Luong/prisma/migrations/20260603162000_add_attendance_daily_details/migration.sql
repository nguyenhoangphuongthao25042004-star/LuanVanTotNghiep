CREATE TABLE "ngay_cham_cong" (
  "id" VARCHAR(18) NOT NULL,
  "id_chi_tiet" VARCHAR(14) NOT NULL,
  "ngay" DATE NOT NULL,
  "thu" VARCHAR(20),
  "trang_thai" VARCHAR(30) NOT NULL DEFAULT 'DI_LAM',
  "gio_vao" VARCHAR(5),
  "gio_ra" VARCHAR(5),
  "so_phut_di_muon" INTEGER NOT NULL DEFAULT 0,
  "so_gio_ot" DECIMAL(6,2) NOT NULL DEFAULT 0,
  "ghi_chu" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ngay_cham_cong_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ngay_cham_cong_id_chi_tiet_ngay_key" ON "ngay_cham_cong"("id_chi_tiet", "ngay");
CREATE INDEX "ngay_cham_cong_id_chi_tiet_idx" ON "ngay_cham_cong"("id_chi_tiet");
CREATE INDEX "ngay_cham_cong_ngay_idx" ON "ngay_cham_cong"("ngay");
CREATE INDEX "ngay_cham_cong_trang_thai_idx" ON "ngay_cham_cong"("trang_thai");

ALTER TABLE "ngay_cham_cong"
ADD CONSTRAINT "ngay_cham_cong_id_chi_tiet_fkey"
FOREIGN KEY ("id_chi_tiet") REFERENCES "chi_tiet_cham_cong"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

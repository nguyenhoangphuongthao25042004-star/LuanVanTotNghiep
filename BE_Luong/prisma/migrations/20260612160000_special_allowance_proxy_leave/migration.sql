ALTER TABLE "doi_tuong_phu_cap"
  ADD COLUMN "id_doi_tuong_nghi" VARCHAR(10);

ALTER TABLE "don_nghi_phep"
  ADD COLUMN "cccd_nguoi_tao" CHAR(12),
  ADD COLUMN "tao_thay" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "ly_do_tao_thay" TEXT;

ALTER TABLE "bang_cong_thang"
  ADD COLUMN "so_ngay_nghi_thai_san" DECIMAL(5,2) NOT NULL DEFAULT 0;

ALTER TABLE "phieu_luong"
  ADD COLUMN "so_ngay_nghi_thai_san" DECIMAL(5,2) NOT NULL DEFAULT 0;

CREATE INDEX "doi_tuong_phu_cap_id_doi_tuong_nghi_idx"
  ON "doi_tuong_phu_cap"("id_doi_tuong_nghi");

CREATE INDEX "don_nghi_phep_cccd_nguoi_tao_idx"
  ON "don_nghi_phep"("cccd_nguoi_tao");

ALTER TABLE "doi_tuong_phu_cap"
  ADD CONSTRAINT "doi_tuong_phu_cap_id_doi_tuong_nghi_fkey"
  FOREIGN KEY ("id_doi_tuong_nghi") REFERENCES "doi_tuong_nghi_phep"("id_doi_tuong_nghi")
  ON DELETE SET NULL ON UPDATE CASCADE;

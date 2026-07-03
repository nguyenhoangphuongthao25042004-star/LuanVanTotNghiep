-- Áp dụng Luật BHXH 2024 — Điều 51 (khám thai) và Điều 52 (thai lưu/sảy thai)
ALTER TABLE "don_nghi_phep"
  ADD COLUMN "tuoi_thai" INTEGER NULL,
  ADD COLUMN "lan_kham_thai" INTEGER NULL,
  ADD COLUMN "so_ngay_lam_viec" DECIMAL(5, 2) NULL,
  ADD COLUMN "la_sinh_con" BOOLEAN NOT NULL DEFAULT FALSE;

CREATE INDEX IF NOT EXISTS "don_nghi_phep_tuoi_thai_idx" ON "don_nghi_phep" ("tuoi_thai");
CREATE INDEX IF NOT EXISTS "don_nghi_phep_lan_kham_thai_idx" ON "don_nghi_phep" ("lan_kham_thai");
CREATE INDEX IF NOT EXISTS "don_nghi_phep_la_sinh_con_idx" ON "don_nghi_phep" ("la_sinh_con");

CREATE TABLE IF NOT EXISTS "phieu_luong_phien_ban" (
  "id_phien_ban" VARCHAR(24) NOT NULL,
  "id_phieu_luong" VARCHAR(18) NOT NULL,
  "so_phien_ban" INTEGER NOT NULL,
  "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
  "ly_do" TEXT,
  "id_phan_hoi" VARCHAR(22),
  "cccd_nguoi_tao" CHAR(12),
  "p1" DECIMAL(15,2) NOT NULL DEFAULT 0,
  "p2" DECIMAL(15,2) NOT NULL DEFAULT 0,
  "p3" DECIMAL(15,2) NOT NULL DEFAULT 0,
  "so_ngay_cong_chuan" DECIMAL(5,2) NOT NULL DEFAULT 0,
  "so_ngay_cong_thuc_te" DECIMAL(5,2) NOT NULL DEFAULT 0,
  "so_gio_ot_thuc_te" DECIMAL(6,2) NOT NULL DEFAULT 0,
  "tong_phu_cap" DECIMAL(15,2) NOT NULL DEFAULT 0,
  "tong_khau_tru" DECIMAL(15,2) NOT NULL DEFAULT 0,
  "tien_bao_hiem" DECIMAL(15,2) NOT NULL DEFAULT 0,
  "thue_tncn" DECIMAL(15,2) NOT NULL DEFAULT 0,
  "luong_thuc_linh" DECIMAL(15,2) NOT NULL DEFAULT 0,
  "du_lieu_day_du" JSONB,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "phieu_luong_phien_ban_pkey" PRIMARY KEY ("id_phien_ban")
);

DO $$ BEGIN
  ALTER TABLE "phieu_luong_phien_ban"
    ADD CONSTRAINT "phieu_luong_phien_ban_id_phieu_luong_fkey"
    FOREIGN KEY ("id_phieu_luong") REFERENCES "phieu_luong"("id_phieu_luong") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE "phieu_luong_phien_ban"
    ADD CONSTRAINT "phieu_luong_phien_ban_id_phan_hoi_fkey"
    FOREIGN KEY ("id_phan_hoi") REFERENCES "phan_hoi_phieu_luong"("id_phan_hoi") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE "phieu_luong_phien_ban"
    ADD CONSTRAINT "phieu_luong_phien_ban_cccd_nguoi_tao_fkey"
    FOREIGN KEY ("cccd_nguoi_tao") REFERENCES "nhan_vien"("cccd") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS "phieu_luong_phien_ban_id_phieu_luong_so_phien_ban_key" ON "phieu_luong_phien_ban"("id_phieu_luong", "so_phien_ban");
CREATE INDEX IF NOT EXISTS "phieu_luong_phien_ban_id_phieu_luong_idx" ON "phieu_luong_phien_ban"("id_phieu_luong");
CREATE INDEX IF NOT EXISTS "phieu_luong_phien_ban_trang_thai_idx" ON "phieu_luong_phien_ban"("trang_thai");
CREATE INDEX IF NOT EXISTS "phieu_luong_phien_ban_id_phan_hoi_idx" ON "phieu_luong_phien_ban"("id_phan_hoi");

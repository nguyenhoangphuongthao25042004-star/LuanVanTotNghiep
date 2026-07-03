-- KPI workflow status expansion
ALTER TYPE "TrangThaiGanKpiP3" ADD VALUE IF NOT EXISTS 'PUBLICIZED';
ALTER TYPE "TrangThaiGanKpiP3" ADD VALUE IF NOT EXISTS 'DEPARTMENT_LOCKED';
ALTER TYPE "TrangThaiGanKpiP3" ADD VALUE IF NOT EXISTS 'LOCKED';

-- KPI publish/department-lock timestamps
ALTER TABLE "gan_kpi_p3"
ADD COLUMN IF NOT EXISTS "ngay_cong_khai" TIMESTAMP(3),
ADD COLUMN IF NOT EXISTS "ngay_chot_phong_ban" TIMESTAMP(3);

-- Payroll retroactive adjustment fields
ALTER TABLE "phieu_luong"
ADD COLUMN IF NOT EXISTS "dieu_chinh_ky_truoc_tang" DECIMAL(15,2) NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS "dieu_chinh_ky_truoc_giam" DECIMAL(15,2) NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS "ly_do_dieu_chinh_ky_truoc" TEXT;

CREATE TABLE IF NOT EXISTS "phan_hoi_kpi_p3" (
  "id_phan_hoi" VARCHAR(22) NOT NULL,
  "id_gan_kpi" VARCHAR(10) NOT NULL,
  "cccd_nv" CHAR(12) NOT NULL,
  "noi_dung" TEXT NOT NULL,
  "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'OPEN',
  "phan_hoi_quan_ly" TEXT,
  "cccd_nguoi_xu_ly" CHAR(12),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "resolved_at" TIMESTAMP(3),
  CONSTRAINT "phan_hoi_kpi_p3_pkey" PRIMARY KEY ("id_phan_hoi")
);

CREATE TABLE IF NOT EXISTS "tong_hop_thu_nhap" (
  "id_tong_hop" VARCHAR(18) NOT NULL,
  "thang" INTEGER NOT NULL,
  "nam" INTEGER NOT NULL,
  "ten_danh_sach" VARCHAR(150) NOT NULL,
  "han_phan_hoi" DATE,
  "ngay_chot" DATE,
  "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
  "ghi_chu" TEXT,
  "cccd_hr_tao" CHAR(12),
  "ngay_cong_khai" TIMESTAMP(3),
  "ngay_khoa" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "tong_hop_thu_nhap_pkey" PRIMARY KEY ("id_tong_hop")
);

CREATE TABLE IF NOT EXISTS "chi_tiet_tong_hop_thu_nhap" (
  "id_chi_tiet" VARCHAR(22) NOT NULL,
  "id_tong_hop" VARCHAR(18) NOT NULL,
  "cccd_nv" CHAR(12) NOT NULL,
  "nhom_du_lieu" VARCHAR(20) NOT NULL,
  "id_nguon" VARCHAR(30),
  "ten_khoan" VARCHAR(150) NOT NULL,
  "so_tien" DECIMAL(15,2) NOT NULL DEFAULT 0,
  "co_tinh_thue" BOOLEAN NOT NULL DEFAULT true,
  "co_tinh_bhxh" BOOLEAN NOT NULL DEFAULT false,
  "ghi_chu" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "chi_tiet_tong_hop_thu_nhap_pkey" PRIMARY KEY ("id_chi_tiet")
);

CREATE TABLE IF NOT EXISTS "phan_hoi_thu_nhap" (
  "id_phan_hoi" VARCHAR(22) NOT NULL,
  "id_tong_hop" VARCHAR(18) NOT NULL,
  "cccd_nv" CHAR(12) NOT NULL,
  "noi_dung" TEXT NOT NULL,
  "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'OPEN',
  "phan_hoi_hr" TEXT,
  "cccd_hr_xu_ly" CHAR(12),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "resolved_at" TIMESTAMP(3),
  CONSTRAINT "phan_hoi_thu_nhap_pkey" PRIMARY KEY ("id_phan_hoi")
);

CREATE TABLE IF NOT EXISTS "phan_hoi_phieu_luong" (
  "id_phan_hoi" VARCHAR(22) NOT NULL,
  "id_ky_luong" VARCHAR(10) NOT NULL,
  "id_phieu_luong" VARCHAR(18) NOT NULL,
  "cccd_nv" CHAR(12) NOT NULL,
  "noi_dung" TEXT NOT NULL,
  "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'OPEN',
  "huong_xu_ly" VARCHAR(30),
  "phan_hoi_hr" TEXT,
  "cccd_hr_xu_ly" CHAR(12),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "resolved_at" TIMESTAMP(3),
  CONSTRAINT "phan_hoi_phieu_luong_pkey" PRIMARY KEY ("id_phan_hoi")
);

CREATE TABLE IF NOT EXISTS "audit_trail" (
  "id_audit" VARCHAR(26) NOT NULL,
  "actor_cccd" CHAR(12),
  "actor_role" VARCHAR(50),
  "hanh_dong" VARCHAR(80) NOT NULL,
  "doi_tuong" VARCHAR(80) NOT NULL,
  "id_doi_tuong" VARCHAR(80) NOT NULL,
  "du_lieu_cu" JSONB,
  "du_lieu_moi" JSONB,
  "ghi_chu" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "audit_trail_pkey" PRIMARY KEY ("id_audit")
);

CREATE UNIQUE INDEX IF NOT EXISTS "tong_hop_thu_nhap_thang_nam_key" ON "tong_hop_thu_nhap"("thang", "nam");
CREATE INDEX IF NOT EXISTS "tong_hop_thu_nhap_trang_thai_idx" ON "tong_hop_thu_nhap"("trang_thai");
CREATE INDEX IF NOT EXISTS "tong_hop_thu_nhap_cccd_hr_tao_idx" ON "tong_hop_thu_nhap"("cccd_hr_tao");

CREATE INDEX IF NOT EXISTS "chi_tiet_tong_hop_thu_nhap_id_tong_hop_idx" ON "chi_tiet_tong_hop_thu_nhap"("id_tong_hop");
CREATE INDEX IF NOT EXISTS "chi_tiet_tong_hop_thu_nhap_cccd_nv_idx" ON "chi_tiet_tong_hop_thu_nhap"("cccd_nv");
CREATE INDEX IF NOT EXISTS "chi_tiet_tong_hop_thu_nhap_nhom_du_lieu_idx" ON "chi_tiet_tong_hop_thu_nhap"("nhom_du_lieu");

CREATE INDEX IF NOT EXISTS "phan_hoi_kpi_p3_id_gan_kpi_idx" ON "phan_hoi_kpi_p3"("id_gan_kpi");
CREATE INDEX IF NOT EXISTS "phan_hoi_kpi_p3_cccd_nv_idx" ON "phan_hoi_kpi_p3"("cccd_nv");
CREATE INDEX IF NOT EXISTS "phan_hoi_kpi_p3_trang_thai_idx" ON "phan_hoi_kpi_p3"("trang_thai");

CREATE INDEX IF NOT EXISTS "phan_hoi_thu_nhap_id_tong_hop_idx" ON "phan_hoi_thu_nhap"("id_tong_hop");
CREATE INDEX IF NOT EXISTS "phan_hoi_thu_nhap_cccd_nv_idx" ON "phan_hoi_thu_nhap"("cccd_nv");
CREATE INDEX IF NOT EXISTS "phan_hoi_thu_nhap_trang_thai_idx" ON "phan_hoi_thu_nhap"("trang_thai");

CREATE INDEX IF NOT EXISTS "phan_hoi_phieu_luong_id_ky_luong_idx" ON "phan_hoi_phieu_luong"("id_ky_luong");
CREATE INDEX IF NOT EXISTS "phan_hoi_phieu_luong_id_phieu_luong_idx" ON "phan_hoi_phieu_luong"("id_phieu_luong");
CREATE INDEX IF NOT EXISTS "phan_hoi_phieu_luong_cccd_nv_idx" ON "phan_hoi_phieu_luong"("cccd_nv");
CREATE INDEX IF NOT EXISTS "phan_hoi_phieu_luong_trang_thai_idx" ON "phan_hoi_phieu_luong"("trang_thai");

CREATE INDEX IF NOT EXISTS "audit_trail_actor_cccd_idx" ON "audit_trail"("actor_cccd");
CREATE INDEX IF NOT EXISTS "audit_trail_doi_tuong_id_doi_tuong_idx" ON "audit_trail"("doi_tuong", "id_doi_tuong");
CREATE INDEX IF NOT EXISTS "audit_trail_hanh_dong_idx" ON "audit_trail"("hanh_dong");
CREATE INDEX IF NOT EXISTS "audit_trail_created_at_idx" ON "audit_trail"("created_at");

ALTER TABLE "phan_hoi_kpi_p3"
ADD CONSTRAINT "phan_hoi_kpi_p3_id_gan_kpi_fkey" FOREIGN KEY ("id_gan_kpi") REFERENCES "gan_kpi_p3"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "phan_hoi_kpi_p3"
ADD CONSTRAINT "phan_hoi_kpi_p3_cccd_nv_fkey" FOREIGN KEY ("cccd_nv") REFERENCES "nhan_vien"("cccd") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "phan_hoi_kpi_p3"
ADD CONSTRAINT "phan_hoi_kpi_p3_cccd_nguoi_xu_ly_fkey" FOREIGN KEY ("cccd_nguoi_xu_ly") REFERENCES "nhan_vien"("cccd") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "tong_hop_thu_nhap"
ADD CONSTRAINT "tong_hop_thu_nhap_cccd_hr_tao_fkey" FOREIGN KEY ("cccd_hr_tao") REFERENCES "nhan_vien"("cccd") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "chi_tiet_tong_hop_thu_nhap"
ADD CONSTRAINT "chi_tiet_tong_hop_thu_nhap_id_tong_hop_fkey" FOREIGN KEY ("id_tong_hop") REFERENCES "tong_hop_thu_nhap"("id_tong_hop") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "chi_tiet_tong_hop_thu_nhap"
ADD CONSTRAINT "chi_tiet_tong_hop_thu_nhap_cccd_nv_fkey" FOREIGN KEY ("cccd_nv") REFERENCES "nhan_vien"("cccd") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "phan_hoi_thu_nhap"
ADD CONSTRAINT "phan_hoi_thu_nhap_id_tong_hop_fkey" FOREIGN KEY ("id_tong_hop") REFERENCES "tong_hop_thu_nhap"("id_tong_hop") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "phan_hoi_thu_nhap"
ADD CONSTRAINT "phan_hoi_thu_nhap_cccd_nv_fkey" FOREIGN KEY ("cccd_nv") REFERENCES "nhan_vien"("cccd") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "phan_hoi_thu_nhap"
ADD CONSTRAINT "phan_hoi_thu_nhap_cccd_hr_xu_ly_fkey" FOREIGN KEY ("cccd_hr_xu_ly") REFERENCES "nhan_vien"("cccd") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "phan_hoi_phieu_luong"
ADD CONSTRAINT "phan_hoi_phieu_luong_id_ky_luong_fkey" FOREIGN KEY ("id_ky_luong") REFERENCES "ky_luong"("id_ky_luong") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "phan_hoi_phieu_luong"
ADD CONSTRAINT "phan_hoi_phieu_luong_id_phieu_luong_fkey" FOREIGN KEY ("id_phieu_luong") REFERENCES "phieu_luong"("id_phieu_luong") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "phan_hoi_phieu_luong"
ADD CONSTRAINT "phan_hoi_phieu_luong_cccd_nv_fkey" FOREIGN KEY ("cccd_nv") REFERENCES "nhan_vien"("cccd") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "phan_hoi_phieu_luong"
ADD CONSTRAINT "phan_hoi_phieu_luong_cccd_hr_xu_ly_fkey" FOREIGN KEY ("cccd_hr_xu_ly") REFERENCES "nhan_vien"("cccd") ON DELETE SET NULL ON UPDATE CASCADE;

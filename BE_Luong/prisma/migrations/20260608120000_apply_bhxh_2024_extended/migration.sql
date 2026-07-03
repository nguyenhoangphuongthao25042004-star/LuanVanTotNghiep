-- ============================================================
-- Luật BHXH 2024 + BLLĐ 2019 — Mở rộng module nghỉ phép
-- Áp dụng: phép năm 12/14/16, việc riêng 3/3/3/1/1,
--          ốm đau 30/40/60, dưỡng sức 10/7/5
-- ============================================================

-- 1) Cột nhân viên — tier (loại CV, BHXH, khuyết tật)
ALTER TABLE "nhan_vien"
  ADD COLUMN "loai_cong_viec" VARCHAR(20) NULL DEFAULT 'BINH_THUONG',
  -- BINH_THUONG | NANG_NHOC | DAC_BIET_NANG_NHOC
  ADD COLUMN "so_nam_bhxh" DECIMAL(5, 2) NULL,
  ADD COLUMN "khuyet_tat" BOOLEAN NULL DEFAULT FALSE;

-- 2) Cột đơn nghỉ — metadata mở rộng (snapshot)
ALTER TABLE "don_nghi_phep"
  ADD COLUMN "loai_ly_do" VARCHAR(30) NULL,
  -- enum: BAN_THAN_KET_HON, CON_KET_HON, CHA_ME_CHET, VO_CHONG_CHET, CON_CHET,
  --       ONG_BA_CHET, ANH_CHI_EM_CHET, CHA_ME_KET_HON, CON_OM_DUOI_3, CON_OM_3_7,
  --       BENH_DAI_NGAY, PHU_THUAT, KHAC, SINH_CON_2, SINH_CON_PT
  ADD COLUMN "id_nguoi_lien_quan" CHAR(12) NULL,
  -- FK than_nhan(ma_dinh_danh) — thân nhân cho việc riêng / chăm con
  ADD COLUMN "muc_huong_luong" VARCHAR(20) NULL,
  -- HUONG_LUONG | HUONG_75_PCT | HUONG_30_PCT | HUONG_65_PCT | HUONG_55_PCT | HUONG_50_PCT | KHONG_HUONG
  ADD COLUMN "nhom_dieu_kien" VARCHAR(30) NULL;
  -- Snapshot: PHEP_NAM_12/14/16, OM_30/40/60, CON_OM_DUOI_3, ...

-- 3) Cột chính sách — điều kiện phân tier (JSONB)
ALTER TABLE "chinh_sach_nghi_phep"
  ADD COLUMN "dieu_kien" JSONB NULL;
  -- { loai_cong_viec?, nhom_tuoi?, so_nam_bhxh_min?, so_nam_bhxh_max?,
  --   khuyet_tat?, loai_ly_do?, muc_huong_luong? }

-- 4) Indexes hỗ trợ query
CREATE INDEX "don_nghi_phep_loai_ly_do_idx" ON "don_nghi_phep" ("loai_ly_do");
CREATE INDEX "don_nghi_phep_muc_huong_idx" ON "don_nghi_phep" ("muc_huong_luong");
CREATE INDEX "nhan_vien_loai_cong_viec_idx" ON "nhan_vien" ("loai_cong_viec");
CREATE INDEX "chinh_sach_dieu_kien_idx" ON "chinh_sach_nghi_phep" USING GIN ("dieu_kien");

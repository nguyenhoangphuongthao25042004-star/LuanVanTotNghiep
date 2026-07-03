-- Add indexes for foreign keys that are used by relations/includes in the current BE.
-- These are non-destructive: no table/column is dropped or renamed.

CREATE INDEX "khung_kpi_p3_cccd_hr_tao_idx" ON "khung_kpi_p3"("cccd_hr_tao");
CREATE INDEX "gan_kpi_p3_id_nhom_chuc_danh_snapshot_idx" ON "gan_kpi_p3"("id_nhom_chuc_danh_snapshot");

CREATE INDEX "tieu_chi_danh_gia_id_nhom_idx" ON "tieu_chi_danh_gia"("id_nhom");
CREATE INDEX "cvu_danhgia_id_chuc_vu_idx" ON "cvu_danhgia"("id_chuc_vu");
CREATE INDEX "cvu_tieu_chi_chi_tiet_id_tieu_chi_danh_gia_idx" ON "cvu_tieu_chi_chi_tiet"("id_tieu_chi_danh_gia");

CREATE INDEX "don_bo_sung_cong_cccd_nguoi_duyet_idx" ON "don_bo_sung_cong"("cccd_nguoi_duyet");
CREATE INDEX "don_ot_cccd_nguoi_duyet_idx" ON "don_ot"("cccd_nguoi_duyet");

CREATE INDEX "quyet_dinh_nhan_su_cccd_idx" ON "quyet_dinh_nhan_su"("cccd");
CREATE INDEX "quyet_dinh_nhan_su_id_pban_moi_idx" ON "quyet_dinh_nhan_su"("id_pban_moi");
CREATE INDEX "quyet_dinh_nhan_su_id_loai_qd_ns_idx" ON "quyet_dinh_nhan_su"("id_loai_qd_ns");
CREATE INDEX "quyet_dinh_nhan_su_id_chuc_vu_moi_idx" ON "quyet_dinh_nhan_su"("id_chuc_vu_moi");

CREATE INDEX "quyet_dinh_luong_cccd_nv_idx" ON "quyet_dinh_luong"("cccd_nv");
CREATE INDEX "quyet_dinh_luong_id_bang_luong_cv_idx" ON "quyet_dinh_luong"("id_bang_luong_cv");
CREATE INDEX "quyet_dinh_luong_id_loai_qd_luong_idx" ON "quyet_dinh_luong"("id_loai_qd_luong");

CREATE INDEX "phu_cap_id_loai_pc_idx" ON "phu_cap"("id_loai_pc");
CREATE INDEX "phu_cap_id_pban_idx" ON "phu_cap"("id_pban");
CREATE INDEX "phu_cap_id_chuc_vu_idx" ON "phu_cap"("id_chuc_vu");
CREATE INDEX "phu_cap_id_doi_tuong_idx" ON "phu_cap"("id_doi_tuong");

CREATE INDEX "bao_hiem_id_loai_khau_tru_idx" ON "bao_hiem"("id_loai_khau_tru");
CREATE INDEX "khau_tru_khac_id_loai_khau_tru_idx" ON "khau_tru_khac"("id_loai_khau_tru");

CREATE INDEX "lich_su_thue_tncn_cccd_nv_idx" ON "lich_su_thue_tncn"("cccd_nv");
CREATE INDEX "lich_su_thue_tncn_id_giam_tru_idx" ON "lich_su_thue_tncn"("id_giam_tru");
CREATE INDEX "lich_su_bao_hiem_nv_cccd_nv_idx" ON "lich_su_bao_hiem_nv"("cccd_nv");
CREATE INDEX "lich_su_bao_hiem_nv_id_bao_hiem_idx" ON "lich_su_bao_hiem_nv"("id_bao_hiem");
CREATE INDEX "lich_su_khau_tru_khac_nv_cccd_nv_idx" ON "lich_su_khau_tru_khac_nv"("cccd_nv");
CREATE INDEX "lich_su_khau_tru_khac_nv_id_khau_tru_idx" ON "lich_su_khau_tru_khac_nv"("id_khau_tru");

CREATE INDEX "muc_thuong_phat_id_loai_tp_idx" ON "muc_thuong_phat"("id_loai_tp");

CREATE INDEX "chinh_sach_nghi_phep_id_doi_tuong_nghi_idx" ON "chinh_sach_nghi_phep"("id_doi_tuong_nghi");
CREATE INDEX "han_muc_nghi_phep_nv_id_loai_nghi_idx" ON "han_muc_nghi_phep_nv"("id_loai_nghi");
CREATE INDEX "nv_doi_tuong_id_chinh_sach_idx" ON "nv_doi_tuong"("id_chinh_sach");
CREATE INDEX "don_nghi_phep_nguoi_duyet_idx" ON "don_nghi_phep"("nguoi_duyet");
CREATE INDEX "don_nghi_phep_id_chinh_sach_idx" ON "don_nghi_phep"("id_chinh_sach");
CREATE INDEX "don_nghi_phep_id_han_muc_idx" ON "don_nghi_phep"("id_han_muc");

CREATE INDEX "quyet_dinh_thuong_phat_id_muc_tp_idx" ON "quyet_dinh_thuong_phat"("id_muc_tp");

CREATE INDEX "tai_khoan_id_vai_tro_idx" ON "tai_khoan"("id_vai_tro");
CREATE INDEX "tai_khoan_ngan_hang_cccd_idx" ON "tai_khoan_ngan_hang"("cccd");
CREATE INDEX "tai_khoan_ngan_hang_id_ngan_hang_idx" ON "tai_khoan_ngan_hang"("id_ngan_hang");
CREATE INDEX "tnhan_nvien_id_mqh_idx" ON "tnhan_nvien"("id_mqh");
CREATE INDEX "tnhan_nvien_ma_dinh_danh_idx" ON "tnhan_nvien"("ma_dinh_danh");

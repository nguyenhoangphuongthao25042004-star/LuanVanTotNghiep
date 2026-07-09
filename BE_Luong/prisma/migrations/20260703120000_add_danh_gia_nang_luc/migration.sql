-- CreateEnum
CREATE TYPE "TrangThaiKyDanhGiaNangLuc" AS ENUM ('DRAFT', 'EMPLOYEE_LIST_CREATED', 'FORM_GENERATED', 'OPEN', 'CLOSED', 'LOCKED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "TrangThaiPhieuDanhGiaNangLuc" AS ENUM ('WAITING_EMPLOYEE', 'WAITING_MANAGER', 'WAITING_CALCULATION', 'PUBLISHED', 'REOPENED', 'LOCKED');

-- CreateEnum
CREATE TYPE "TrangThaiNhanVienDanhGiaNangLuc" AS ENUM ('VALID', 'INVALID');

-- CreateEnum
CREATE TYPE "TrangThaiPhanHoiDanhGiaNangLuc" AS ENUM ('OPEN', 'ACCEPTED', 'REJECTED');

-- CreateTable
CREATE TABLE "mau_danh_gia_nang_luc" (
    "id" VARCHAR(10) NOT NULL,
    "ten_mau" VARCHAR(150) NOT NULL,
    "mo_ta" TEXT,
    "yeu_cau_nhan_xet_quan_ly" BOOLEAN NOT NULL DEFAULT false,
    "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'hoat_dong',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mau_danh_gia_nang_luc_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "chi_tiet_mau_danh_gia_nang_luc" (
    "id" VARCHAR(15) NOT NULL,
    "id_mau" VARCHAR(10) NOT NULL,
    "id_tieu_chi" VARCHAR(10) NOT NULL,
    "trong_so" DECIMAL(5,2) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "chi_tiet_mau_danh_gia_nang_luc_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ky_danh_gia_nang_luc" (
    "id" VARCHAR(20) NOT NULL,
    "ma_ky" VARCHAR(30) NOT NULL,
    "ten_ky" VARCHAR(150) NOT NULL,
    "loai_ky" VARCHAR(20) NOT NULL,
    "ngay_bat_dau" DATE NOT NULL,
    "ngay_ket_thuc" DATE NOT NULL,
    "id_mau" VARCHAR(10) NOT NULL,
    "loai_hop_dong" VARCHAR(50),
    "trang_thai" "TrangThaiKyDanhGiaNangLuc" NOT NULL DEFAULT 'DRAFT',
    "cccd_nguoi_tao" CHAR(12),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ky_danh_gia_nang_luc_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ky_danh_gia_nang_luc_pb" (
    "id_ky" VARCHAR(20) NOT NULL,
    "id_pb" VARCHAR(5) NOT NULL,

    CONSTRAINT "ky_danh_gia_nang_luc_pb_pkey" PRIMARY KEY ("id_ky","id_pb")
);

-- CreateTable
CREATE TABLE "ky_danh_gia_nang_luc_cv" (
    "id_ky" VARCHAR(20) NOT NULL,
    "id_chuc_vu" VARCHAR(5) NOT NULL,

    CONSTRAINT "ky_danh_gia_nang_luc_cv_pkey" PRIMARY KEY ("id_ky","id_chuc_vu")
);

-- CreateTable
CREATE TABLE "danh_sach_nv_danh_gia_nang_luc" (
    "id" VARCHAR(25) NOT NULL,
    "id_ky" VARCHAR(20) NOT NULL,
    "cccd_nv" CHAR(12) NOT NULL,
    "id_pb_snapshot" VARCHAR(5),
    "id_chuc_vu_snapshot" VARCHAR(5),
    "chuc_danh_snapshot" VARCHAR(100),
    "cccd_manager_snapshot" CHAR(12),
    "trang_thai" "TrangThaiNhanVienDanhGiaNangLuc" NOT NULL DEFAULT 'VALID',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "danh_sach_nv_danh_gia_nang_luc_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "phieu_danh_gia_nang_luc" (
    "id" VARCHAR(20) NOT NULL,
    "id_ky" VARCHAR(20) NOT NULL,
    "cccd_nv" CHAR(12) NOT NULL,
    "cccd_manager" CHAR(12) NOT NULL,
    "id_mau_snapshot" VARCHAR(10) NOT NULL,
    "ten_mau_snapshot" VARCHAR(150) NOT NULL,
    "diem_cuoi_cung" DECIMAL(5,2),
    "xep_loai" VARCHAR(30),
    "luong_p1_snapshot" DECIMAL(15,2),
    "luong_p2_toi_da_snapshot" DECIMAL(15,2),
    "luong_p2_thuc_nhan" DECIMAL(15,2),
    "trang_thai" "TrangThaiPhieuDanhGiaNangLuc" NOT NULL DEFAULT 'WAITING_EMPLOYEE',
    "reopen_count" INTEGER NOT NULL DEFAULT 0,
    "employee_submitted_at" TIMESTAMP(3),
    "manager_submitted_at" TIMESTAMP(3),
    "calculated_at" TIMESTAMP(3),
    "published_at" TIMESTAMP(3),
    "reopened_at" TIMESTAMP(3),
    "locked_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "phieu_danh_gia_nang_luc_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "chi_tiet_phieu_danh_gia_nang_luc" (
    "id" VARCHAR(20) NOT NULL,
    "id_phieu" VARCHAR(20) NOT NULL,
    "id_tieu_chi" VARCHAR(10),
    "ten_tieu_chi_snapshot" VARCHAR(150) NOT NULL,
    "trong_so_snapshot" DECIMAL(5,2) NOT NULL,
    "diem_toi_da_snapshot" INTEGER NOT NULL DEFAULT 10,
    "diem_tu_danh_gia" INTEGER,
    "nhan_xet_tu_danh_gia" TEXT,
    "diem_quan_ly" INTEGER,
    "nhan_xet_quan_ly" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "chi_tiet_phieu_danh_gia_nang_luc_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "phan_hoi_danh_gia_nang_luc" (
    "id" VARCHAR(25) NOT NULL,
    "id_phieu" VARCHAR(20) NOT NULL,
    "cccd_nv" CHAR(12) NOT NULL,
    "ly_do" TEXT NOT NULL,
    "attachment" VARCHAR(500),
    "trang_thai" "TrangThaiPhanHoiDanhGiaNangLuc" NOT NULL DEFAULT 'OPEN',
    "phan_hoi_xu_ly" TEXT,
    "cccd_nguoi_xu_ly" CHAR(12),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolved_at" TIMESTAMP(3),

    CONSTRAINT "phan_hoi_danh_gia_nang_luc_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "mau_danh_gia_nang_luc_ten_mau_key" ON "mau_danh_gia_nang_luc"("ten_mau");

-- CreateIndex
CREATE INDEX "chi_tiet_mau_danh_gia_nang_luc_id_tieu_chi_idx" ON "chi_tiet_mau_danh_gia_nang_luc"("id_tieu_chi");

-- CreateIndex
CREATE UNIQUE INDEX "chi_tiet_mau_danh_gia_nang_luc_id_mau_id_tieu_chi_key" ON "chi_tiet_mau_danh_gia_nang_luc"("id_mau", "id_tieu_chi");

-- CreateIndex
CREATE UNIQUE INDEX "ky_danh_gia_nang_luc_ma_ky_key" ON "ky_danh_gia_nang_luc"("ma_ky");

-- CreateIndex
CREATE INDEX "ky_danh_gia_nang_luc_trang_thai_idx" ON "ky_danh_gia_nang_luc"("trang_thai");

-- CreateIndex
CREATE INDEX "ky_danh_gia_nang_luc_ngay_bat_dau_ngay_ket_thuc_idx" ON "ky_danh_gia_nang_luc"("ngay_bat_dau", "ngay_ket_thuc");

-- CreateIndex
CREATE INDEX "ky_danh_gia_nang_luc_pb_id_pb_idx" ON "ky_danh_gia_nang_luc_pb"("id_pb");

-- CreateIndex
CREATE INDEX "ky_danh_gia_nang_luc_cv_id_chuc_vu_idx" ON "ky_danh_gia_nang_luc_cv"("id_chuc_vu");

-- CreateIndex
CREATE INDEX "danh_sach_nv_danh_gia_nang_luc_trang_thai_idx" ON "danh_sach_nv_danh_gia_nang_luc"("trang_thai");

-- CreateIndex
CREATE UNIQUE INDEX "danh_sach_nv_danh_gia_nang_luc_id_ky_cccd_nv_key" ON "danh_sach_nv_danh_gia_nang_luc"("id_ky", "cccd_nv");

-- CreateIndex
CREATE INDEX "phieu_danh_gia_nang_luc_cccd_manager_idx" ON "phieu_danh_gia_nang_luc"("cccd_manager");

-- CreateIndex
CREATE INDEX "phieu_danh_gia_nang_luc_trang_thai_idx" ON "phieu_danh_gia_nang_luc"("trang_thai");

-- CreateIndex
CREATE UNIQUE INDEX "phieu_danh_gia_nang_luc_id_ky_cccd_nv_key" ON "phieu_danh_gia_nang_luc"("id_ky", "cccd_nv");

-- CreateIndex
CREATE INDEX "chi_tiet_phieu_danh_gia_nang_luc_id_phieu_idx" ON "chi_tiet_phieu_danh_gia_nang_luc"("id_phieu");

-- CreateIndex
CREATE INDEX "chi_tiet_phieu_danh_gia_nang_luc_id_tieu_chi_idx" ON "chi_tiet_phieu_danh_gia_nang_luc"("id_tieu_chi");

-- CreateIndex
CREATE INDEX "phan_hoi_danh_gia_nang_luc_id_phieu_idx" ON "phan_hoi_danh_gia_nang_luc"("id_phieu");

-- CreateIndex
CREATE INDEX "phan_hoi_danh_gia_nang_luc_cccd_nv_idx" ON "phan_hoi_danh_gia_nang_luc"("cccd_nv");

-- CreateIndex
CREATE INDEX "phan_hoi_danh_gia_nang_luc_trang_thai_idx" ON "phan_hoi_danh_gia_nang_luc"("trang_thai");

-- AddForeignKey
ALTER TABLE "chi_tiet_mau_danh_gia_nang_luc" ADD CONSTRAINT "chi_tiet_mau_danh_gia_nang_luc_id_mau_fkey" FOREIGN KEY ("id_mau") REFERENCES "mau_danh_gia_nang_luc"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "chi_tiet_mau_danh_gia_nang_luc" ADD CONSTRAINT "chi_tiet_mau_danh_gia_nang_luc_id_tieu_chi_fkey" FOREIGN KEY ("id_tieu_chi") REFERENCES "danh_muc_tieu_chi"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ky_danh_gia_nang_luc" ADD CONSTRAINT "ky_danh_gia_nang_luc_id_mau_fkey" FOREIGN KEY ("id_mau") REFERENCES "mau_danh_gia_nang_luc"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ky_danh_gia_nang_luc_pb" ADD CONSTRAINT "ky_danh_gia_nang_luc_pb_id_ky_fkey" FOREIGN KEY ("id_ky") REFERENCES "ky_danh_gia_nang_luc"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ky_danh_gia_nang_luc_pb" ADD CONSTRAINT "ky_danh_gia_nang_luc_pb_id_pb_fkey" FOREIGN KEY ("id_pb") REFERENCES "phong_ban"("id_pb") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ky_danh_gia_nang_luc_cv" ADD CONSTRAINT "ky_danh_gia_nang_luc_cv_id_ky_fkey" FOREIGN KEY ("id_ky") REFERENCES "ky_danh_gia_nang_luc"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ky_danh_gia_nang_luc_cv" ADD CONSTRAINT "ky_danh_gia_nang_luc_cv_id_chuc_vu_fkey" FOREIGN KEY ("id_chuc_vu") REFERENCES "chuc_vu"("id_chuc_vu") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "danh_sach_nv_danh_gia_nang_luc" ADD CONSTRAINT "danh_sach_nv_danh_gia_nang_luc_id_ky_fkey" FOREIGN KEY ("id_ky") REFERENCES "ky_danh_gia_nang_luc"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "danh_sach_nv_danh_gia_nang_luc" ADD CONSTRAINT "danh_sach_nv_danh_gia_nang_luc_cccd_nv_fkey" FOREIGN KEY ("cccd_nv") REFERENCES "nhan_vien"("cccd") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "phieu_danh_gia_nang_luc" ADD CONSTRAINT "phieu_danh_gia_nang_luc_id_ky_fkey" FOREIGN KEY ("id_ky") REFERENCES "ky_danh_gia_nang_luc"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "phieu_danh_gia_nang_luc" ADD CONSTRAINT "phieu_danh_gia_nang_luc_cccd_nv_fkey" FOREIGN KEY ("cccd_nv") REFERENCES "nhan_vien"("cccd") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "phieu_danh_gia_nang_luc" ADD CONSTRAINT "phieu_danh_gia_nang_luc_cccd_manager_fkey" FOREIGN KEY ("cccd_manager") REFERENCES "nhan_vien"("cccd") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "chi_tiet_phieu_danh_gia_nang_luc" ADD CONSTRAINT "chi_tiet_phieu_danh_gia_nang_luc_id_phieu_fkey" FOREIGN KEY ("id_phieu") REFERENCES "phieu_danh_gia_nang_luc"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "chi_tiet_phieu_danh_gia_nang_luc" ADD CONSTRAINT "chi_tiet_phieu_danh_gia_nang_luc_id_tieu_chi_fkey" FOREIGN KEY ("id_tieu_chi") REFERENCES "danh_muc_tieu_chi"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "phan_hoi_danh_gia_nang_luc" ADD CONSTRAINT "phan_hoi_danh_gia_nang_luc_id_phieu_fkey" FOREIGN KEY ("id_phieu") REFERENCES "phieu_danh_gia_nang_luc"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "phan_hoi_danh_gia_nang_luc" ADD CONSTRAINT "phan_hoi_danh_gia_nang_luc_cccd_nv_fkey" FOREIGN KEY ("cccd_nv") REFERENCES "nhan_vien"("cccd") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "phan_hoi_danh_gia_nang_luc" ADD CONSTRAINT "phan_hoi_danh_gia_nang_luc_cccd_nguoi_xu_ly_fkey" FOREIGN KEY ("cccd_nguoi_xu_ly") REFERENCES "nhan_vien"("cccd") ON DELETE SET NULL ON UPDATE CASCADE;

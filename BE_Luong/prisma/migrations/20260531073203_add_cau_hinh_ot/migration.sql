-- AlterTable
ALTER TABLE "quyet_dinh_thuong_phat" ALTER COLUMN "updated_at" DROP DEFAULT;

-- CreateTable
CREATE TABLE "cau_hinh_ot" (
    "id_cau_hinh_ot" VARCHAR(10) NOT NULL,
    "ten_cau_hinh" VARCHAR(100) NOT NULL,
    "loai_ot" VARCHAR(30) NOT NULL,
    "he_so" DECIMAL(5,2) NOT NULL,
    "gio_bat_dau" VARCHAR(5),
    "gio_ket_thuc" VARCHAR(5),
    "co_tinh_thue" BOOLEAN NOT NULL DEFAULT true,
    "mo_ta" TEXT,
    "ngay_ap_dung" DATE NOT NULL,
    "ngay_ket_thuc" DATE,
    "trang_thai" VARCHAR(20) NOT NULL DEFAULT 'AP_DUNG',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cau_hinh_ot_pkey" PRIMARY KEY ("id_cau_hinh_ot")
);

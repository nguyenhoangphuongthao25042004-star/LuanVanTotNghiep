import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client/index";
import { PrismaPg } from "@prisma/adapter-pg";
import { seedChamCong } from "./seedChamCong";
import { seedPayroll } from "./seedPayroll";
import { seedBhxh2024Extension } from "./seedBhxh2024Extension";

const bcrypt = require("bcrypt");

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

const SEED_RANDOM_SEED = 4504;
const SEED_NOW = new Date("2026-06-01T00:00:00.000Z");
const BCRYPT_SALT = "$2b$10$abcdefghijklmnopqrstuu";

const createSeededRandom = (seed: number) => {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
};

Math.random = createSeededRandom(SEED_RANDOM_SEED);

const SEEDED_TABLES = [
  "phieu_luong",
  "ky_luong",
  "bang_cong_thang",
  "don_ot",
  "don_bo_sung_cong",
  "ngay_cong",
  "log_cham_cong",
  "phan_ca_nhan_vien",
  "ca_lam_viec",
  "ky_cong",
  "chi_tiet_gan_kpi_p3",
  "gan_kpi_p3",
  "danh_muc_kpi_p3",
  "cau_hinh_he_so_p3",
  "chi_tiet_danh_gia_p2",
  "phieu_danh_gia_p2",
  "cau_hinh_tieu_chi_nhom_chuc_danh",
  "cau_hinh_tieu_chi_chuc_vu",
  "danh_muc_tieu_chi",
  "nhom_danh_gia_p2",
  "chi_tiet_de_xuat_thuong_phat",
  "de_xuat_thuong_phat",
  "quyet_dinh_thuong_phat",
  "don_nghi_phep",
  "nv_doi_tuong",
  "han_muc_nghi_phep_nv",
  "lich_su_thue_tncn",
  "lich_su_khau_tru_khac_nv",
  "lich_su_bao_hiem_nv",
  "tai_khoan_ngan_hang",
  "than_nhan",
  "tnhan_nvien",
  "tai_khoan",
  "nhan_vien",
  "quyet_dinh_luong",
  "quyet_dinh_nhan_su",
  "phu_cap",
  "doi_tuong_phu_cap",
  "muc_thuong_phat",
  "loai_thuong_phat",
  "cau_hinh_ot",
  "chinh_sach_nghi_phep",
  "doi_tuong_nghi_phep",
  "loai_nghi_phep",
  "ngay_nghi_le",
  "giam_tru_gia_canh",
  "bac_thue_tncn",
  "khau_tru_khac",
  "bao_hiem",
  "loai_khau_tru",
  "loai_phu_cap",
  "loai_qd_luong",
  "loai_qd_nhan_su",
  "bang_luong_chuc_vu",
  "cau_hinh_luong_p1_chuc_vu",
  "cau_hinh_luong",
  "moi_quan_he",
  "vai_tro",
  "ngan_hang",
  "phong_ban",
  "chuc_vu",
  "nhom_chuc_danh",
];

// ============================================
// 1. HÀM HỖ TRỢ TẠO DỮ LIỆU THEO ĐÚNG QUY ĐỊNH THỰC TẾ
// ============================================

// Mã tỉnh/thành theo quy định (3 số)
const PROVINCES = {
  "Hà Nội": { code3: "001", code2: "01" },
  "TP Hồ Chí Minh": { code3: "079", code2: "79" },
  "Đà Nẵng": { code3: "048", code2: "48" },
  "Hải Phòng": { code3: "031", code2: "31" },
  "Bình Dương": { code3: "074", code2: "74" },
  "Đồng Nai": { code3: "070", code2: "70" },
  "Cần Thơ": { code3: "092", code2: "92" },
  "Khánh Hòa": { code3: "056", code2: "56" },
  "Quảng Ninh": { code3: "022", code2: "22" },
  "Nghệ An": { code3: "040", code2: "40" },
  "Bình Định": { code3: "052", code2: "52" },
  "Thừa Thiên Huế": { code3: "054", code2: "54" },
  "Lâm Đồng": { code3: "068", code2: "68" },
  "Bà Rịa - Vũng Tàu": { code3: "077", code2: "77" },
  "Long An": { code3: "080", code2: "80" },
};

// Đối tượng BHYT theo quy định
const BHYT_OBJECTS = {
  DN: { code: "DN", name: "Người lao động trong doanh nghiệp", level: "1" },
  HC: { code: "HC", name: "Cán bộ, công chức nhà nước", level: "2" },
  CC: { code: "CC", name: "Công chức xã phường", level: "3" },
  TB: { code: "TB", name: "Thân nhân quân đội", level: "4" },
  CB: { code: "CB", name: "Cán bộ hưu trí", level: "5" },
};

// Họ và tên thật
const FIRST_NAMES = [
  "Nguyễn",
  "Trần",
  "Lê",
  "Phạm",
  "Hoàng",
  "Huỳnh",
  "Võ",
  "Đặng",
  "Bùi",
  "Đỗ",
  "Ngô",
  "Dương",
  "Lý",
  "Vũ",
  "Phan",
  "Trương",
  "Quách",
  "Mai",
  "Lương",
  "Châu",
];

const MIDDLE_NAMES_MALE = [
  "Văn",
  "Hữu",
  "Đức",
  "Minh",
  "Quốc",
  "Bảo",
  "Công",
  "Thành",
  "Gia",
  "Huy",
];
const MIDDLE_NAMES_FEMALE = [
  "Thị",
  "Ngọc",
  "Thanh",
  "Kim",
  "Thu",
  "Hồng",
  "Mỹ",
  "Lan",
  "Phương",
  "Như",
];

const LAST_NAMES = [
  "Anh",
  "Bình",
  "Cường",
  "Dũng",
  "Em",
  "Phượng",
  "Giang",
  "Hà",
  "In",
  "Khánh",
  "Linh",
  "Mỹ",
  "Nghĩa",
  "Oanh",
  "Phúc",
  "Quyên",
  "Sơn",
  "Thủy",
  "Tín",
  "Út",
];

// Tên phường/xã thật
const WARDS = [
  "Phường 1",
  "Phường 2",
  "Phường 3",
  "Phường 4",
  "Phường 5",
  "Phường 6",
  "Phường 7",
  "Phường 8",
  "Phường 9",
  "Phường 10",
  "Phường 11",
  "Phường 12",
];
const DISTRICTS = [
  "Quận 1",
  "Quận 2",
  "Quận 3",
  "Quận 4",
  "Quận 5",
  "Quận 6",
  "Quận 7",
  "Quận 8",
  "Quận 9",
  "Quận 10",
  "Quận 11",
  "Quận 12",
  "Quận Bình Thạnh",
  "Quận Tân Bình",
  "Quận Tân Phú",
  "Quận Phú Nhuận",
  "Quận Gò Vấp",
  "Huyện Hóc Môn",
  "Huyện Củ Chi",
  "Huyện Nhà Bè",
];

// Danh sách ngân hàng thật
const BANKS = [
  { name: "Vietcombank", code: "VCB" },
  { name: "Techcombank", code: "TCB" },
  { name: "BIDV", code: "BIDV" },
  { name: "VietinBank", code: "CTG" },
  { name: "Agribank", code: "VB" },
  { name: "MB Bank", code: "MBB" },
  { name: "Sacombank", code: "STB" },
  { name: "VPBank", code: "VPB" },
  { name: "ACB", code: "ACB" },
  { name: "SHB", code: "SHB" },
];

/**
 * Hàm tạo CCCD đúng chuẩn 12 số theo quy định
 * Format: 3 số mã tỉnh + 1 số thế kỷ/giới tính + 2 số năm sinh + 6 số ngẫu nhiên
 */
function generateCCCD(
  provinceCode: string,
  gender: boolean,
  birthDate: Date,
): string {
  const birthYear = birthDate.getFullYear();
  const century = Math.floor(birthYear / 100);

  // Mã thế kỷ và giới tính (quy định mới từ 2016)
  let genderCenturyCode: string;
  if (century === 19) {
    // 1900-1999
    genderCenturyCode = gender ? "1" : "0";
  } else if (century === 20) {
    // 2000-2099
    genderCenturyCode = gender ? "3" : "2";
  } else if (century === 21) {
    // 2100-2199
    genderCenturyCode = gender ? "5" : "4";
  } else {
    genderCenturyCode = "0";
  }

  const yearTwoDigits = birthYear.toString().slice(-2);
  const random = Math.floor(100000 + Math.random() * 900000).toString();

  return `${provinceCode}${genderCenturyCode}${yearTwoDigits}${random}`;
}

/**
 * Hàm tạo BHYT đúng chuẩn 15 ký tự
 * Format: 2 đối tượng + 1 mức hưởng + 2 mã tỉnh + 10 số cuối CCCD
 */
function generateBHYT(cccd: string, provinceCode2: string): string {
  const objectCodes = Object.keys(BHYT_OBJECTS);
  const objectCode =
    objectCodes[Math.floor(Math.random() * objectCodes.length)];
  const benefitLevel = Math.floor(Math.random() * 5 + 1).toString(); // 1-5
  const last10OfCCCD = cccd.slice(-10);

  return `${objectCode}${benefitLevel}${provinceCode2}${last10OfCCCD}`;
}

/**
 * Tạo số điện thoại hợp lệ
 */
function generatePhone(): string {
  const prefixes = [
    "091",
    "098",
    "097",
    "096",
    "095",
    "094",
    "093",
    "092",
    "090",
    "089",
    "088",
    "087",
    "086",
    "085",
    "084",
    "083",
    "082",
    "081",
    "079",
    "078",
    "077",
    "076",
    "075",
    "074",
    "073",
    "072",
    "071",
    "070",
  ];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const number = Math.floor(Math.random() * 10000000)
    .toString()
    .padStart(7, "0");
  return `${prefix}${number}`;
}

/**
 * Tạo email theo tên thật
 */
function generateEmail(fullName: string, employeeId: number): string {
  const base = removeVietnameseTones(fullName)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .trim()
    .replace(/\s+/g, ".");
  return `${base}.${employeeId}@company.com.vn`;
}

/**
 * Loại bỏ dấu tiếng Việt
 */
function removeVietnameseTones(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
}

/**
 * Tạo tên đầy đủ
 */
function generateFullName(gender: boolean): string {
  const firstName = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
  const middleNames = gender ? MIDDLE_NAMES_MALE : MIDDLE_NAMES_FEMALE;
  const middleName =
    middleNames[Math.floor(Math.random() * middleNames.length)];
  const lastName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
  return `${firstName} ${middleName} ${lastName}`;
}

/**
 * Tạo ngày sinh ngẫu nhiên (1980-2005)
 */
function generateBirthDate(): Date {
  const year = 1980 + Math.floor(Math.random() * 26); // 1980-2005
  const month = Math.floor(Math.random() * 12);
  const day = Math.floor(Math.random() * 28) + 1;
  return new Date(year, month, day);
}

/**
 * Tạo địa chỉ chi tiết
 */
function generateAddress(provinceName: string): string {
  const houseNumber = Math.floor(Math.random() * 200) + 1;
  const ward = WARDS[Math.floor(Math.random() * WARDS.length)];
  const district = DISTRICTS[Math.floor(Math.random() * DISTRICTS.length)];
  return `${houseNumber}, ${ward}, ${district}, ${provinceName}`;
}

/**
 * Tạo số tài khoản ngân hàng
 */
function generateBankAccount(bankCode: string, employeeId: number): string {
  const random = Math.floor(Math.random() * 100000000000)
    .toString()
    .padStart(11, "0");
  return `${bankCode}${employeeId.toString().padStart(6, "0")}${random.slice(-5)}`;
}

// ============================================
// 2. DỮ LIỆU MẪU NHÂN VIÊN CHI TIẾT
// ============================================

interface EmployeeProfile {
  ho_ten: string;
  chuc_vu_id: string;
  phong_ban_id: string;
  bac_luong_id: string;
  role: string;
  gender: boolean;
  chuyen_nganh: string;
  is_manager: boolean;
  luong_co_ban: number;
}

const EMPLOYEE_PROFILES: Omit<EmployeeProfile, "gender">[] = [
  {
    ho_ten: "Nguyễn Văn An",
    chuc_vu_id: "GD",
    phong_ban_id: "BGĐ",
    bac_luong_id: "B2",
    role: "admin",
    chuyen_nganh: "Quản trị kinh doanh",
    is_manager: true,
    luong_co_ban: 35000000,
  },
  {
    ho_ten: "Trần Thị Bình",
    chuc_vu_id: "PGD",
    phong_ban_id: "BGĐ",
    bac_luong_id: "B1",
    role: "giám đốc",
    chuyen_nganh: "Kế toán",
    is_manager: true,
    luong_co_ban: 25000000,
  },
  {
    ho_ten: "Lê Văn Cường",
    chuc_vu_id: "TP",
    phong_ban_id: "HCNS",
    bac_luong_id: "B2",
    role: "trưởng phòng",
    chuyen_nganh: "Quản trị nhân sự",
    is_manager: true,
    luong_co_ban: 22000000,
  },
  {
    ho_ten: "Phạm Thị Dung",
    chuc_vu_id: "KT",
    phong_ban_id: "KT",
    bac_luong_id: "B1",
    role: "kế toán",
    chuyen_nganh: "Kế toán",
    is_manager: true,
    luong_co_ban: 20000000,
  },
  {
    ho_ten: "Hoàng Văn Em",
    chuc_vu_id: "NS",
    phong_ban_id: "HCNS",
    bac_luong_id: "B1",
    role: "hr",
    chuyen_nganh: "Quản trị nhân sự",
    is_manager: false,
    luong_co_ban: 9000000,
  },
  {
    ho_ten: "Huỳnh Thị Phượng",
    chuc_vu_id: "TP",
    phong_ban_id: "IT",
    bac_luong_id: "B2",
    role: "trưởng phòng",
    chuyen_nganh: "Công nghệ thông tin",
    is_manager: true,
    luong_co_ban: 22000000,
  },
  {
    ho_ten: "Võ Văn Giang",
    chuc_vu_id: "TP",
    phong_ban_id: "KD",
    bac_luong_id: "B1",
    role: "trưởng phòng",
    chuyen_nganh: "Marketing",
    is_manager: true,
    luong_co_ban: 18000000,
  },
  {
    ho_ten: "Đặng Thị Hà",
    chuc_vu_id: "TP",
    phong_ban_id: "KT",
    bac_luong_id: "B1",
    role: "kế toán",
    chuyen_nganh: "Kế toán",
    is_manager: true,
    luong_co_ban: 18000000,
  },
  {
    ho_ten: "Bùi Văn In",
    chuc_vu_id: "PP",
    phong_ban_id: "HCNS",
    bac_luong_id: "B1",
    role: "nhân viên",
    chuyen_nganh: "Luật",
    is_manager: false,
    luong_co_ban: 15000000,
  },
  {
    ho_ten: "Đỗ Thị Khánh",
    chuc_vu_id: "PP",
    phong_ban_id: "IT",
    bac_luong_id: "B1",
    role: "nhân viên",
    chuyen_nganh: "Công nghệ thông tin",
    is_manager: false,
    luong_co_ban: 15000000,
  },
  {
    ho_ten: "Ngô Văn Linh",
    chuc_vu_id: "IT",
    phong_ban_id: "IT",
    bac_luong_id: "B2",
    role: "nhân viên",
    chuyen_nganh: "Công nghệ thông tin",
    is_manager: false,
    luong_co_ban: 15000000,
  },
  {
    ho_ten: "Dương Thị Mỹ",
    chuc_vu_id: "IT",
    phong_ban_id: "IT",
    bac_luong_id: "B1",
    role: "nhân viên",
    chuyen_nganh: "Công nghệ thông tin",
    is_manager: false,
    luong_co_ban: 12000000,
  },
  {
    ho_ten: "Lý Văn Nghĩa",
    chuc_vu_id: "KD",
    phong_ban_id: "KD",
    bac_luong_id: "B1",
    role: "nhân viên",
    chuyen_nganh: "Marketing",
    is_manager: false,
    luong_co_ban: 9000000,
  },
  {
    ho_ten: "Vũ Thị Oanh",
    chuc_vu_id: "KD",
    phong_ban_id: "KD",
    bac_luong_id: "B1",
    role: "nhân viên",
    chuyen_nganh: "Quản trị kinh doanh",
    is_manager: false,
    luong_co_ban: 9000000,
  },
  {
    ho_ten: "Phan Văn Phúc",
    chuc_vu_id: "MK",
    phong_ban_id: "MK",
    bac_luong_id: "B1",
    role: "nhân viên",
    chuyen_nganh: "Marketing",
    is_manager: false,
    luong_co_ban: 9000000,
  },
  {
    ho_ten: "Trương Thị Quyên",
    chuc_vu_id: "MK",
    phong_ban_id: "MK",
    bac_luong_id: "B1",
    role: "nhân viên",
    chuyen_nganh: "Marketing",
    is_manager: false,
    luong_co_ban: 9000000,
  },
  {
    ho_ten: "Quách Văn Sơn",
    chuc_vu_id: "HC",
    phong_ban_id: "HCNS",
    bac_luong_id: "B1",
    role: "nhân viên",
    chuyen_nganh: "Luật",
    is_manager: false,
    luong_co_ban: 9000000,
  },
  {
    ho_ten: "Mai Thị Thủy",
    chuc_vu_id: "KTV",
    phong_ban_id: "KT",
    bac_luong_id: "B1",
    role: "nhân viên",
    chuyen_nganh: "Kế toán",
    is_manager: false,
    luong_co_ban: 10000000,
  },
  {
    ho_ten: "Lương Văn Tín",
    chuc_vu_id: "NV",
    phong_ban_id: "HCNS",
    bac_luong_id: "B1",
    role: "nhân viên",
    chuyen_nganh: "Quản trị nhân sự",
    is_manager: false,
    luong_co_ban: 8000000,
  },
  {
    ho_ten: "Châu Thị Út",
    chuc_vu_id: "NV",
    phong_ban_id: "KD",
    bac_luong_id: "B1",
    role: "nhân viên",
    chuyen_nganh: "Marketing",
    is_manager: false,
    luong_co_ban: 8000000,
  },
];

// ============================================
// 3. MAIN SEED FUNCTION
// ============================================

async function main() {
  console.log("🌱 BẮT ĐẦU SEED DỮ LIỆU...\n");

  console.log("🧹 Dọn sạch dữ liệu seed cũ...");
  await prisma.$executeRawUnsafe(
    `TRUNCATE TABLE ${SEEDED_TABLES.map((table) => `"${table}"`).join(", ")} RESTART IDENTITY CASCADE`,
  );

  // ============================================
  // BƯỚC 1: DỮ LIỆU NỀN TẢNG (KHÔNG PHỤ THUỘC)
  // ============================================

  console.log("📌 1. TẠO DỮ LIỆU NỀN TẢNG...");

  // 1.1 Tạo nhóm chức danh
  console.log("   ├─ Tạo nhóm chức danh...");
  await prisma.nhom_chuc_danh.createMany({
    data: [
      {
        id_nhom_chuc_danh: "NCD_BGĐ",
        ten_nhom: "Ban giám đốc",
        mo_ta: "Nhóm chức danh điều hành và phê duyệt chiến lược công ty",
      },
      {
        id_nhom_chuc_danh: "NCD_IT",
        ten_nhom: "Công nghệ thông tin",
        mo_ta: "Nhóm chức danh phát triển, vận hành và bảo mật hệ thống",
      },
      {
        id_nhom_chuc_danh: "NCD_HCNS",
        ten_nhom: "Hành chính - Nhân sự",
        mo_ta: "Nhóm chức danh phụ trách nhân sự, hành chính và pháp chế nội bộ",
      },
      {
        id_nhom_chuc_danh: "NCD_TC",
        ten_nhom: "Tài chính - Kế toán",
        mo_ta: "Nhóm chức danh quản lý kế toán, tài chính và kiểm soát chi phí",
      },
      {
        id_nhom_chuc_danh: "NCD_KD",
        ten_nhom: "Kinh doanh - Marketing",
        mo_ta: "Nhóm chức danh phát triển thị trường, doanh thu và thương hiệu",
      },
      {
        id_nhom_chuc_danh: "NCD_CH",
        ten_nhom: "Vận hành chung",
        mo_ta: "Nhóm chức danh hỗ trợ vận hành thường xuyên của công ty",
      },
    ],
    skipDuplicates: true,
  });

  // 1.2 Tạo chức vụ
  console.log("   ├─ Tạo chức vụ...");
  const chucVus = await prisma.chuc_vu.createMany({
    data: [
      {
        id_chuc_vu: "GD",
        id_nhom_chuc_danh: "NCD_BGĐ",
        ten_chuc_vu: "Giám đốc",
        luong_p2_toi_da: 12000000,
        mo_ta: "Chịu trách nhiệm điều hành toàn công ty",
        trang_thai: "hoat_dong",
      },
      {
        id_chuc_vu: "PGD",
        id_nhom_chuc_danh: "NCD_BGĐ",
        ten_chuc_vu: "Phó Giám đốc",
        luong_p2_toi_da: 10000000,
        mo_ta: "Phối hợp điều hành các mảng nghiệp vụ trọng yếu",
        trang_thai: "hoat_dong",
      },
      {
        id_chuc_vu: "TP",
        id_nhom_chuc_danh: "NCD_CH",
        ten_chuc_vu: "Trưởng phòng",
        luong_p2_toi_da: 7000000,
        mo_ta: "Quản lý kế hoạch, nhân sự và kết quả của phòng ban",
        trang_thai: "hoat_dong",
      },
      {
        id_chuc_vu: "PP",
        id_nhom_chuc_danh: "NCD_CH",
        ten_chuc_vu: "Phó phòng",
        luong_p2_toi_da: 5500000,
        mo_ta: "Hỗ trợ trưởng phòng theo dõi và điều phối công việc",
        trang_thai: "hoat_dong",
      },
      {
        id_chuc_vu: "KT",
        id_nhom_chuc_danh: "NCD_TC",
        ten_chuc_vu: "Kế toán trưởng",
        luong_p2_toi_da: 6500000,
        mo_ta: "Kiểm soát nghiệp vụ kế toán, báo cáo và tuân thủ tài chính",
        trang_thai: "hoat_dong",
      },
      {
        id_chuc_vu: "KTV",
        id_nhom_chuc_danh: "NCD_TC",
        ten_chuc_vu: "Kế toán viên",
        luong_p2_toi_da: 3500000,
        mo_ta: "Thực hiện hạch toán, chứng từ và báo cáo kế toán định kỳ",
        trang_thai: "hoat_dong",
      },
      {
        id_chuc_vu: "HC",
        id_nhom_chuc_danh: "NCD_HCNS",
        ten_chuc_vu: "Chuyên viên hành chính",
        luong_p2_toi_da: 3000000,
        mo_ta: "Quản lý hồ sơ, hành chính văn phòng và dịch vụ nội bộ",
        trang_thai: "hoat_dong",
      },
      {
        id_chuc_vu: "NS",
        id_nhom_chuc_danh: "NCD_HCNS",
        ten_chuc_vu: "Chuyên viên nhân sự",
        luong_p2_toi_da: 3500000,
        mo_ta: "Phụ trách tuyển dụng, hồ sơ lao động và chính sách nhân sự",
        trang_thai: "hoat_dong",
      },
      {
        id_chuc_vu: "IT",
        id_nhom_chuc_danh: "NCD_IT",
        ten_chuc_vu: "Kỹ sư công nghệ thông tin",
        luong_p2_toi_da: 5000000,
        mo_ta: "Phát triển, tích hợp và vận hành hệ thống phần mềm",
        trang_thai: "hoat_dong",
      },
      {
        id_chuc_vu: "KD",
        id_nhom_chuc_danh: "NCD_KD",
        ten_chuc_vu: "Chuyên viên kinh doanh",
        luong_p2_toi_da: 4000000,
        mo_ta: "Tìm kiếm khách hàng, chăm sóc doanh thu và cơ hội bán hàng",
        trang_thai: "hoat_dong",
      },
      {
        id_chuc_vu: "MK",
        id_nhom_chuc_danh: "NCD_KD",
        ten_chuc_vu: "Chuyên viên Marketing",
        luong_p2_toi_da: 4000000,
        mo_ta: "Triển khai nội dung, chiến dịch và hoạt động thương hiệu",
        trang_thai: "hoat_dong",
      },
      {
        id_chuc_vu: "NV",
        id_nhom_chuc_danh: "NCD_CH",
        ten_chuc_vu: "Nhân viên",
        luong_p2_toi_da: 2500000,
        mo_ta: "Thực hiện các công việc chuyên môn theo phân công",
        trang_thai: "hoat_dong",
      },
    ],
    skipDuplicates: true,
  });

  // 1.3 Tạo danh mục tiêu chí năng lực P2
  console.log("   ├─ Tạo danh mục tiêu chí năng lực P2...");
  await prisma.nhom_danh_gia_p2.createMany({
    data: [
      { id: "P2_NL", ten_nhom: "Nang luc chuyen mon", mo_ta: "Nhom tieu chi ve chuyen mon va chat luong", trong_so: 45 },
      { id: "P2_HT", ten_nhom: "Hop tac va xu ly", mo_ta: "Nhom tieu chi ve phoi hop va giai quyet van de", trong_so: 30 },
      { id: "P2_PT", ten_nhom: "Phat trien va lanh dao", mo_ta: "Nhom tieu chi ve cai tien va lanh dao", trong_so: 25 },
    ],
    skipDuplicates: true,
  });
  await prisma.danh_muc_tieu_chi.createMany({
    data: [
      {
        id: "TC_P2_01",
        ten_tieu_chi: "Năng lực chuyên môn",
        mo_ta: "Mức độ nắm vững kiến thức, công cụ và nghiệp vụ chính của vị trí",
      },
      {
        id: "TC_P2_02",
        ten_tieu_chi: "Chất lượng thực hiện công việc",
        mo_ta: "Độ chính xác, ổn định và khả năng hoàn thành đầu việc đúng cam kết",
      },
      {
        id: "TC_P2_03",
        ten_tieu_chi: "Giải quyết vấn đề",
        mo_ta: "Khả năng phân tích nguyên nhân, đề xuất phương án và xử lý tình huống",
      },
      {
        id: "TC_P2_04",
        ten_tieu_chi: "Hợp tác và giao tiếp",
        mo_ta: "Khả năng phối hợp, chia sẻ thông tin và giao tiếp hiệu quả",
      },
      {
        id: "TC_P2_05",
        ten_tieu_chi: "Chủ động cải tiến",
        mo_ta: "Tinh thần chủ động, học hỏi và cải tiến quy trình làm việc",
      },
      {
        id: "TC_P2_06",
        ten_tieu_chi: "Năng lực lãnh đạo",
        mo_ta: "Khả năng định hướng, phân công, theo dõi và phát triển đội nhóm",
      },
    ],
    skipDuplicates: true,
  });
  await prisma.danh_muc_tieu_chi.updateMany({
    where: { id: { in: ["TC_P2_01", "TC_P2_02"] } },
    data: { id_nhom_danh_gia_p2: "P2_NL" },
  });
  await prisma.danh_muc_tieu_chi.updateMany({
    where: { id: { in: ["TC_P2_03", "TC_P2_04"] } },
    data: { id_nhom_danh_gia_p2: "P2_HT" },
  });
  await prisma.danh_muc_tieu_chi.updateMany({
    where: { id: { in: ["TC_P2_05", "TC_P2_06"] } },
    data: { id_nhom_danh_gia_p2: "P2_PT" },
  });

  const tieuChiP2TheoChucVu = [
    { id_chuc_vu: "GD", weights: [["TC_P2_01", 20], ["TC_P2_02", 15], ["TC_P2_03", 20], ["TC_P2_04", 15], ["TC_P2_05", 10], ["TC_P2_06", 20]] },
    { id_chuc_vu: "PGD", weights: [["TC_P2_01", 20], ["TC_P2_02", 20], ["TC_P2_03", 20], ["TC_P2_04", 15], ["TC_P2_05", 10], ["TC_P2_06", 15]] },
    { id_chuc_vu: "TP", weights: [["TC_P2_01", 20], ["TC_P2_02", 20], ["TC_P2_03", 20], ["TC_P2_04", 15], ["TC_P2_05", 10], ["TC_P2_06", 15]] },
    { id_chuc_vu: "PP", weights: [["TC_P2_01", 25], ["TC_P2_02", 25], ["TC_P2_03", 20], ["TC_P2_04", 15], ["TC_P2_05", 10], ["TC_P2_06", 5]] },
    { id_chuc_vu: "KT", weights: [["TC_P2_01", 30], ["TC_P2_02", 25], ["TC_P2_03", 20], ["TC_P2_04", 10], ["TC_P2_05", 10], ["TC_P2_06", 5]] },
    { id_chuc_vu: "KTV", weights: [["TC_P2_01", 30], ["TC_P2_02", 30], ["TC_P2_03", 15], ["TC_P2_04", 15], ["TC_P2_05", 10]] },
    { id_chuc_vu: "HC", weights: [["TC_P2_01", 25], ["TC_P2_02", 30], ["TC_P2_03", 15], ["TC_P2_04", 20], ["TC_P2_05", 10]] },
    { id_chuc_vu: "NS", weights: [["TC_P2_01", 25], ["TC_P2_02", 25], ["TC_P2_03", 15], ["TC_P2_04", 25], ["TC_P2_05", 10]] },
    { id_chuc_vu: "IT", weights: [["TC_P2_01", 35], ["TC_P2_02", 25], ["TC_P2_03", 20], ["TC_P2_04", 10], ["TC_P2_05", 10]] },
    { id_chuc_vu: "KD", weights: [["TC_P2_01", 25], ["TC_P2_02", 20], ["TC_P2_03", 15], ["TC_P2_04", 25], ["TC_P2_05", 15]] },
    { id_chuc_vu: "MK", weights: [["TC_P2_01", 25], ["TC_P2_02", 20], ["TC_P2_03", 15], ["TC_P2_04", 20], ["TC_P2_05", 20]] },
    { id_chuc_vu: "NV", weights: [["TC_P2_01", 25], ["TC_P2_02", 30], ["TC_P2_03", 15], ["TC_P2_04", 20], ["TC_P2_05", 10]] },
  ] as const;

  console.log("   ├─ Tạo cấu hình trọng số tiêu chí P2 theo chức vụ...");
  for (const config of tieuChiP2TheoChucVu) {
    for (let i = 0; i < config.weights.length; i++) {
      const [idTieuChi, trongSo] = config.weights[i];
      await prisma.cau_hinh_tieu_chi_chuc_vu.upsert({
        where: {
          id_chuc_vu_id_tieu_chi: {
            id_chuc_vu: config.id_chuc_vu,
            id_tieu_chi: idTieuChi,
          },
        },
        update: { trong_so: trongSo },
        create: {
          id: `P2${config.id_chuc_vu}${String(i + 1).padStart(2, "0")}`,
          id_chuc_vu: config.id_chuc_vu,
          id_tieu_chi: idTieuChi,
          trong_so: trongSo,
        },
      });
    }
  }

  // 1.4 Tạo phòng ban
  console.log("   ├─ Tạo phòng ban...");
  const tieuChiP2TheoNhomChucDanh = [
    { id_nhom_chuc_danh: "NCD_BGĐ", weights: [["TC_P2_01", 20], ["TC_P2_02", 15], ["TC_P2_03", 20], ["TC_P2_04", 15], ["TC_P2_05", 10], ["TC_P2_06", 20]] },
    { id_nhom_chuc_danh: "NCD_IT", weights: [["TC_P2_01", 35], ["TC_P2_02", 25], ["TC_P2_03", 20], ["TC_P2_04", 10], ["TC_P2_05", 10]] },
    { id_nhom_chuc_danh: "NCD_HCNS", weights: [["TC_P2_01", 25], ["TC_P2_02", 25], ["TC_P2_03", 15], ["TC_P2_04", 25], ["TC_P2_05", 10]] },
    { id_nhom_chuc_danh: "NCD_TC", weights: [["TC_P2_01", 30], ["TC_P2_02", 25], ["TC_P2_03", 20], ["TC_P2_04", 10], ["TC_P2_05", 10], ["TC_P2_06", 5]] },
    { id_nhom_chuc_danh: "NCD_KD", weights: [["TC_P2_01", 25], ["TC_P2_02", 20], ["TC_P2_03", 15], ["TC_P2_04", 25], ["TC_P2_05", 15]] },
    { id_nhom_chuc_danh: "NCD_CH", weights: [["TC_P2_01", 25], ["TC_P2_02", 25], ["TC_P2_03", 15], ["TC_P2_04", 20], ["TC_P2_05", 10], ["TC_P2_06", 5]] },
  ] as const;

  console.log("   Tao cau hinh tieu chi P2 theo nhom chuc danh...");
  for (const config of tieuChiP2TheoNhomChucDanh) {
    for (let i = 0; i < config.weights.length; i++) {
      const [idTieuChi, trongSo] = config.weights[i];
      await prisma.cau_hinh_tieu_chi_nhom_chuc_danh.upsert({
        where: {
          id_nhom_chuc_danh_id_tieu_chi: {
            id_nhom_chuc_danh: config.id_nhom_chuc_danh,
            id_tieu_chi: idTieuChi,
          },
        },
        update: { trong_so: trongSo },
        create: {
          id: `P2G${config.id_nhom_chuc_danh.replace(/[^A-Z0-9]/g, "").slice(-5)}${String(i + 1).padStart(2, "0")}`.slice(0, 20),
          id_nhom_chuc_danh: config.id_nhom_chuc_danh,
          id_tieu_chi: idTieuChi,
          trong_so: trongSo,
        },
      });
    }
  }

  await prisma.phong_ban.createMany({
    data: [
      {
        id_pb: "BGĐ",
        ten_pb: "Ban Giám đốc",
        ngay_thanh_lap: new Date("2025-01-01"),
        trang_thai: "hoat_dong",
        mo_ta: "Quản lý điều hành công ty",
      },
      {
        id_pb: "HCNS",
        ten_pb: "Hành chính - Nhân sự",
        ngay_thanh_lap: new Date("2025-01-01"),
        trang_thai: "hoat_dong",
        mo_ta: "Quản lý nhân sự và hành chính",
      },
      {
        id_pb: "KT",
        ten_pb: "Kế toán - Tài chính",
        ngay_thanh_lap: new Date("2025-01-01"),
        trang_thai: "hoat_dong",
        mo_ta: "Quản lý tài chính kế toán",
      },
      {
        id_pb: "KD",
        ten_pb: "Kinh doanh",
        ngay_thanh_lap: new Date("2025-01-01"),
        trang_thai: "hoat_dong",
        mo_ta: "Phát triển kinh doanh",
      },
      {
        id_pb: "IT",
        ten_pb: "Công nghệ thông tin",
        ngay_thanh_lap: new Date("2025-06-01"),
        trang_thai: "hoat_dong",
        mo_ta: "Phát triển và vận hành hệ thống",
      },
      {
        id_pb: "MK",
        ten_pb: "Marketing",
        ngay_thanh_lap: new Date("2025-06-01"),
        trang_thai: "hoat_dong",
        mo_ta: "Quảng bá thương hiệu",
      },
    ],
    skipDuplicates: true,
  });

  // 1.3 Tạo loại quyết định nhân sự
  console.log("   ├─ Tạo loại quyết định nhân sự...");
  await prisma.loai_qd_nhan_su.createMany({
    data: [
      { id_loai_qd_ns: "TD", ten_loai_qd_ns: "Tuyển dụng" },
      { id_loai_qd_ns: "TDN", ten_loai_qd_ns: "Thuyên chuyển" },
      { id_loai_qd_ns: "CB", ten_loai_qd_ns: "Bổ nhiệm" },
      { id_loai_qd_ns: "NV", ten_loai_qd_ns: "Nghỉ việc" },
      { id_loai_qd_ns: "TT", ten_loai_qd_ns: "Tăng lương" },
    ],
    skipDuplicates: true,
  });

  // 1.4 Tạo loại quyết định lương
  console.log("   ├─ Tạo loại quyết định lương...");
  await prisma.loai_qd_luong.createMany({
    data: [
      { id_loai_qd_luong: "TL", ten_loai_qd_luong: "Tăng lương" },
      { id_loai_qd_luong: "GL", ten_loai_qd_luong: "Giảm lương" },
      { id_loai_qd_luong: "TD", ten_loai_qd_luong: "Tuyển dụng" },
      { id_loai_qd_luong: "DH", ten_loai_qd_luong: "Điều chỉnh" },
    ],
    skipDuplicates: true,
  });

  // 1.5 Tạo ngân hàng
  console.log("   ├─ Tạo ngân hàng...");
  const existingBanks = await prisma.ngan_hang.findMany({
    orderBy: { id_ngan_hang: "asc" },
  });

  if (existingBanks.length < BANKS.length) {
    await prisma.ngan_hang.createMany({
      data: BANKS.slice(existingBanks.length).map((bank) => ({
        ten_ngan_hang: bank.name,
      })),
    });
  }

  // 1.6 Tao cau hinh P1 va bang luong chuc vu
  console.log("   ├─ Tao cau hinh P1 va bang luong chuc vu...");
  await prisma.cau_hinh_luong.upsert({
    where: { id: "L2025" },
    update: {},
    create: {
      id: "L2025",
      bien_do: 20,
      so_bac: 5,
      trang_thai: "AP_DUNG",
    },
  });

  const salaryBandRatios = [
    { bac: 1, ty_le: 90 },
    { bac: 2, ty_le: 95 },
    { bac: 3, ty_le: 100 },
    { bac: 4, ty_le: 105 },
    { bac: 5, ty_le: 110 },
  ];

  const positionSalaryConfigs = [
    { id_chuc_vu: "GD", luong_muc_giua: 35000000 },
    { id_chuc_vu: "PGD", luong_muc_giua: 25000000 },
    { id_chuc_vu: "TP", luong_muc_giua: 22000000 },
    { id_chuc_vu: "PP", luong_muc_giua: 17000000 },
    { id_chuc_vu: "KT", luong_muc_giua: 20000000 },
    { id_chuc_vu: "NV", luong_muc_giua: 10000000 },
    { id_chuc_vu: "IT", luong_muc_giua: 15000000 },
    { id_chuc_vu: "KTV", luong_muc_giua: 12000000 },
    { id_chuc_vu: "HC", luong_muc_giua: 9000000 },
    { id_chuc_vu: "NS", luong_muc_giua: 9000000 },
    { id_chuc_vu: "KD", luong_muc_giua: 9000000 },
    { id_chuc_vu: "MK", luong_muc_giua: 9000000 },
  ];

  for (const position of positionSalaryConfigs) {
    const idChucVu = position.id_chuc_vu;
    const idCauHinhP1 = `P1_${idChucVu}`;

    await prisma.cau_hinh_luong_p1_chuc_vu.upsert({
      where: { id_cau_hinh_p1: idCauHinhP1 },
      update: {},
      create: {
        id_cau_hinh_p1: idCauHinhP1,
        id_chuc_vu: idChucVu,
        id_cau_hinh_luong: "L2025",
        luong_muc_giua: position.luong_muc_giua,
        ngay_tao: new Date("2025-01-01"),
        trang_thai: "AP_DUNG",
      },
    });

    for (const band of salaryBandRatios) {
      await prisma.bang_luong_chuc_vu.upsert({
        where: { id_bang_luong_cv: `BL_${idChucVu}_${band.bac}` },
        update: {},
        create: {
          id_bang_luong_cv: `BL_${idChucVu}_${band.bac}`,
          id_cau_hinh_p1: idCauHinhP1,
          bac: band.bac,
          ty_le: band.ty_le,
          luong: Number(((position.luong_muc_giua * band.ty_le) / 100).toFixed(2)),
          ngay_ap_dung: new Date("2025-01-01"),
          trang_thai: "AP_DUNG",
        },
      });
    }
  }
  // 1.7 Tạo loại phụ cấp
  console.log("   ├─ Tạo loại phụ cấp...");
  await prisma.loai_phu_cap.createMany({
    data: [
      {
        id_loai_pc: "CV",
        ten_loai: "Phụ cấp chức vụ",
        trang_thai: "HOAT_DONG",
      },
      {
        id_loai_pc: "TN",
        ten_loai: "Phụ cấp trách nhiệm",
        trang_thai: "HOAT_DONG",
      },
      { id_loai_pc: "DC", ten_loai: "Phụ cấp đi lại", trang_thai: "HOAT_DONG" },
      {
        id_loai_pc: "AN",
        ten_loai: "Phụ cấp ăn trưa",
        trang_thai: "HOAT_DONG",
      },
      {
        id_loai_pc: "DT",
        ten_loai: "Phụ cấp độc hại",
        trang_thai: "HOAT_DONG",
      },
      {
        id_loai_pc: "KV",
        ten_loai: "Phụ cấp khu vực",
        trang_thai: "HOAT_DONG",
      },
    ],
    skipDuplicates: true,
  });

  // 1.8 Tạo loại khấu trừ
  console.log("   ├─ Tạo loại khấu trừ...");
  await prisma.loai_khau_tru.createMany({
    data: [
      {
        id_loai_khau_tru: "BHXH",
        ma_loai: "BHXH",
        ten_loai: "Bảo hiểm xã hội",
        mo_ta: "Các khoản bảo hiểm bắt buộc theo mức lương đóng bảo hiểm",
        trang_thai: "HOAT_DONG",
      },
      {
        id_loai_khau_tru: "BHYT",
        ma_loai: "BHYT",
        ten_loai: "Bảo hiểm y tế",
        mo_ta: "Khấu trừ bảo hiểm y tế theo quy định hiện hành",
        trang_thai: "HOAT_DONG",
      },
      {
        id_loai_khau_tru: "BHTN",
        ma_loai: "BHTN",
        ten_loai: "Bảo hiểm thất nghiệp",
        mo_ta: "Khấu trừ bảo hiểm thất nghiệp bắt buộc",
        trang_thai: "HOAT_DONG",
      },
      {
        id_loai_khau_tru: "KHK",
        ma_loai: "KHK",
        ten_loai: "Khấu trừ khác",
        mo_ta: "Các khoản khấu trừ phát sinh ngoài nhóm bảo hiểm bắt buộc",
        trang_thai: "HOAT_DONG",
      },
      {
        id_loai_khau_tru: "CDP",
        ma_loai: "CDP",
        ten_loai: "Công đoàn phí",
        mo_ta: "Phí công đoàn hàng tháng",
        trang_thai: "HOAT_DONG",
      },
    ],
    skipDuplicates: true,
  });

  // 1.9 Tạo bảo hiểm
  console.log("   ├─ Tạo bảo hiểm...");
  await prisma.bao_hiem.createMany({
    data: [
      {
        id_bao_hiem: "BHXH2025",
        ten_bao_hiem: "Bảo hiểm xã hội",
        phan_tram_nld: 8,
        phan_tram_cong_ty: 17.5,
        ngay_ap_dung: new Date("2025-01-01"),
        trang_thai: "AP_DUNG",
        id_loai_khau_tru: "BHXH",
      },
      {
        id_bao_hiem: "BHYT2025",
        ten_bao_hiem: "Bảo hiểm y tế",
        phan_tram_nld: 1.5,
        phan_tram_cong_ty: 3,
        ngay_ap_dung: new Date("2025-01-01"),
        trang_thai: "AP_DUNG",
        id_loai_khau_tru: "BHYT",
      },
      {
        id_bao_hiem: "BHTN2025",
        ten_bao_hiem: "Bảo hiểm thất nghiệp",
        phan_tram_nld: 1,
        phan_tram_cong_ty: 1,
        ngay_ap_dung: new Date("2025-01-01"),
        trang_thai: "AP_DUNG",
        id_loai_khau_tru: "BHTN",
      },
    ],
    skipDuplicates: true,
  });

  // 1.10 Tạo khấu trừ khác
  console.log("   ├─ Tạo khấu trừ khác...");
  await prisma.khau_tru_khac.createMany({
    data: [
      {
        id_khau_tru: "CDPC2025",
        ten_khau_tru: "Đoàn phí công đoàn",
        id_loai_khau_tru: "CDP",
        kieu_tinh: "PHAN_TRAM",
        gia_tri: 1,
        bat_buoc: true,
        mo_ta: "Đoàn phí áp dụng theo tỷ lệ 1% trên lương đóng khấu trừ",
        trang_thai: "AP_DUNG",
      },
      {
        id_khau_tru: "TAMUNG25",
        ten_khau_tru: "Khấu trừ tạm ứng lương",
        id_loai_khau_tru: "KHK",
        kieu_tinh: "SO_TIEN",
        gia_tri: 5000000,
        bat_buoc: false,
        mo_ta: "Tạm ứng lương được khấu trừ lại trong kỳ tiếp theo",
        trang_thai: "AP_DUNG",
      },
      {
        id_khau_tru: "KYLUAT25",
        ten_khau_tru: "Khấu trừ kỷ luật nội bộ",
        id_loai_khau_tru: "KHK",
        kieu_tinh: "SO_TIEN",
        gia_tri: 1000000,
        bat_buoc: false,
        mo_ta: "Khấu trừ áp dụng trong một số trường hợp vi phạm quy chế",
        trang_thai: "AP_DUNG",
      },
      {
        id_khau_tru: "VAY25",
        ten_khau_tru: "Khấu trừ vay vốn",
        id_loai_khau_tru: "KHK",
        kieu_tinh: "SO_TIEN",
        gia_tri: 2000000,
        bat_buoc: false,
        mo_ta: "Khấu trừ hàng tháng cho khoản vay nội bộ",
        trang_thai: "AP_DUNG",
      },
    ],
    skipDuplicates: true,
  });

  // 1.11 Tạo bậc thuế TNCN
  console.log("   ├─ Tạo bậc thuế TNCN...");
  await prisma.bac_thue_tncn.createMany({
    data: [
      {
        id_bac_thue: "B1",
        ten_bac_thue: "Bậc 1",
        thu_nhap_tu: 0,
        thu_nhap_den: 5000000,
        phan_tram_thue: 5,
        ngay_ap_dung: new Date("2025-01-01"),
      },
      {
        id_bac_thue: "B2",
        ten_bac_thue: "Bậc 2",
        thu_nhap_tu: 5000000,
        thu_nhap_den: 10000000,
        phan_tram_thue: 10,
        ngay_ap_dung: new Date("2025-01-01"),
      },
      {
        id_bac_thue: "B3",
        ten_bac_thue: "Bậc 3",
        thu_nhap_tu: 10000000,
        thu_nhap_den: 18000000,
        phan_tram_thue: 15,
        ngay_ap_dung: new Date("2025-01-01"),
      },
      {
        id_bac_thue: "B4",
        ten_bac_thue: "Bậc 4",
        thu_nhap_tu: 18000000,
        thu_nhap_den: 32000000,
        phan_tram_thue: 20,
        ngay_ap_dung: new Date("2025-01-01"),
      },
      {
        id_bac_thue: "B5",
        ten_bac_thue: "Bậc 5",
        thu_nhap_tu: 32000000,
        thu_nhap_den: 52000000,
        phan_tram_thue: 25,
        ngay_ap_dung: new Date("2025-01-01"),
      },
      {
        id_bac_thue: "B6",
        ten_bac_thue: "Bậc 6",
        thu_nhap_tu: 52000000,
        thu_nhap_den: 80000000,
        phan_tram_thue: 30,
        ngay_ap_dung: new Date("2025-01-01"),
      },
      {
        id_bac_thue: "B7",
        ten_bac_thue: "Bậc 7",
        thu_nhap_tu: 80000000,
        thu_nhap_den: 999999999,
        phan_tram_thue: 35,
        ngay_ap_dung: new Date("2025-01-01"),
      },
    ],
    skipDuplicates: true,
  });

  // 1.12 Tạo giảm trừ gia cảnh
  console.log("   ├─ Tạo giảm trừ gia cảnh...");
  await prisma.giam_tru_gia_canh.upsert({
    where: { id_giam_tru: "GT2025" },
    update: {},
    create: {
      id_giam_tru: "GT2025",
      giam_tru_ban_than: 11000000,
      giam_tru_nguoi_phu_thuoc: 4400000,
      ngay_ap_dung: new Date("2025-01-01"),
    },
  });

  // 1.13 Tạo loại thưởng phạt
  console.log("   ├─ Tạo loại thưởng phạt...");
  await prisma.loai_thuong_phat.createMany({
    data: [
      {
        id_loai_tp: "THUONG",
        ten_loai: "Thưởng",
        loai: "THUONG",
        mo_ta: "Các khoản thưởng cộng vào thu nhập",
        trang_thai: "HOAT_DONG",
      },
      {
        id_loai_tp: "PHAT",
        ten_loai: "Phạt",
        loai: "PHAT",
        mo_ta: "Các khoản phạt trừ vào thu nhập",
        trang_thai: "HOAT_DONG",
      },
    ],
    skipDuplicates: true,
  });

  // 1.14 Tạo mức thưởng phạt
  console.log("   ├─ Tạo mức thưởng phạt...");
  await prisma.muc_thuong_phat.createMany({
    data: [
      {
        id_muc_tp: "T_KPI",
        id_loai_tp: "THUONG",
        ten_muc: "Thưởng KPI",
        gia_tri: 3000000,
        hinh_thuc: "CONG_TIEN",
        co_tinh_thue: true,
        ngay_ap_dung: new Date("2025-01-01"),
        mo_ta: "Thưởng khi đạt KPI tháng/quý",
        trang_thai: "AP_DUNG",
      },
      {
        id_muc_tp: "T_LETET",
        id_loai_tp: "THUONG",
        ten_muc: "Thưởng lễ tết",
        gia_tri: 5000000,
        hinh_thuc: "CONG_TIEN",
        co_tinh_thue: true,
        ngay_ap_dung: new Date("2025-01-01"),
        mo_ta: "Thưởng vào các dịp lễ tết",
        trang_thai: "AP_DUNG",
      },
      {
        id_muc_tp: "T_DUAN",
        id_loai_tp: "THUONG",
        ten_muc: "Thưởng dự án",
        gia_tri: 2000000,
        hinh_thuc: "CONG_TIEN",
        co_tinh_thue: true,
        ngay_ap_dung: new Date("2025-01-01"),
        mo_ta: "Thưởng hoàn thành dự án",
        trang_thai: "AP_DUNG",
      },
      {
        id_muc_tp: "T_SANGKIEN",
        id_loai_tp: "THUONG",
        ten_muc: "Thưởng sáng kiến",
        gia_tri: 1500000,
        hinh_thuc: "CONG_TIEN",
        co_tinh_thue: true,
        ngay_ap_dung: new Date("2025-01-01"),
        mo_ta: "Thưởng cải tiến, sáng kiến",
        trang_thai: "AP_DUNG",
      },
      {
        id_muc_tp: "P_TRE",
        id_loai_tp: "PHAT",
        ten_muc: "Phạt đi trễ",
        gia_tri: 200000,
        hinh_thuc: "TRU_TIEN",
        co_tinh_thue: false,
        ngay_ap_dung: new Date("2025-01-01"),
        mo_ta: "Phạt khi đi trễ quá quy định",
        trang_thai: "AP_DUNG",
      },
      {
        id_muc_tp: "P_VIPHAM",
        id_loai_tp: "PHAT",
        ten_muc: "Phạt vi phạm nội quy",
        gia_tri: 500000,
        hinh_thuc: "TRU_TIEN",
        co_tinh_thue: false,
        ngay_ap_dung: new Date("2025-01-01"),
        mo_ta: "Phạt vi phạm nội quy công ty",
        trang_thai: "AP_DUNG",
      },
      {
        id_muc_tp: "P_KHONGDAT",
        id_loai_tp: "PHAT",
        ten_muc: "Phạt không đạt KPI",
        gia_tri: 1000000,
        hinh_thuc: "TRU_TIEN",
        co_tinh_thue: false,
        ngay_ap_dung: new Date("2025-01-01"),
        mo_ta: "Phạt khi không đạt chỉ tiêu KPI",
        trang_thai: "AP_DUNG",
      },
    ],
    skipDuplicates: true,
  });

  // 1.15 Tạo cấu hình OT
  console.log("   ├─ Tạo cấu hình OT...");
  await prisma.cau_hinh_ot.createMany({
    data: [
      {
        id_cau_hinh_ot: "OT_THUONG",
        ten_cau_hinh: "OT ngày thường",
        loai_ot: "NGAY_THUONG",
        he_so: 1.5,
        co_tinh_thue: true,
        mo_ta: "Làm thêm giờ vào ngày làm việc bình thường",
        ngay_ap_dung: new Date("2025-01-01"),
        trang_thai: "AP_DUNG",
      },
      {
        id_cau_hinh_ot: "OT_NGHI",
        ten_cau_hinh: "OT ngày nghỉ",
        loai_ot: "NGAY_NGHI",
        he_so: 2,
        co_tinh_thue: true,
        mo_ta: "Làm thêm giờ vào ngày nghỉ hàng tuần",
        ngay_ap_dung: new Date("2025-01-01"),
        trang_thai: "AP_DUNG",
      },
      {
        id_cau_hinh_ot: "OT_LE",
        ten_cau_hinh: "OT ngày lễ",
        loai_ot: "NGAY_LE",
        he_so: 3,
        co_tinh_thue: true,
        mo_ta: "Làm thêm giờ vào ngày lễ",
        ngay_ap_dung: new Date("2025-01-01"),
        trang_thai: "AP_DUNG",
      },
      {
        id_cau_hinh_ot: "OT_DEM",
        ten_cau_hinh: "OT ban đêm",
        loai_ot: "BAN_DEM",
        he_so: 1.3,
        gio_bat_dau: "22:00",
        gio_ket_thuc: "06:00",
        co_tinh_thue: true,
        mo_ta: "Làm thêm giờ vào khung giờ ban đêm",
        ngay_ap_dung: new Date("2025-01-01"),
        trang_thai: "AP_DUNG",
      },
    ],
    skipDuplicates: true,
  });

  // 1.16 Tạo loại nghỉ phép
  console.log("   ├─ Tạo loại nghỉ phép...");
  await prisma.loai_nghi_phep.createMany({
    data: [
      {
        id_loai_nghi: "NP_NAM",
        ten_loai: "Nghỉ phép năm",
        ma_loai: "NAM",
        huong_luong: true,
        mo_ta: "Số ngày nghỉ phép năm của nhân viên",
        trang_thai: "HOAT_DONG",
      },
      {
        id_loai_nghi: "NP_TS",
        ten_loai: "Nghỉ thai sản",
        ma_loai: "THAI_SAN",
        huong_luong: true,
        mo_ta: "Nghỉ thai sản theo đối tượng áp dụng",
        trang_thai: "HOAT_DONG",
      },
      {
        id_loai_nghi: "NP_OM",
        ten_loai: "Nghỉ ốm đau",
        ma_loai: "OM_DAU",
        huong_luong: true,
        mo_ta: "Nghỉ ốm đau có xác nhận của bệnh viện",
        trang_thai: "HOAT_DONG",
      },
      {
        id_loai_nghi: "NP_TANG",
        ten_loai: "Nghỉ tang sự",
        ma_loai: "TANG_SU",
        huong_luong: true,
        mo_ta: "Nghỉ việc riêng khi có tang sự",
        trang_thai: "HOAT_DONG",
      },
      {
        id_loai_nghi: "NP_KL",
        ten_loai: "Nghỉ không lương",
        ma_loai: "KHONG_LUONG",
        huong_luong: false,
        mo_ta: "Nghỉ không tính lương",
        trang_thai: "HOAT_DONG",
      },
      {
        id_loai_nghi: "NP_HOC",
        ten_loai: "Nghỉ học tập",
        ma_loai: "HOC_TAP",
        huong_luong: true,
        mo_ta: "Nghỉ tham gia các khóa đào tạo",
        trang_thai: "HOAT_DONG",
      },
    ],
    skipDuplicates: true,
  });

  // 1.17 Tạo đối tượng nghỉ phép
  console.log("   ├─ Tạo đối tượng nghỉ phép...");
  await prisma.doi_tuong_nghi_phep.createMany({
    data: [
      {
        id_doi_tuong_nghi: "DT_TS",
        id_loai_nghi: "NP_TS",
        ma_doi_tuong: "THAI_SAN",
        ten_doi_tuong: "Đối tượng thai sản",
        mo_ta: "Áp dụng cho nhân viên nghỉ thai sản",
        trang_thai: "HOAT_DONG",
      },
      {
        id_doi_tuong_nghi: "DT_TANG",
        id_loai_nghi: "NP_TANG",
        ma_doi_tuong: "TANG_SU",
        ten_doi_tuong: "Đối tượng tang sự",
        mo_ta: "Áp dụng cho nhân viên có tang sự trong gia đình",
        trang_thai: "HOAT_DONG",
      },
      {
        id_doi_tuong_nghi: "DT_OM",
        id_loai_nghi: "NP_OM",
        ma_doi_tuong: "OM_DAU",
        ten_doi_tuong: "Đối tượng ốm đau",
        mo_ta: "Áp dụng cho nhân viên bị ốm đau",
        trang_thai: "HOAT_DONG",
      },
    ],
    skipDuplicates: true,
  });

  // 1.18 Tạo chính sách nghỉ phép
  console.log("   ├─ Tạo chính sách nghỉ phép...");
  await prisma.chinh_sach_nghi_phep.createMany({
    data: [
      {
        id_chinh_sach: "CSNP001",
        id_loai_nghi: "NP_NAM",
        nam: 2025,
        doi_tuong_ap_dung: "TOAN_CONG_TY",
        so_ngay: 12,
        ngay_ap_dung: new Date("2025-01-01"),
        trang_thai: "AP_DUNG",
      },
      {
        id_chinh_sach: "CSNP002",
        id_loai_nghi: "NP_TS",
        nam: 2025,
        doi_tuong_ap_dung: "DOI_TUONG",
        id_doi_tuong_nghi: "DT_TS",
        so_ngay: 180,
        ngay_ap_dung: new Date("2025-01-01"),
        trang_thai: "AP_DUNG",
      },
      {
        id_chinh_sach: "CSNP003",
        id_loai_nghi: "NP_OM",
        nam: 2025,
        doi_tuong_ap_dung: "TOAN_CONG_TY",
        so_ngay: 30,
        ngay_ap_dung: new Date("2025-01-01"),
        trang_thai: "AP_DUNG",
      },
      {
        id_chinh_sach: "CSNP004",
        id_loai_nghi: "NP_TANG",
        nam: 2025,
        doi_tuong_ap_dung: "DOI_TUONG",
        id_doi_tuong_nghi: "DT_TANG",
        so_ngay: 3,
        ngay_ap_dung: new Date("2025-01-01"),
        trang_thai: "AP_DUNG",
      },
      {
        id_chinh_sach: "CSNP005",
        id_loai_nghi: "NP_HOC",
        nam: 2025,
        doi_tuong_ap_dung: "TOAN_CONG_TY",
        so_ngay: 5,
        ngay_ap_dung: new Date("2025-01-01"),
        trang_thai: "AP_DUNG",
      },
    ],
    skipDuplicates: true,
  });

  // Duplicate policies for 2026 so reports can default to latest year
  await prisma.chinh_sach_nghi_phep.createMany({
    data: [
      {
        id_chinh_sach: "CSNP26_001",
        id_loai_nghi: "NP_NAM",
        nam: 2026,
        doi_tuong_ap_dung: "TOAN_CONG_TY",
        so_ngay: 12,
        ngay_ap_dung: new Date("2026-01-01"),
        trang_thai: "AP_DUNG",
      },
      {
        id_chinh_sach: "CSNP26_002",
        id_loai_nghi: "NP_TS",
        nam: 2026,
        doi_tuong_ap_dung: "DOI_TUONG",
        id_doi_tuong_nghi: "DT_TS",
        so_ngay: 180,
        ngay_ap_dung: new Date("2026-01-01"),
        trang_thai: "AP_DUNG",
      },
      {
        id_chinh_sach: "CSNP26_003",
        id_loai_nghi: "NP_OM",
        nam: 2026,
        doi_tuong_ap_dung: "TOAN_CONG_TY",
        so_ngay: 30,
        ngay_ap_dung: new Date("2026-01-01"),
        trang_thai: "AP_DUNG",
      },
      {
        id_chinh_sach: "CSNP26_004",
        id_loai_nghi: "NP_TANG",
        nam: 2026,
        doi_tuong_ap_dung: "DOI_TUONG",
        id_doi_tuong_nghi: "DT_TANG",
        so_ngay: 3,
        ngay_ap_dung: new Date("2026-01-01"),
        trang_thai: "AP_DUNG",
      },
      {
        id_chinh_sach: "CSNP26_005",
        id_loai_nghi: "NP_HOC",
        nam: 2026,
        doi_tuong_ap_dung: "TOAN_CONG_TY",
        so_ngay: 5,
        ngay_ap_dung: new Date("2026-01-01"),
        trang_thai: "AP_DUNG",
      },
    ],
    skipDuplicates: true,
  });

  // 1.18b Bổ sung đối tượng + chính sách áp dụng Luật BHXH 2024 (Điều 51, 52)
  console.log("   ├─ Bổ sung đối tượng & chính sách Luật BHXH 2024 (khám thai / thai lưu)...");
  await prisma.doi_tuong_nghi_phep.createMany({
    data: [
      {
        id_doi_tuong_nghi: "DT_KHAM",
        id_loai_nghi: "NP_TS",
        ma_doi_tuong: "KHAM_THAI",
        ten_doi_tuong: "Đối tượng khám thai",
        mo_ta: "Lao động nữ đi khám thai (Điều 51 Luật BHXH 2024): tối đa 5 lần, mỗi lần tối đa 2 ngày làm việc.",
        trang_thai: "HOAT_DONG",
      },
    ],
    skipDuplicates: true,
  });

  await prisma.chinh_sach_nghi_phep.createMany({
    data: [
      // Nghỉ khám thai — mỗi lần tối đa 2 ngày làm việc
      {
        id_chinh_sach: "CSNP26_KT",
        id_loai_nghi: "NP_TS",
        nam: 2026,
        doi_tuong_ap_dung: "DOI_TUONG",
        id_doi_tuong_nghi: "DT_KHAM",
        so_ngay: 2,
        ngay_ap_dung: new Date("2026-01-01"),
        trang_thai: "AP_DUNG",
      },
      // Lưu ý: nghỉ thai lưu / sảy thai được tính ngày tự động từ tuoi_thai (10/20/40/50)
      // trong service resolveMaternityLeaveBody — không cần policy riêng.
      // Policy CSNP26_002 (sinh con, 180 ngày) đã có sẵn phía trên và vẫn áp dụng cho trường hợp
      // chưa truyền tuoi_thai (mặc định sinh con 180 ngày).
    ],
    skipDuplicates: true,
  });

  // 1.18c Mở rộng BHXH 2024 + BLLĐ 2019 — moved xuống sau khi tạo nhân viên
  // (backfill nhan_vien cần NV đã tồn tại)

  // 1.19 Tạo ngày nghỉ lễ
  console.log("   ├─ Tạo ngày nghỉ lễ...");
  await prisma.ngay_nghi_le.createMany({
    data: [
      {
        id_ngay_nghi: "NL2025_001",
        ten_ngay_nghi: "Tết Dương lịch",
        ngay: new Date("2025-01-01"),
        ngay_bat_dau: new Date("2025-01-01"),
        ngay_ket_thuc: new Date("2025-01-01"),
        so_ngay: 1,
        nam: 2025,
        huong_luong: true,
        trang_thai: "HOAT_DONG",
      },
      {
        id_ngay_nghi: "NL2025_002",
        ten_ngay_nghi: "Tết Nguyên đán",
        ngay: new Date("2025-01-28"),
        ngay_bat_dau: new Date("2025-01-28"),
        ngay_ket_thuc: new Date("2025-02-03"),
        so_ngay: 7,
        nam: 2025,
        huong_luong: true,
        trang_thai: "HOAT_DONG",
      },
      {
        id_ngay_nghi: "NL2025_003",
        ten_ngay_nghi: "Giỗ Tổ Hùng Vương",
        ngay: new Date("2025-04-07"),
        ngay_bat_dau: new Date("2025-04-07"),
        ngay_ket_thuc: new Date("2025-04-07"),
        so_ngay: 1,
        nam: 2025,
        huong_luong: true,
        trang_thai: "HOAT_DONG",
      },
      {
        id_ngay_nghi: "NL2025_004",
        ten_ngay_nghi: "Ngày Giải phóng miền Nam",
        ngay: new Date("2025-04-30"),
        ngay_bat_dau: new Date("2025-04-30"),
        ngay_ket_thuc: new Date("2025-04-30"),
        so_ngay: 1,
        nam: 2025,
        huong_luong: true,
        trang_thai: "HOAT_DONG",
      },
      {
        id_ngay_nghi: "NL2025_005",
        ten_ngay_nghi: "Quốc tế Lao động",
        ngay: new Date("2025-05-01"),
        ngay_bat_dau: new Date("2025-05-01"),
        ngay_ket_thuc: new Date("2025-05-01"),
        so_ngay: 1,
        nam: 2025,
        huong_luong: true,
        trang_thai: "HOAT_DONG",
      },
      {
        id_ngay_nghi: "NL2025_006",
        ten_ngay_nghi: "Quốc khánh",
        ngay: new Date("2025-09-02"),
        ngay_bat_dau: new Date("2025-09-02"),
        ngay_ket_thuc: new Date("2025-09-03"),
        so_ngay: 2,
        nam: 2025,
        huong_luong: true,
        trang_thai: "HOAT_DONG",
      },
    ],
    skipDuplicates: true,
  });

  await prisma.ngay_nghi_le.createMany({
    data: [
      {
        id_ngay_nghi: "NL2026_001",
        ten_ngay_nghi: "Tết Dương lịch",
        ngay: new Date("2026-01-01"),
        ngay_bat_dau: new Date("2026-01-01"),
        ngay_ket_thuc: new Date("2026-01-01"),
        so_ngay: 1,
        nam: 2026,
        huong_luong: true,
        trang_thai: "HOAT_DONG",
      },
      {
        id_ngay_nghi: "NL2026_002",
        ten_ngay_nghi: "Tết Nguyên đán",
        ngay: new Date("2026-02-16"),
        ngay_bat_dau: new Date("2026-02-16"),
        ngay_ket_thuc: new Date("2026-02-22"),
        so_ngay: 7,
        nam: 2026,
        huong_luong: true,
        trang_thai: "HOAT_DONG",
      },
      {
        id_ngay_nghi: "NL2026_003",
        ten_ngay_nghi: "Giỗ Tổ Hùng Vương",
        ngay: new Date("2026-04-25"),
        ngay_bat_dau: new Date("2026-04-25"),
        ngay_ket_thuc: new Date("2026-04-25"),
        so_ngay: 1,
        nam: 2026,
        huong_luong: true,
        trang_thai: "HOAT_DONG",
      },
      {
        id_ngay_nghi: "NL2026_004",
        ten_ngay_nghi: "Ngày Giải phóng miền Nam",
        ngay: new Date("2026-04-30"),
        ngay_bat_dau: new Date("2026-04-30"),
        ngay_ket_thuc: new Date("2026-04-30"),
        so_ngay: 1,
        nam: 2026,
        huong_luong: true,
        trang_thai: "HOAT_DONG",
      },
      {
        id_ngay_nghi: "NL2026_005",
        ten_ngay_nghi: "Quốc tế Lao động",
        ngay: new Date("2026-05-01"),
        ngay_bat_dau: new Date("2026-05-01"),
        ngay_ket_thuc: new Date("2026-05-01"),
        so_ngay: 1,
        nam: 2026,
        huong_luong: true,
        trang_thai: "HOAT_DONG",
      },
      {
        id_ngay_nghi: "NL2026_006",
        ten_ngay_nghi: "Quốc khánh",
        ngay: new Date("2026-09-02"),
        ngay_bat_dau: new Date("2026-09-02"),
        ngay_ket_thuc: new Date("2026-09-03"),
        so_ngay: 2,
        nam: 2026,
        huong_luong: true,
        trang_thai: "HOAT_DONG",
      },
    ],
    skipDuplicates: true,
  });

  // 1.20 Tạo mối quan hệ
  console.log("   ├─ Tạo mối quan hệ...");
  await prisma.moi_quan_he.createMany({
    data: [
      { ten_quan_he: "Cha đẻ" },
      { ten_quan_he: "Mẹ đẻ" },
      { ten_quan_he: "Vợ" },
      { ten_quan_he: "Chồng" },
      { ten_quan_he: "Con trai" },
      { ten_quan_he: "Con gái" },
      { ten_quan_he: "Anh trai" },
      { ten_quan_he: "Chị gái" },
      { ten_quan_he: "Em trai" },
      { ten_quan_he: "Em gái" },
    ],
    skipDuplicates: true,
  });

  // 1.21 Tạo vai trò
  console.log("   └─ Tạo vai trò...");
  const roles = [
    { ten_vai_tro: "admin" },
    { ten_vai_tro: "giám đốc" },
    { ten_vai_tro: "trưởng phòng" },
    { ten_vai_tro: "kế toán" },
    { ten_vai_tro: "hr" },
    { ten_vai_tro: "nhân viên" },
  ];

  const roleMap = new Map();
  for (const role of roles) {
    // prisma.vai_tro.upsert requires a unique identifier in `where`.
    // Use findFirst to check by ten_vai_tro and create if not exists.
    const existing = await prisma.vai_tro.findFirst({
      where: { ten_vai_tro: role.ten_vai_tro },
    });
    if (existing) {
      roleMap.set(role.ten_vai_tro, existing.id_vai_tro);
    } else {
      const created = await prisma.vai_tro.create({ data: role });
      roleMap.set(role.ten_vai_tro, created.id_vai_tro);
    }
  }

  // ============================================
  // BƯỚC 2: TẠO ĐỐI TƯỢNG PHỤ CẤP
  // ============================================
  console.log("\n📌 2. TẠO ĐỐI TƯỢNG PHỤ CẤP...");

  const phongBans = await prisma.phong_ban.findMany();
  const chucVusList = await prisma.chuc_vu.findMany();

  const doiTuongPhuCapList = [
    {
      id_doi_tuong: "COMPANY",
      ten_doi_tuong: "Toàn công ty",
      mo_ta: "Áp dụng cho toàn công ty",
      trang_thai: "HOAT_DONG",
    },
    ...phongBans.map((pb) => ({
      id_doi_tuong: `PB_${pb.id_pb}`,
      ten_doi_tuong: `Phòng ban ${pb.ten_pb}`,
      mo_ta: `Phòng ban ${pb.ten_pb}`,
      trang_thai: "HOAT_DONG",
    })),
    ...chucVusList.map((cv) => ({
      id_doi_tuong: `CV_${cv.id_chuc_vu}`,
      ten_doi_tuong: `Chức vụ ${cv.ten_chuc_vu}`,
      mo_ta: `Chức vụ ${cv.ten_chuc_vu}`,
      trang_thai: "HOAT_DONG",
    })),
  ];

  for (const dt of doiTuongPhuCapList) {
    await prisma.doi_tuong_phu_cap.upsert({
      where: { id_doi_tuong: dt.id_doi_tuong },
      update: {},
      create: dt,
    });
  }

  // ============================================
  // BƯỚC 3: TẠO NHÂN VIÊN
  // ============================================
  console.log("\n📌 3. TẠO NHÂN VIÊN...");

  const hashedPassword = await bcrypt.hash("123456", BCRYPT_SALT);
  const employees: any[] = [];
  const employeesData: {
    cccd: string;
    luongCoBan: number;
    chucVuId: string;
    phongBanId: string;
  }[] = [];

  // Lấy danh sách tỉnh để random
  const provinceList = Object.entries(PROVINCES);

  for (let i = 0; i < EMPLOYEE_PROFILES.length; i++) {
    const profile = EMPLOYEE_PROFILES[i];
    const [provinceName, provinceCodes] = provinceList[i % provinceList.length];
    const gender = Math.random() > 0.5; // Random giới tính
    const birthDate = generateBirthDate();
    const cccd = generateCCCD(provinceCodes.code3, gender, birthDate);
    const so_bhyt = generateBHYT(cccd, provinceCodes.code2);
    const phone = generatePhone();
    const email = generateEmail(profile.ho_ten, i + 1);
    const address = generateAddress(provinceName);
    const ngayVaoLam = new Date(
      2025 + Math.floor(Math.random() * 2),
      Math.floor(Math.random() * 12),
      Math.floor(Math.random() * 28) + 1,
    );

    employeesData.push({
      cccd,
      luongCoBan: profile.luong_co_ban,
      chucVuId: profile.chuc_vu_id,
      phongBanId: profile.phong_ban_id,
    });

    const nhanVien = await prisma.nhan_vien.create({
      data: {
        cccd,
        ho_ten: profile.ho_ten,
        gioi_tinh: gender,
        sdt: phone,
        email,
        ngay_sinh: birthDate,
        dan_toc: "Kinh",
        dia_chi: address,
        chuyen_nganh: profile.chuyen_nganh,
        ngay_vao_lam: ngayVaoLam,
        trang_thai: "DANG_LAM_VIEC",
        so_bhyt,
        tai_khoan: {
          create: {
            ten_tai_khoan: email.split("@")[0],
            mat_khau: hashedPassword,
            trang_thai: "HOATDONG",
            dang_nhap_lan_dau: true,
            id_vai_tro: roleMap.get(profile.role),
          },
        },
      },
    });

    employees.push({ ...nhanVien, profile, birthDate, ngayVaoLam });
    console.log(`   ├─ Đã tạo: ${profile.ho_ten} | ${cccd}`);
  }

  // 1.18c Mở rộng BHXH 2024 + BLLĐ 2019 — backfill NV + 3 loại + 4 đối tượng + 22 policies
  console.log("\n   ├─ 1.18c Mở rộng BHXH 2024 + BLLĐ 2019...");
  await seedBhxh2024Extension(prisma);

  // ============================================
  // BƯỚC 4: QUYẾT ĐỊNH NHÂN SỰ VÀ LƯƠNG
  // ============================================
  console.log("\n📌 4. TẠO QUYẾT ĐỊNH...");

  for (let i = 0; i < employees.length; i++) {
    const emp = employees[i];

    // Quyết định nhân sự
    await prisma.quyet_dinh_nhan_su.create({
      data: {
        so_quyet_dinh: `QĐNS-${emp.cccd.slice(-6)}-${SEED_NOW.getFullYear()}`,
        cccd: emp.cccd,
        id_pban_moi: emp.profile.phong_ban_id,
        id_loai_qd_ns: "TD",
        id_chuc_vu_moi: emp.profile.chuc_vu_id,
        ngay_hieu_luc: emp.ngayVaoLam,
        nguoi_ky: "Nguyễn Văn An",
        trang_thai: "HIEU_LUC",
      },
    });

    // Quyết định lương
    await prisma.quyet_dinh_luong.create({
      data: {
        id_qd_luong: `QĐL-${emp.cccd.slice(-6)}`,
        so_quyet_dinh: `QĐL-${emp.cccd.slice(-6)}-${SEED_NOW.getFullYear()}`,
        ngay_ban_hanh: emp.ngayVaoLam,
        cccd_nv: emp.cccd,
        id_bang_luong_cv: `BL_${emp.profile.chuc_vu_id}_${Number(
          emp.profile.bac_luong_id.replace("B", ""),
        )}`,
        id_chuc_vu: emp.profile.chuc_vu_id,
        id_loai_qd_luong: "TD",
        ngay_ap_dung: emp.ngayVaoLam,
        trang_thai: "HIEU_LUC",
      },
    });
  }

  const doiTuongNghiPhepSeed = await prisma.doi_tuong_nghi_phep.findMany({
    orderBy: { id_doi_tuong_nghi: "asc" },
  });
  const chinhSachNghiPhepSeed = await prisma.chinh_sach_nghi_phep.findMany({
    orderBy: { id_chinh_sach: "asc" },
  });
  const nvDoiTuongRows = employees.slice(0, Math.min(10, employees.length)).map((emp, index) => {
    const doiTuong = doiTuongNghiPhepSeed[index % Math.max(1, doiTuongNghiPhepSeed.length)];
    const chinhSach = chinhSachNghiPhepSeed.find(
      (item) => item.id_doi_tuong_nghi === doiTuong?.id_doi_tuong_nghi,
    );
    return {
      id_nv_doi_tuong: `NVDT${String(index + 1).padStart(6, "0")}`.slice(0, 10),
      cccd_nv: emp.cccd,
      id_doi_tuong_nghi: doiTuong.id_doi_tuong_nghi,
      id_chinh_sach: chinhSach?.id_chinh_sach,
      ngay_bat_dau: new Date("2026-01-01"),
      ngay_ket_thuc: null,
      ghi_chu: "Gan doi tuong nghi phep seed",
      trang_thai: "HIEU_LUC",
    };
  });
  if (nvDoiTuongRows.length > 0) {
    await prisma.nv_doi_tuong.createMany({
      data: nvDoiTuongRows,
      skipDuplicates: true,
    });
  }

  // ============================================
  // BƯỚC 5: PHIẾU ĐÁNH GIÁ P2
  // ============================================
  console.log("\n📌 5. TẠO PHIẾU ĐÁNH GIÁ P2...");

  const p2ConfigsByPosition = await prisma.chuc_vu.findMany({
    include: {
      cau_hinh_tieu_chi_chuc_vu: {
        include: { tieu_chi: true },
        orderBy: { id_tieu_chi: "asc" },
      },
    },
  });
  const p2ConfigMap = new Map(
    p2ConfigsByPosition.map((item) => [item.id_chuc_vu, item]),
  );
  const generalManager =
    employees.find((emp) => emp.profile.chuc_vu_id === "GD") || employees[0];

  for (let i = 0; i < employees.length; i++) {
    const emp = employees[i];
    const manager =
      employees.find(
        (candidate) =>
          candidate.cccd !== emp.cccd &&
          candidate.profile.is_manager &&
          candidate.profile.phong_ban_id === emp.profile.phong_ban_id,
      ) || generalManager;
    const positionConfig = p2ConfigMap.get(emp.profile.chuc_vu_id);
    const criteriaConfig = positionConfig?.cau_hinh_tieu_chi_chuc_vu || [];

    if (criteriaConfig.length === 0) {
      continue;
    }

    const scoreSeed = [8, 7, 9, 8, 8, 9];
    const details = criteriaConfig.map((criterion, index) => {
      const diemDat = scoreSeed[(i + index) % scoreSeed.length];
      return {
        criterion,
        diemDat,
        diemTrongSo: (diemDat * Number(criterion.trong_so)) / 100,
      };
    });
    const tongDiemNangLuc = Number(
      details.reduce((sum, detail) => sum + detail.diemTrongSo, 0).toFixed(2),
    );
    const tyLeNangLuc = Number((tongDiemNangLuc / 10).toFixed(2));
    const luongP2ToiDa = Number(positionConfig?.luong_p2_toi_da || 0);
    const luongP2ThucNhan = Number((luongP2ToiDa * tyLeNangLuc).toFixed(2));
    const idBangLuongCv = `BL_${emp.profile.chuc_vu_id}_${Number(
      emp.profile.bac_luong_id.replace("B", ""),
    )}`;
    const bangLuongP1 = await prisma.bang_luong_chuc_vu.findUnique({
      where: { id_bang_luong_cv: idBangLuongCv },
      select: { luong: true },
    });
    const luongP1 = Number(bangLuongP1?.luong || emp.profile.luong_co_ban);
    const idPhieu = `P2_${String(i + 1).padStart(4, "0")}`;

    await prisma.phieu_danh_gia_p2.create({
      data: {
        id: idPhieu,
        cccd_nv: emp.cccd,
        cccd_manager: manager.cccd,
        ky_danh_gia: "2026-Q1",
        tong_diem_nang_luc: tongDiemNangLuc,
        ty_le_nang_luc: tyLeNangLuc,
        luong_p1_snapshot: luongP1,
        luong_p2_toi_da_snapshot: luongP2ToiDa,
        luong_p2_thuc_nhan: luongP2ThucNhan,
        trang_thai: "APPROVED",
      },
    });

    await prisma.chi_tiet_danh_gia_p2.createMany({
      data: details.map((detail, detailIndex) => ({
        id: `CTP2${String(i + 1).padStart(2, "0")}${String(detailIndex + 1).padStart(2, "0")}`,
        id_phieu: idPhieu,
        id_tieu_chi: detail.criterion.id_tieu_chi,
        ten_tieu_chi_snapshot: detail.criterion.tieu_chi.ten_tieu_chi,
        trong_so_snapshot: detail.criterion.trong_so,
        diem_toi_da_snapshot: 10,
        diem_dat: detail.diemDat,
      })),
    });
  }

  // ============================================
  // BƯỚC 5.1: CẤU HÌNH VÀ DỮ LIỆU KPI P3
  // ============================================
  console.log("\n📌 5.1. TẠO CẤU HÌNH VÀ DỮ LIỆU KPI P3...");

  await prisma.nhom_chuc_danh.updateMany({
    where: { id_nhom_chuc_danh: "NCD_IT" },
    data: { luong_p3_toi_da: 4500000 },
  });
  await prisma.nhom_chuc_danh.updateMany({
    where: { id_nhom_chuc_danh: "NCD_HCNS" },
    data: { luong_p3_toi_da: 3500000 },
  });
  await prisma.nhom_chuc_danh.updateMany({
    where: { id_nhom_chuc_danh: "NCD_TC" },
    data: { luong_p3_toi_da: 4000000 },
  });
  await prisma.nhom_chuc_danh.updateMany({
    where: { id_nhom_chuc_danh: "NCD_KD" },
    data: { luong_p3_toi_da: 5000000 },
  });
  await prisma.nhom_chuc_danh.updateMany({
    where: { id_nhom_chuc_danh: "NCD_CH" },
    data: { luong_p3_toi_da: 3000000 },
  });

  await prisma.cau_hinh_he_so_p3.createMany({
    data: [
      { id: "P3HS01", diem_tu: 0, diem_den: 79.99, he_so: 0.8, mo_ta: "Duoi muc target" },
      { id: "P3HS02", diem_tu: 80, diem_den: 89.99, he_so: 1.0, mo_ta: "Dat muc co ban" },
      { id: "P3HS03", diem_tu: 90, diem_den: 99.99, he_so: 1.2, mo_ta: "Dat tot" },
      { id: "P3HS04", diem_tu: 100, diem_den: 119.99, he_so: 1.5, mo_ta: "Vuot target" },
      { id: "P3HS05", diem_tu: 120, diem_den: 999.99, he_so: 2.0, mo_ta: "Vuot target xuat sac" },
    ],
    skipDuplicates: true,
  });

  await prisma.danh_muc_kpi_p3.createMany({
    data: [
      {
        id: "P3KPI01",
        ten_kpi: "Hoan thanh dau viec dung han",
        don_vi_tinh: "diem",
        mo_ta: "Ty le dau viec hoan thanh dung cam ket trong thang",
      },
      {
        id: "P3KPI02",
        ten_kpi: "Chat luong ket qua",
        don_vi_tinh: "diem",
        mo_ta: "Muc do dat chuan chat luong va han che loi phat sinh",
      },
      {
        id: "P3KPI03",
        ten_kpi: "Nang suat thuc hien",
        don_vi_tinh: "diem",
        mo_ta: "Khoi luong hoan thanh so voi target da gan",
      },
      {
        id: "P3KPI04",
        ten_kpi: "Phoi hop va phan hoi",
        don_vi_tinh: "diem",
        mo_ta: "Kha nang phoi hop voi cac ben lien quan va phan hoi dung han",
      },
      {
        id: "P3KPI05",
        ten_kpi: "Cai tien quy trinh",
        don_vi_tinh: "diem",
        mo_ta: "Dong gop cai tien cach lam, cong cu hoac quy trinh trong thang",
      },
    ],
    skipDuplicates: true,
  });

  const p3Director = generalManager;
  const kpiCatalog = await prisma.danh_muc_kpi_p3.findMany();
  const kpiMap = new Map(kpiCatalog.map((item) => [item.id, item]));
  const p3WeightsByDepartment = new Map<string, [string, number][]>([
    [
      "IT",
      [
        ["P3KPI01", 25],
        ["P3KPI02", 30],
        ["P3KPI03", 25],
        ["P3KPI04", 10],
        ["P3KPI05", 10],
      ],
    ],
    [
      "KD",
      [
        ["P3KPI01", 20],
        ["P3KPI02", 20],
        ["P3KPI03", 35],
        ["P3KPI04", 15],
        ["P3KPI05", 10],
      ],
    ],
    [
      "HCNS",
      [
        ["P3KPI01", 30],
        ["P3KPI02", 25],
        ["P3KPI03", 20],
        ["P3KPI04", 15],
        ["P3KPI05", 10],
      ],
    ],
  ]);
  const p3Employees = employees
    .filter((emp) => ["IT", "KD", "HCNS"].includes(emp.profile.phong_ban_id))
    .slice(0, 8);

  for (let i = 0; i < p3Employees.length; i++) {
    const emp = p3Employees[i];
    const weights = p3WeightsByDepartment.get(emp.profile.phong_ban_id);
    if (!weights) continue;

    const manager =
      employees.find(
        (candidate) =>
          candidate.cccd !== emp.cccd &&
          candidate.profile.is_manager &&
          candidate.profile.phong_ban_id === emp.profile.phong_ban_id,
      ) || generalManager;
    const chucVu = await prisma.chuc_vu.findUnique({
      where: { id_chuc_vu: emp.profile.chuc_vu_id },
      include: { nhom_chuc_danh: true },
    });
    const luongP3ToiDa = Number(chucVu?.nhom_chuc_danh?.luong_p3_toi_da || 0);
    const idGanKpi = `P3_${String(i + 1).padStart(4, "0")}`;
    const scoreRates = [0.92, 1.05, 1.12, 0.88, 1.18];

    await prisma.gan_kpi_p3.create({
      data: {
        id: idGanKpi,
        id_pb_snapshot: emp.profile.phong_ban_id,
        cccd_nv: emp.cccd,
        cccd_truong_phong: manager.cccd,
        cccd_nguoi_duyet: p3Director.cccd,
        id_nhom_chuc_danh_snapshot: chucVu?.id_nhom_chuc_danh,
        thang: 4 + (i % 3),
        nam: 2026,
        luong_p3_toi_da_snapshot: luongP3ToiDa,
        trang_thai: "APPROVED",
        submitted_at: new Date("2026-04-02"),
        approved_at: new Date("2026-04-03"),
      },
    });

    let tongDiem = 0;
    const detailRows = weights.map(([idKpi, trongSo], detailIndex) => {
      const kpi = kpiMap.get(idKpi)!;
      const target = 100;
      const diemDat = Number((target * scoreRates[(i + detailIndex) % scoreRates.length]).toFixed(2));
      const diemQuyDoi = Number(((diemDat / target) * Number(trongSo)).toFixed(2));
      tongDiem += diemQuyDoi;
      return {
        id: `P3D${String(i + 1).padStart(2, "0")}${String(detailIndex + 1).padStart(2, "0")}`,
        id_gan_kpi: idGanKpi,
        id_kpi: idKpi,
        ten_kpi_snapshot: kpi.ten_kpi,
        don_vi_tinh_snapshot: kpi.don_vi_tinh,
        trong_so_snapshot: trongSo,
        diem_target: target,
        diem_dat: diemDat,
        diem_quy_doi: diemQuyDoi,
        ghi_chu: "Du lieu seed danh gia KPI P3 cuoi thang",
      };
    });
    tongDiem = Number(tongDiem.toFixed(2));
    const heSo = await prisma.cau_hinh_he_so_p3.findFirst({
      where: {
        trang_thai: "AP_DUNG",
        diem_tu: { lte: tongDiem },
        diem_den: { gte: tongDiem },
      },
      orderBy: { diem_tu: "desc" },
    });
    const heSoKpi = Number(heSo?.he_so || 1);

    await prisma.gan_kpi_p3.update({
      where: { id: idGanKpi },
      data: {
        tong_diem: tongDiem,
        he_so_kpi: heSoKpi,
        luong_p3_thuc_nhan: Number((luongP3ToiDa * heSoKpi).toFixed(2)),
        trang_thai: "EVALUATED",
        evaluated_at: new Date("2026-04-30"),
      },
    });

    await prisma.chi_tiet_gan_kpi_p3.createMany({
      data: detailRows,
    });
  }

  // ============================================
  // BƯỚC 6: HẠN MỨC NGHỈ PHÉP
  // ============================================
  console.log("\n📌 6. TẠO HẠN MỨC NGHỈ PHÉP...");

  for (let i = 0; i < employees.length; i++) {
    const emp = employees[i];
    // Upsert limit for 2025
    await prisma.han_muc_nghi_phep_nv.upsert({
      where: { id_han_muc: `HM${emp.cccd.slice(-8)}` },
      update: {},
      create: {
        id_han_muc: `HM${emp.cccd.slice(-8)}`,
        cccd_nv: emp.cccd,
        id_loai_nghi: "NP_NAM",
        nam: 2025,
        so_ngay_duoc_nghi: 12,
        so_ngay_da_nghi: Math.floor(Math.random() * 5),
        so_ngay_con_lai: 12 - Math.floor(Math.random() * 5),
        ghi_chu: "Hạn mức nghỉ phép năm 2025",
      },
    });

    // Upsert limit for 2026 (keep id length small)
    await prisma.han_muc_nghi_phep_nv.upsert({
      where: { id_han_muc: `HM26${emp.cccd.slice(-6)}` },
      update: {},
      create: {
        id_han_muc: `HM26${emp.cccd.slice(-6)}`,
        cccd_nv: emp.cccd,
        id_loai_nghi: "NP_NAM",
        nam: 2026,
        so_ngay_duoc_nghi: 12,
        so_ngay_da_nghi: Math.floor(Math.random() * 5),
        so_ngay_con_lai: 12 - Math.floor(Math.random() * 5),
        ghi_chu: "Hạn mức nghỉ phép năm 2026",
      },
    });
  }

  // ============================================
  // BƯỚC 6: TÀI KHOẢN NGÂN HÀNG
  // ============================================
  console.log("\n📌 6. TẠO TÀI KHOẢN NGÂN HÀNG...");

  const banks = (
    await prisma.ngan_hang.findMany({
      orderBy: { id_ngan_hang: "asc" },
    })
  ).slice(0, BANKS.length);
  for (let i = 0; i < employees.length; i++) {
    const emp = employees[i];
    const bank = banks[i % banks.length];
    await prisma.tai_khoan_ngan_hang.create({
      data: {
        stk: generateBankAccount(BANKS[i % BANKS.length].code, i + 1),
        chi_nhanh: `${bank.ten_ngan_hang} - Chi nhánh ${i % 2 === 0 ? "Hà Nội" : "TP Hồ Chí Minh"}`,
        ngay_mo_the: emp.ngayVaoLam,
        trang_thai: "HOAT_DONG",
        id_ngan_hang: bank.id_ngan_hang,
        cccd: emp.cccd,
      },
    });
  }

  // ============================================
  // BƯỚC 7: THÂN NHÂN
  // ============================================
  console.log("\n📌 7. TẠO THÂN NHÂN...");

  const relationships = await prisma.moi_quan_he.findMany();
  let relativeCounter = 1;

  for (let i = 0; i < employees.length; i++) {
    const emp = employees[i];
    const numRelatives = 2 + Math.floor(Math.random() * 3); // 2-4 người thân

    for (let j = 0; j < numRelatives; j++) {
      const relativeGender = Math.random() > 0.5;
      const relativeName = generateFullName(relativeGender);
      const relationship = relationships[(i + j) % relationships.length];
      const maDinhDanh = `TN${String(relativeCounter).padStart(5, "0")}`;

      await prisma.than_nhan.upsert({
        where: { ma_dinh_danh: maDinhDanh },
        update: {},
        create: {
          ma_dinh_danh: maDinhDanh,
          ten_tn: relativeName,
          ngay_sinh: generateBirthDate(),
        },
      });

      await prisma.tnhan_nvien.create({
        data: {
          cccd: emp.cccd,
          ma_dinh_danh: maDinhDanh,
          id_mqh: relationship.id_mqh,
        },
      });

      relativeCounter++;
    }
  }

  // ============================================
  // BƯỚC 8: PHỤ CẤP
  // ============================================
  console.log("\n📌 8. TẠO PHỤ CẤP...");

  const phuCapItems = [
    {
      id_pc: "PC01",
      ten_pc: "Phụ cấp chức vụ Giám đốc",
      pham_vi_ap_dung: "CHUC_VU",
      id_chuc_vu: "GD",
      id_doi_tuong: "CV_GD",
      kieu_tinh: "SO_TIEN",
      gia_tri: 5000000,
      chu_ky_chi_tra: "HANG_THANG",
      co_tinh_thue: true,
      id_loai_pc: "CV",
    },
    {
      id_pc: "PC02",
      ten_pc: "Phụ cấp chức vụ Trưởng phòng",
      pham_vi_ap_dung: "CHUC_VU",
      id_chuc_vu: "TP",
      id_doi_tuong: "CV_TP",
      kieu_tinh: "SO_TIEN",
      gia_tri: 3000000,
      chu_ky_chi_tra: "HANG_THANG",
      co_tinh_thue: true,
      id_loai_pc: "CV",
    },
    {
      id_pc: "PC03",
      ten_pc: "Phụ cấp trách nhiệm",
      pham_vi_ap_dung: "TOAN_CONG_TY",
      id_doi_tuong: "COMPANY",
      kieu_tinh: "SO_TIEN",
      gia_tri: 1500000,
      chu_ky_chi_tra: "HANG_THANG",
      co_tinh_thue: true,
      id_loai_pc: "TN",
    },
    {
      id_pc: "PC04",
      ten_pc: "Phụ cấp đi lại",
      pham_vi_ap_dung: "TOAN_CONG_TY",
      id_doi_tuong: "COMPANY",
      kieu_tinh: "SO_TIEN",
      gia_tri: 1000000,
      chu_ky_chi_tra: "HANG_THANG",
      co_tinh_thue: false,
      id_loai_pc: "DC",
    },
    {
      id_pc: "PC05",
      ten_pc: "Phụ cấp ăn trưa",
      pham_vi_ap_dung: "TOAN_CONG_TY",
      id_doi_tuong: "COMPANY",
      kieu_tinh: "SO_TIEN",
      gia_tri: 780000,
      chu_ky_chi_tra: "HANG_THANG",
      co_tinh_thue: false,
      id_loai_pc: "AN",
    },
    {
      id_pc: "PC06",
      ten_pc: "Phụ cấp IT",
      pham_vi_ap_dung: "PHONG_BAN",
      id_pban: "IT",
      id_doi_tuong: "PB_IT",
      kieu_tinh: "SO_TIEN",
      gia_tri: 2000000,
      chu_ky_chi_tra: "HANG_THANG",
      co_tinh_thue: true,
      id_loai_pc: "TN",
    },
    {
      id_pc: "PC07",
      ten_pc: "Phụ cấp kinh doanh",
      pham_vi_ap_dung: "PHONG_BAN",
      id_pban: "KD",
      id_doi_tuong: "PB_KD",
      kieu_tinh: "SO_TIEN",
      gia_tri: 1500000,
      chu_ky_chi_tra: "HANG_THANG",
      co_tinh_thue: true,
      id_loai_pc: "TN",
    },
    {
      id_pc: "PC08",
      ten_pc: "Phụ cấp độc hại",
      pham_vi_ap_dung: "TOAN_CONG_TY",
      id_doi_tuong: "COMPANY",
      kieu_tinh: "SO_TIEN",
      gia_tri: 500000,
      chu_ky_chi_tra: "HANG_THANG",
      co_tinh_thue: false,
      id_loai_pc: "DT",
    },
  ];

  for (const pc of phuCapItems) {
    await prisma.phu_cap.upsert({
      where: { id_pc: pc.id_pc },
      update: {},
      create: pc,
    });
  }

  // ============================================
  // BƯỚC 9: LỊCH SỬ BẢO HIỂM
  // ============================================
  console.log("\n📌 9. TẠO LỊCH SỬ BẢO HIỂM...");

  const baoHiems = await prisma.bao_hiem.findMany();
  let bhCounter = 1;

  for (const emp of employees) {
    for (const bh of baoHiems) {
      const luongCoBan = emp.profile.luong_co_ban;
      const soTienNLD = Math.round(
        (luongCoBan * Number(bh.phan_tram_nld)) / 100,
      );
      const soTienCongTy = Math.round(
        (luongCoBan * Number(bh.phan_tram_cong_ty)) / 100,
      );

      await prisma.lich_su_bao_hiem_nv.create({
        data: {
          id_lich_su_bh: `LSBH${String(bhCounter).padStart(5, "0")}`,
          cccd_nv: emp.cccd,
          id_bao_hiem: bh.id_bao_hiem,
          thang: 5,
          nam: 2025,
          so_tien_nld: soTienNLD,
          so_tien_cong_ty: soTienCongTy,
        },
      });
      bhCounter++;
    }
  }

  for (const emp of employees) {
    for (const bh of baoHiems) {
      const luongCoBan = emp.profile.luong_co_ban;
      const soTienNLD = Math.round(
        (luongCoBan * Number(bh.phan_tram_nld)) / 100,
      );
      const soTienCongTy = Math.round(
        (luongCoBan * Number(bh.phan_tram_cong_ty)) / 100,
      );

      await prisma.lich_su_bao_hiem_nv.create({
        data: {
          id_lich_su_bh: `BH26${String(bhCounter).padStart(6, "0")}`,
          cccd_nv: emp.cccd,
          id_bao_hiem: bh.id_bao_hiem,
          thang: 5,
          nam: 2026,
          so_tien_nld: soTienNLD,
          so_tien_cong_ty: soTienCongTy,
        },
      });
      bhCounter++;
    }
  }

  // ============================================
  // BƯỚC 10: LỊCH SỬ KHẤU TRỪ KHÁC
  // ============================================
  console.log("\n📌 10. TẠO LỊCH SỬ KHẤU TRỪ...");

  const khauTruKhacs = await prisma.khau_tru_khac.findMany();
  let ktCounter = 1;

  for (const emp of employees) {
    for (const kt of khauTruKhacs) {
      if (!kt.bat_buoc && Math.random() > 0.3) continue; // Chỉ 70% nhân viên có khấu trừ không bắt buộc

      const soTienApDung =
        kt.kieu_tinh === "PHAN_TRAM"
          ? Math.round((emp.profile.luong_co_ban * Number(kt.gia_tri)) / 100)
          : Number(kt.gia_tri);

      await prisma.lich_su_khau_tru_khac_nv.create({
        data: {
          id_lich_su_khau_tru: `LSKT${String(ktCounter).padStart(5, "0")}`,
          cccd_nv: emp.cccd,
          id_khau_tru: kt.id_khau_tru,
          thang: 5,
          nam: 2025,
          so_tien_ap_dung: soTienApDung,
          ghi_chu: kt.mo_ta,
        },
      });
      ktCounter++;
    }
  }

  for (const emp of employees) {
    for (const kt of khauTruKhacs) {
      if (!kt.bat_buoc && Math.random() > 0.3) continue;

      const soTienApDung =
        kt.kieu_tinh === "PHAN_TRAM"
          ? Math.round((emp.profile.luong_co_ban * Number(kt.gia_tri)) / 100)
          : Number(kt.gia_tri);

      await prisma.lich_su_khau_tru_khac_nv.create({
        data: {
          id_lich_su_khau_tru: `KT26${String(ktCounter).padStart(6, "0")}`,
          cccd_nv: emp.cccd,
          id_khau_tru: kt.id_khau_tru,
          thang: 5,
          nam: 2026,
          so_tien_ap_dung: soTienApDung,
          ghi_chu: kt.mo_ta,
        },
      });
      ktCounter++;
    }
  }

  // ============================================
  // BƯỚC 11: THUẾ TNCN
  // ============================================
  console.log("\n📌 11. TẠO LỊCH SỬ THUẾ...");

  for (let i = 0; i < employees.length; i++) {
    const emp = employees[i];
    const tongThuNhap =
      emp.profile.luong_co_ban + 3000000 + Math.floor(Math.random() * 5000000);
    const tongGiamTru = 11000000 + Math.floor(Math.random() * 2) * 4400000; // 0-2 người phụ thuộc
    const thuNhapChiuThue = Math.max(tongThuNhap - tongGiamTru, 0);

    // Tính thuế theo bậc
    let soThue = 0;
    if (thuNhapChiuThue > 0) {
      if (thuNhapChiuThue <= 5000000) soThue = thuNhapChiuThue * 0.05;
      else if (thuNhapChiuThue <= 10000000)
        soThue = 250000 + (thuNhapChiuThue - 5000000) * 0.1;
      else if (thuNhapChiuThue <= 18000000)
        soThue = 750000 + (thuNhapChiuThue - 10000000) * 0.15;
      else if (thuNhapChiuThue <= 32000000)
        soThue = 1950000 + (thuNhapChiuThue - 18000000) * 0.2;
      else if (thuNhapChiuThue <= 52000000)
        soThue = 4750000 + (thuNhapChiuThue - 32000000) * 0.25;
      else if (thuNhapChiuThue <= 80000000)
        soThue = 9750000 + (thuNhapChiuThue - 52000000) * 0.3;
      else soThue = 18150000 + (thuNhapChiuThue - 80000000) * 0.35;
    }

    await prisma.lich_su_thue_tncn.create({
      data: {
        id_lich_su_thue: `LST${String(i + 1).padStart(4, "0")}`,
        cccd_nv: emp.cccd,
        thang: 5,
        nam: 2025,
        tong_thu_nhap: tongThuNhap,
        thu_nhap_chiu_thue: tongThuNhap,
        tong_giam_tru: tongGiamTru,
        thu_nhap_tinh_thue: thuNhapChiuThue,
        so_thue_phai_nop: Math.round(soThue),
        id_giam_tru: "GT2025",
      },
    });
  }

  for (let i = 0; i < employees.length; i++) {
    const emp = employees[i];
    const tongThuNhap =
      emp.profile.luong_co_ban + 3000000 + Math.floor(Math.random() * 5000000);
    const tongGiamTru = 11000000 + Math.floor(Math.random() * 2) * 4400000;
    const thuNhapChiuThue = Math.max(tongThuNhap - tongGiamTru, 0);

    let soThue = 0;
    if (thuNhapChiuThue > 0) {
      if (thuNhapChiuThue <= 5000000) soThue = thuNhapChiuThue * 0.05;
      else if (thuNhapChiuThue <= 10000000)
        soThue = 250000 + (thuNhapChiuThue - 5000000) * 0.1;
      else if (thuNhapChiuThue <= 18000000)
        soThue = 750000 + (thuNhapChiuThue - 10000000) * 0.15;
      else if (thuNhapChiuThue <= 32000000)
        soThue = 1950000 + (thuNhapChiuThue - 18000000) * 0.2;
      else if (thuNhapChiuThue <= 52000000)
        soThue = 4750000 + (thuNhapChiuThue - 32000000) * 0.25;
      else if (thuNhapChiuThue <= 80000000)
        soThue = 9750000 + (thuNhapChiuThue - 52000000) * 0.3;
      else soThue = 18150000 + (thuNhapChiuThue - 80000000) * 0.35;
    }

    await prisma.lich_su_thue_tncn.create({
      data: {
        id_lich_su_thue: `LST26${String(i + 1).padStart(4, "0")}`,
        cccd_nv: emp.cccd,
        thang: 5,
        nam: 2026,
        tong_thu_nhap: tongThuNhap,
        thu_nhap_chiu_thue: tongThuNhap,
        tong_giam_tru: tongGiamTru,
        thu_nhap_tinh_thue: thuNhapChiuThue,
        so_thue_phai_nop: Math.round(soThue),
        id_giam_tru: "GT2025",
      },
    });
  }
  // ============================================
  // BƯỚC 12: ĐƠN NGHỈ PHÉP
  // ============================================
  console.log("\n📌 12. TẠO ĐƠN NGHỈ PHÉP...");

  const loaiNghiList = await prisma.loai_nghi_phep.findMany();
  let donCounter = 1;

  for (const emp of employees) {
    const numLeaveRequests = Math.floor(Math.random() * 3); // 0-2 đơn nghỉ

    for (let l = 0; l < numLeaveRequests; l++) {
      const loaiNghi =
        loaiNghiList[Math.floor(Math.random() * loaiNghiList.length)];
      const tuNgay = new Date(
        2025,
        Math.floor(Math.random() * 5) + 1,
        Math.floor(Math.random() * 20) + 1,
      );
      const denNgay = new Date(tuNgay);
      denNgay.setDate(tuNgay.getDate() + 1 + Math.floor(Math.random() * 3));
      const soNgay =
        (denNgay.getTime() - tuNgay.getTime()) / (1000 * 3600 * 24) + 1;

      await prisma.don_nghi_phep.create({
        data: {
          id_don_nghi: `DN${String(donCounter).padStart(5, "0")}`,
          cccd_nv: emp.cccd,
          id_loai_nghi: loaiNghi.id_loai_nghi,
          tu_ngay: tuNgay,
          den_ngay: denNgay,
          so_ngay_yeu_cau: soNgay,
          so_ngay_duyet: soNgay,
          ly_do: `Nghỉ ${loaiNghi.ten_loai.toLowerCase()}`,
          nguoi_duyet: employees[0].cccd, // Giám đốc duyệt
          ngay_duyet: SEED_NOW,
          trang_thai: "DA_DUYET",
        },
      });
      donCounter++;
    }
  }

  // ============================================
  // BƯỚC 13: THƯỞNG PHẠT
  // ============================================
  console.log("\n📌 13. TẠO QUYẾT ĐỊNH THƯỞNG PHẠT...");

  const mucThuongPhats = await prisma.muc_thuong_phat.findMany({
    include: { loai_thuong_phat: true },
  });

  let qdCounter = 1;

  for (const emp of employees) {
    const numRewards = 1 + Math.floor(Math.random() * 2); // 1-2 quyết định

    for (let r = 0; r < numRewards; r++) {
      const mtp =
        mucThuongPhats[Math.floor(Math.random() * mucThuongPhats.length)];
      const yearForQD = 2025 + Math.floor(Math.random() * 2); // 2025 or 2026
      const monthForQD = Math.floor(Math.random() * 5) + 1;

      await prisma.quyet_dinh_thuong_phat.create({
        data: {
          id_qd_tp: `QDTP${String(qdCounter).padStart(5, "0")}`,
          so_quyet_dinh: `QDTP-${emp.cccd.slice(-6)}-${yearForQD}-${r + 1}`,
          cccd_nv: emp.cccd,
          id_muc_tp: mtp.id_muc_tp,
          gia_tri_ap_dung: Number(mtp.gia_tri),
          hinh_thuc_ap_dung: mtp.hinh_thuc,
          loai_ap_dung: mtp.loai_thuong_phat.loai,
          co_tinh_thue: mtp.co_tinh_thue,
          ngay_ban_hanh: new Date(yearForQD, monthForQD, 1),
          ngay_hieu_luc: new Date(yearForQD, monthForQD, 1),
          nguoi_ky: "Nguyễn Văn An",
          trang_thai: "HIEU_LUC",
        },
      });
      qdCounter++;
    }
  }

  // ============================================
  // BƯỚC 14: TÀI KHOẢN ADMIN
  // ============================================
  console.log("\n📌 14. TẠO TÀI KHOẢN ADMIN...");

  console.log("   - Tao luong de xuat thuong/phat mau...");
  const itManager = employees.find(
    (emp) => emp.profile.phong_ban_id === "IT" && emp.profile.is_manager,
  );
  const itEmployees = employees.filter(
    (emp) => emp.profile.phong_ban_id === "IT" && !emp.profile.is_manager,
  );
  const hrEmployee = employees.find((emp) => emp.profile.role === "hr");
  const director = employees[0];
  const rewardMuc = mucThuongPhats.find((mtp) => mtp.loai_thuong_phat.loai === "THUONG");
  const penaltyMuc = mucThuongPhats.find((mtp) => mtp.loai_thuong_phat.loai === "PHAT");

  if (itManager && itEmployees.length >= 2 && hrEmployee && director && rewardMuc && penaltyMuc) {
    const proposalRows = [
      {
        employee: itEmployees[0],
        muc: rewardMuc,
        value: Number(rewardMuc.gia_tri),
        reason: "Hoan thanh tot hang muc sprint thang 06/2026",
      },
      {
        employee: itEmployees[1],
        muc: penaltyMuc,
        value: Number(penaltyMuc.gia_tri),
        reason: "Vi pham quy dinh nop bao cao tien do",
      },
    ];

    await prisma.de_xuat_thuong_phat.create({
      data: {
        id_de_xuat: "DXTPSEED20260601",
        id_pb: "IT",
        tieu_de: "De xuat thuong/phat phong IT thang 06/2026",
        thang: 6,
        nam: 2026,
        ly_do_chung: "Truong phong tong hop khen thuong va ky luat trong thang",
        trang_thai: "APPLIED",
        cccd_truong_phong_lap: itManager.cccd,
        cccd_hr_xu_ly: hrEmployee.cccd,
        cccd_giam_doc_duyet: director.cccd,
        ngay_nop_hr: new Date("2026-06-25"),
        ngay_hr_gui_duyet: new Date("2026-06-26"),
        ngay_giam_doc_duyet: new Date("2026-06-27"),
        phan_hoi_hr: "HR da kiem tra va dong y trinh duyet",
        phan_hoi_giam_doc: "Phe duyet ap dung trong ky luong 06/2026",
      },
    });

    for (let i = 0; i < proposalRows.length; i++) {
      const row = proposalRows[i];
      const idQd = `QDXTP${String(i + 1).padStart(4, "0")}`;
      await prisma.quyet_dinh_thuong_phat.create({
        data: {
          id_qd_tp: idQd,
          so_quyet_dinh: `QDXTP-IT-202606-${i + 1}`,
          cccd_nv: row.employee.cccd,
          id_muc_tp: row.muc.id_muc_tp,
          gia_tri_ap_dung: row.value,
          hinh_thuc_ap_dung: row.muc.hinh_thuc,
          loai_ap_dung: row.muc.loai_thuong_phat.loai,
          co_tinh_thue: row.muc.co_tinh_thue,
          ngay_ban_hanh: new Date("2026-06-27"),
          ngay_hieu_luc: new Date("2026-06-01"),
          nguoi_ky: director.ho_ten,
          ghi_chu: row.reason,
          trang_thai: "HIEU_LUC",
        },
      });
      await prisma.chi_tiet_de_xuat_thuong_phat.create({
        data: {
          id_chi_tiet: `CTDXTPSEED2026060${i + 1}`,
          id_de_xuat: "DXTPSEED20260601",
          cccd_nv: row.employee.cccd,
          id_muc_tp: row.muc.id_muc_tp,
          gia_tri_de_xuat: row.value,
          hinh_thuc_de_xuat: row.muc.hinh_thuc,
          loai_ap_dung: row.muc.loai_thuong_phat.loai,
          co_tinh_thue: row.muc.co_tinh_thue,
          ly_do: row.reason,
          id_qd_tp: idQd,
        },
      });
    }
  }

  await prisma.tai_khoan.upsert({
    where: { ten_tai_khoan: "admin" },
    update: {},
    create: {
      ten_tai_khoan: "admin",
      mat_khau: hashedPassword,
      trang_thai: "HOATDONG",
      dang_nhap_lan_dau: false,
      id_vai_tro: roleMap.get("admin"),
    },
  });

  console.log("\n📌 15. TAO DU LIEU CHAM CONG...");
  await seedChamCong(prisma);

  console.log("\n📌 16. TAO DU LIEU BANG LUONG...");
  await seedPayroll(prisma);

  // ============================================
  // KẾT THÚC - THỐNG KÊ
  // ============================================
  console.log("\n" + "=".repeat(60));
  console.log("✅ SEED DỮ LIỆU HOÀN TẤT!");
  console.log("=".repeat(60));
  console.log(`📊 Tổng số nhân viên: ${employees.length}`);
  console.log(`📊 Tổng số phòng ban: ${await prisma.phong_ban.count()}`);
  console.log(`📊 Tổng số chức vụ: ${await prisma.chuc_vu.count()}`);
  console.log(`📊 Tổng số nhóm chức danh: ${await prisma.nhom_chuc_danh.count()}`);
  console.log(`📊 Tổng số tiêu chí P2: ${await prisma.danh_muc_tieu_chi.count()}`);
  console.log(
    `📊 Tổng số cấu hình tiêu chí P2: ${await prisma.cau_hinh_tieu_chi_chuc_vu.count()}`,
  );
  console.log(
    `📊 Tổng số phiếu đánh giá P2: ${await prisma.phieu_danh_gia_p2.count()}`,
  );
  console.log(
    `📊 Tổng số chi tiết đánh giá P2: ${await prisma.chi_tiet_danh_gia_p2.count()}`,
  );
  console.log(
    `📊 Tổng số bảng lương chức vụ: ${await prisma.bang_luong_chuc_vu.count()}`,
  );
  console.log(`📊 Tổng số phụ cấp: ${await prisma.phu_cap.count()}`);
  console.log(`📊 Tổng số bảo hiểm: ${await prisma.bao_hiem.count()}`);
  console.log(`📊 Tổng số khấu trừ: ${await prisma.khau_tru_khac.count()}`);
  console.log(
    `📊 Tổng số đơn nghỉ phép: ${await prisma.don_nghi_phep.count()}`,
  );
  console.log(
    `📊 Tổng số quyết định thưởng phạt: ${await prisma.quyet_dinh_thuong_phat.count()}`,
  );
  console.log(`📊 Tổng số thân nhân: ${await prisma.than_nhan.count()}`);
  console.log("=".repeat(60));
}

main()
  .catch((e) => {
    console.error("❌ LỖI KHI SEED:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });


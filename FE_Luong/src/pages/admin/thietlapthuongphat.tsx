import ThietLapKhauTru from "./thietlapkhautru";

const thuongPhatKeys = ["loai-thuong-phat", "muc-thuong-phat"];

export default function ThietLapThuongPhat() {
  return (
    <ThietLapKhauTru
      configKeys={thuongPhatKeys}
      pageTitle="Cấu hình thưởng / phạt"
      pageDescription="Quản lý loại thưởng phạt và mức thưởng phạt"
    />
  );
}

import ThietLapKhauTru from "./thietlapkhautru";

const ngayNghiLeKeys = ["ngay-nghi-le"];

export default function ThietLapNgayNghiLe() {
  return (
    <ThietLapKhauTru
      configKeys={ngayNghiLeKeys}
      pageTitle="Cấu hình ngày nghỉ lễ"
      pageDescription="Quản lý lịch ngày nghỉ lễ, số ngày nghỉ và trạng thái áp dụng"
    />
  );
}

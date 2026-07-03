import ThietLapKhauTru from "./thietlapkhautru";

const otKeys = ["cau-hinh-ot"];

export default function ThietLapOT() {
  return (
    <ThietLapKhauTru
      configKeys={otKeys}
      pageTitle="Cấu hình OT"
      pageDescription="Quản lý hệ số tăng ca, khung giờ OT và trạng thái áp dụng"
    />
  );
}

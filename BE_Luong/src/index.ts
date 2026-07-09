// cách ghi import này của TS
import express from "express"; // Import thư viện express để tạo server
import "dotenv/config";
import cors from "cors";
import xacthucRoutes from "./routes/xacthucRoutes";
import nhanVienRoutes from "./routes/nhanvienRoutes";
import phongBanRoutes from "./routes/phongbanRoutes";
import chucVuRoutes from "./routes/chucvuRoutes";
import phucapRoutes from "./routes/phucapRoutes";
import loaiPhuCapRoutes from "./routes/loaiphucapRouter";
import doituongphucapRoutes from "./routes/doituongphucapRoutes";
import loaikhautruRoutes from "./routes/khau_tru_router/loaikhautruRoutes";
import baohiemRoutes from "./routes/khau_tru_router/baohiemRoutes";
import khautrukhacRoutes from "./routes/khau_tru_router/khautrukhacRouter";
import bacthueRoutes from "./routes/thue_tncn_router/bacthueRoutes";
import giamtrugiacanhRoutes from "./routes/thue_tncn_router/giamtrugiacanhRoutes";
import loaithuongphatRoutes from "./routes/thuong_phat_router/loaithuongphatRoutes";
import mucthuongphatRoutes from "./routes/thuong_phat_router/mucthuongphatRoutes";
import dexuatthuongphatRoutes from "./routes/thuong_phat_router/dexuatthuongphatRoutes";
import loainghiphepRoutes from "./routes/nghi_phep_router/loainghiphepRoutes";
import chinhsachnghiphepRoutes from "./routes/nghi_phep_router/chinhsachnghiphepRoutes";
import ngaynghileRoutes from "./routes/nghi_phep_router/ngaynghileRoutes";
import doituongnghiphepRoutes from "./routes/nghi_phep_router/doituongnghiphepRoutes";
import donnghiphepRoutes from "./routes/nghi_phep_router/donnghiphepRoutes";
import nvdoituongRoutes from "./routes/nghi_phep_router/nvdoituongRoutes";
import cauhinhotRoutes from "./routes/ot_router/cauhinhotRoutes";
import baocaonhansuRoutes from "./routes/baocaonhansuRoutes";
import danhgiaRoutes from "./routes/danhgiaRoutes";
import p3Routes from "./routes/p3Routes";
import danhGiaNangLucRoutes from "./routes/danhGiaNangLucRoutes";
import chamcongRoutes from "./routes/chamcongRoutes";
import khuonmatRoutes from "./routes/khuonmatRoutes";
import bangluongRoutes from "./routes/bangluongRoutes";
import tonghopthunhapRoutes from "./routes/tonghopthunhapRoutes";
import quyetdinhnhansuRoutes from "./routes/quyetdinhnhansuRoutes";
import dashboardRoutes from "./routes/dashboardRoutes";
import { quyetdinhnhansuService } from "./services/quyetdinhnhansuService";
import { chamcongService } from "./services/chamcongService";

const app = express(); // Khai báo đối tượng app từ express

const PORT = process.env.PORT || 4000; // Khai báo PORT dùng cho server

app.use(
  cors({
    origin: "http://localhost:5173", // Cổng mặc định của React Vite
    credentials: true, // Cho phép truyền token/cookie
  }),
);

// Cấu hình cho req.body
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Cấu hình cho tuyenduong
xacthucRoutes(app);
nhanVienRoutes(app);
phongBanRoutes(app);
chucVuRoutes(app);
phucapRoutes(app);
loaiPhuCapRoutes(app);
doituongphucapRoutes(app);
loaikhautruRoutes(app);
baohiemRoutes(app);
khautrukhacRoutes(app);
bacthueRoutes(app);
giamtrugiacanhRoutes(app);
loaithuongphatRoutes(app);
mucthuongphatRoutes(app);
dexuatthuongphatRoutes(app);
loainghiphepRoutes(app);
chinhsachnghiphepRoutes(app);
ngaynghileRoutes(app);
doituongnghiphepRoutes(app);
donnghiphepRoutes(app);
nvdoituongRoutes(app);
cauhinhotRoutes(app);
baocaonhansuRoutes(app);
danhgiaRoutes(app);
p3Routes(app);
danhGiaNangLucRoutes(app);
chamcongRoutes(app);
khuonmatRoutes(app);
bangluongRoutes(app);
tonghopthunhapRoutes(app);
quyetdinhnhansuRoutes(app);
dashboardRoutes(app);
quyetdinhnhansuService.startDecisionScheduler();
chamcongService.startAttendanceScheduler();

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

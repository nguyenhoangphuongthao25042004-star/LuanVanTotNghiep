import express, { Express } from "express";
import { chamcongController } from "../controllers/chamcongController";
import { authorizeRole, verifyToken } from "../middlewares/xacthucMiddleware";

const employeeRoles = ["nhân viên", "nhÃ¢n viÃªn", "nhan vien", "emp", "employee"];
const managerRoles = ["trưởng phòng", "trÆ°á»Ÿng phÃ²ng", "truong phong", "manager"];
const hrRoles = ["hr", "admin"];
const directorRoles = ["giám đốc", "giÃ¡m Ä‘á»‘c", "giam doc", "director", "board"];

const chamcongRoutes = (app: Express) => {
  const router = express.Router();

  router.get("/bang", verifyToken, authorizeRole(...hrRoles), chamcongController.getAllBang);
  router.post("/bang", verifyToken, authorizeRole(...hrRoles), chamcongController.createBang);
  router.get("/bang/:id", verifyToken, authorizeRole(...hrRoles, ...managerRoles), chamcongController.getBangDetail);
  router.post("/bang/:id/gui", verifyToken, authorizeRole(...hrRoles), chamcongController.sendBang);
  router.post("/bang/:id/xu-ly-ngay-cong", verifyToken, authorizeRole(...hrRoles), chamcongController.xuLyNgayCong);
  router.post("/bang/:id/hr-chot", verifyToken, authorizeRole(...hrRoles), chamcongController.hrLockBang);
  router.patch("/ngay-cong/:id/dieu-chinh", verifyToken, authorizeRole(...hrRoles), chamcongController.hrAdjustNgayCong);
  router.get("/lich-su-dieu-chinh", verifyToken, authorizeRole(...hrRoles), chamcongController.getLichSuDieuChinhCong);
  router.get("/logs", verifyToken, authorizeRole(...hrRoles), chamcongController.getHrLogs);
  router.get("/ngay-cong", verifyToken, authorizeRole(...hrRoles), chamcongController.getHrNgayCong);
  router.get("/don-bo-sung-cong", verifyToken, authorizeRole(...hrRoles), chamcongController.getHrDonBoSungCong);
  router.get("/don-ot", verifyToken, authorizeRole(...hrRoles), chamcongController.getHrDonOt);
  router.get("/cau-hinh/ca-lam-viec", verifyToken, authorizeRole(...hrRoles), chamcongController.getCaLamViec);
  router.post("/cau-hinh/ca-lam-viec", verifyToken, authorizeRole(...hrRoles), chamcongController.createCaLamViec);
  router.put("/cau-hinh/ca-lam-viec/:maCa", verifyToken, authorizeRole(...hrRoles), chamcongController.updateCaLamViec);
  router.patch("/cau-hinh/ca-lam-viec/:maCa", verifyToken, authorizeRole(...hrRoles), chamcongController.updateCaLamViec);

  router.get("/ky-cong", verifyToken, authorizeRole(...employeeRoles, ...managerRoles, ...hrRoles), chamcongController.getAllBang);
  router.post("/ky-cong", verifyToken, authorizeRole(...hrRoles), chamcongController.createBang);
  router.get("/ky-cong/:id", verifyToken, authorizeRole(...hrRoles, ...managerRoles), chamcongController.getBangDetail);
  router.post("/ky-cong/:id/xu-ly-ngay-cong", verifyToken, authorizeRole(...hrRoles), chamcongController.xuLyNgayCong);
  router.post("/ky-cong/:id/chot", verifyToken, authorizeRole(...hrRoles), chamcongController.hrLockBang);

  router.get("/nhan-vien/me", verifyToken, authorizeRole(...employeeRoles, ...managerRoles, ...hrRoles), chamcongController.getMyAttendance);
  router.get("/nhan-vien/bang-cong", verifyToken, authorizeRole(...employeeRoles, ...managerRoles, ...hrRoles), chamcongController.getMyMonthlyAttendance);
  router.post("/nhan-vien/bang-cong/:id/xac-nhan", verifyToken, authorizeRole(...employeeRoles, ...managerRoles, ...hrRoles), chamcongController.confirmEmployee);
  router.get("/nhan-vien/logs", verifyToken, authorizeRole(...employeeRoles, ...managerRoles, ...hrRoles), chamcongController.getMyLogs);
  router.post("/nhan-vien/logs", verifyToken, authorizeRole(...employeeRoles, ...managerRoles, ...hrRoles), chamcongController.createLog);
  router.post("/nhan-vien/ngoai-le", verifyToken, authorizeRole(...employeeRoles, ...managerRoles, ...hrRoles), chamcongController.createNgoaiLe);
  router.post("/nhan-vien/don-bo-sung-cong", verifyToken, authorizeRole(...employeeRoles, ...managerRoles, ...hrRoles), chamcongController.createNgoaiLe);
  router.post("/nhan-vien/don-ot", verifyToken, authorizeRole(...employeeRoles, ...managerRoles, ...hrRoles), chamcongController.createOt);
  router.get("/nhan-vien/don-ot", verifyToken, authorizeRole(...employeeRoles, ...managerRoles, ...hrRoles), chamcongController.getMyDonOt);
  router.post("/chi-tiet/:id/chot", verifyToken, authorizeRole(...employeeRoles, ...managerRoles, ...hrRoles), chamcongController.confirmEmployee);
  router.post("/chi-tiet/:id/phan-anh", verifyToken, authorizeRole(...employeeRoles, ...managerRoles, ...hrRoles), chamcongController.createDispute);

  router.get("/truong-phong/chi-tiet", verifyToken, authorizeRole(...managerRoles), chamcongController.getManagerDetails);
  router.get("/truong-phong/bang-cong", verifyToken, authorizeRole(...managerRoles), chamcongController.getManagerDetails);
  router.get("/truong-phong/phan-anh", verifyToken, authorizeRole(...managerRoles, ...hrRoles), chamcongController.getManagerDisputes);
  router.get("/truong-phong/ngoai-le", verifyToken, authorizeRole(...managerRoles, ...hrRoles), chamcongController.getManagerNgoaiLe);
  router.get("/truong-phong/don-ot", verifyToken, authorizeRole(...managerRoles, ...hrRoles), chamcongController.getManagerDonOt);
  router.post("/truong-phong/ngoai-le/:id/xu-ly", verifyToken, authorizeRole(...managerRoles, ...hrRoles), chamcongController.resolveNgoaiLe);
  router.post("/truong-phong/don-bo-sung-cong/:id/xu-ly", verifyToken, authorizeRole(...managerRoles, ...hrRoles), chamcongController.resolveNgoaiLe);
  router.post("/truong-phong/don-ot/:id/xu-ly", verifyToken, authorizeRole(...managerRoles, ...hrRoles), chamcongController.resolveOt);
  router.post("/truong-phong/phan-anh/:id/xu-ly", verifyToken, authorizeRole(...managerRoles, ...hrRoles), chamcongController.resolveDispute);
  router.post("/truong-phong/bang/:id/chot", verifyToken, authorizeRole(...managerRoles), chamcongController.managerLockDepartment);
  router.post("/truong-phong/ky-cong/:id/xac-nhan", verifyToken, authorizeRole(...managerRoles), chamcongController.managerLockDepartment);

  router.get("/ban-giam-doc/don-ot", verifyToken, authorizeRole(...directorRoles, ...hrRoles), chamcongController.getBoardDonOt);
  router.post("/ban-giam-doc/don-ot/:id/xu-ly", verifyToken, authorizeRole(...directorRoles, ...hrRoles), chamcongController.resolveOt);

  app.use("/api/cham-cong", router);
};

export default chamcongRoutes;

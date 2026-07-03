import express, { Express } from "express";
import { bangluongController } from "../controllers/bangluongController";
import { authorizeRole, verifyToken } from "../middlewares/xacthucMiddleware";

const employeeRoles = ["nhân viên", "nhan vien", "emp", "employee"];
const managerRoles = ["trưởng phòng", "truong phong", "manager"];
const directorRoles = ["giám đốc", "giam doc", "director", "board", "admin"];
const hrRoles = ["hr", "admin"];

const bangluongRoutes = (app: Express) => {
  const router = express.Router();

  router.get("/ky-luong", verifyToken, authorizeRole(...hrRoles, ...directorRoles), bangluongController.getKyLuong);
  router.post("/ky-luong", verifyToken, authorizeRole(...hrRoles), bangluongController.createKyLuong);
  router.get("/ky-luong/:id", verifyToken, authorizeRole(...hrRoles, ...directorRoles), bangluongController.getKyLuongDetail);
  router.post("/ky-luong/:id/sinh-bang-luong", verifyToken, authorizeRole(...hrRoles), bangluongController.generatePayroll);
  router.post("/ky-luong/:id/sinh", verifyToken, authorizeRole(...hrRoles), bangluongController.generatePayroll);
  router.post("/ky-luong/:id/generate", verifyToken, authorizeRole(...hrRoles), bangluongController.generatePayroll);
  router.post("/ky-luong/:id/generate-payroll", verifyToken, authorizeRole(...hrRoles), bangluongController.generatePayroll);
  router.post("/ky-luong/:id/phieu-luong/sinh", verifyToken, authorizeRole(...hrRoles), bangluongController.generatePayroll);
  router.post("/ky-luong/:id/gui-phieu-tam", verifyToken, authorizeRole(...hrRoles), bangluongController.sendTemporaryPayslips);
  router.post("/ky-luong/:id/gui-duyet", verifyToken, authorizeRole(...hrRoles), bangluongController.submitKyLuong);
  router.post("/ky-luong/:id/duyet", verifyToken, authorizeRole(...directorRoles), bangluongController.approveKyLuong);
  router.post("/ky-luong/:id/tu-choi", verifyToken, authorizeRole(...directorRoles), bangluongController.rejectKyLuong);
  router.post("/ky-luong/:id/cong-bo", verifyToken, authorizeRole(...hrRoles), bangluongController.publishKyLuong);
  router.post("/ky-luong/:id/khoa", verifyToken, authorizeRole(...hrRoles), bangluongController.lockKyLuong);

  router.get("/phieu-luong", verifyToken, authorizeRole(...hrRoles, ...directorRoles), bangluongController.getPhieuLuong);
  router.get("/me", verifyToken, authorizeRole(...employeeRoles, ...managerRoles, ...hrRoles, ...directorRoles), bangluongController.getMyPhieuLuong);
  router.get("/phan-hoi-luong", verifyToken, authorizeRole(...hrRoles), bangluongController.getPayrollFeedback);
  router.get("/phan-hoi-luong/:id", verifyToken, authorizeRole(...hrRoles), bangluongController.getPayrollFeedbackDetail);
  router.post("/phieu-luong/:id/phan-hoi", verifyToken, authorizeRole(...employeeRoles, ...managerRoles), bangluongController.createPayrollFeedback);
  router.post("/phan-hoi-luong/:id/dieu-chinh", verifyToken, authorizeRole(...hrRoles), bangluongController.adjustPayrollFeedback);
  router.post("/phan-hoi-luong/:id/xu-ly", verifyToken, authorizeRole(...hrRoles), bangluongController.resolvePayrollFeedback);

  app.use("/api/bang-luong", router);
};

export default bangluongRoutes;

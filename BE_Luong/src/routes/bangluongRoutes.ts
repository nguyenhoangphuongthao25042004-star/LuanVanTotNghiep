import express, { Express } from "express";
import { bangluongController } from "../controllers/bangluongController";
import { authorizeRole, verifyToken } from "../middlewares/xacthucMiddleware";

const employeeRoles = ["nhan_vien"];
const managerRoles = ["truong_phong"];
const hrRoles = ["hr", "admin"];

const bangluongRoutes = (app: Express) => {
  const router = express.Router();

  router.get("/ky-luong", verifyToken, authorizeRole(...hrRoles), bangluongController.getKyLuong);
  router.post("/ky-luong", verifyToken, authorizeRole(...hrRoles), bangluongController.createKyLuong);
  router.put("/ky-luong/:id", verifyToken, authorizeRole(...hrRoles), bangluongController.updateKyLuong);
  router.get("/ky-luong/:id", verifyToken, authorizeRole(...hrRoles), bangluongController.getKyLuongDetail);
  router.post("/ky-luong/:id/sinh-bang-luong", verifyToken, authorizeRole(...hrRoles), bangluongController.generatePayroll);
  router.post("/ky-luong/:id/gui-phieu-tam", verifyToken, authorizeRole(...hrRoles), bangluongController.sendTemporaryPayslips);
  router.post("/ky-luong/:id/khoa", verifyToken, authorizeRole(...hrRoles), bangluongController.lockKyLuong);

  router.get("/phieu-luong", verifyToken, authorizeRole(...hrRoles), bangluongController.getPhieuLuong);
  router.get("/me", verifyToken, authorizeRole(...employeeRoles, ...managerRoles, ...hrRoles), bangluongController.getMyPhieuLuong);
  router.get("/phan-hoi-luong", verifyToken, authorizeRole(...hrRoles), bangluongController.getPayrollFeedback);
  router.get("/phan-hoi-luong/:id", verifyToken, authorizeRole(...hrRoles), bangluongController.getPayrollFeedbackDetail);
  router.post("/phieu-luong/:id/phan-hoi", verifyToken, authorizeRole(...employeeRoles, ...managerRoles), bangluongController.createPayrollFeedback);
  router.post("/phan-hoi-luong/:id/xem-truoc", verifyToken, authorizeRole(...hrRoles), bangluongController.previewPayrollFeedback);
  router.post("/phan-hoi-luong/:id/dieu-chinh", verifyToken, authorizeRole(...hrRoles), bangluongController.adjustPayrollFeedback);
  router.post("/phan-hoi-luong/:id/xu-ly", verifyToken, authorizeRole(...hrRoles), bangluongController.resolvePayrollFeedback);

  // Payroll Version / Payroll History — HR
  router.get("/phieu-luong/phien-ban/so-sanh", verifyToken, authorizeRole(...hrRoles), bangluongController.comparePhienBan);
  router.get("/phieu-luong/:id/phien-ban", verifyToken, authorizeRole(...hrRoles), bangluongController.getPhienBanList);

  app.use("/api/bang-luong", router);
};

export default bangluongRoutes;

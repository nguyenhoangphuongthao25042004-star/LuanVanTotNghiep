import express, { Express } from "express";
import { p3Controller } from "../controllers/p3Controller";
import { authorizeRole, verifyToken } from "../middlewares/xacthucMiddleware";

const employeeRoles = ["nhan vien", "employee", "nhân viên"];
const managerRoles = ["truong phong", "manager", "trưởng phòng"];
const directorRoles = ["giam doc", "director", "board", "giám đốc"];
const resultRoles = ["admin", "hr", ...directorRoles, ...managerRoles, ...employeeRoles];
const workflowRoles = ["admin", ...directorRoles, ...managerRoles];

const p3Routes = (app: Express) => {
  const router = express.Router();

  router.get("/he-so", verifyToken, authorizeRole("admin"), p3Controller.getAllHeSo);
  router.post("/he-so", verifyToken, authorizeRole("admin"), p3Controller.createHeSo);
  router.put("/he-so/:id", verifyToken, authorizeRole("admin"), p3Controller.updateHeSo);
  router.delete("/he-so/:id", verifyToken, authorizeRole("admin"), p3Controller.deleteHeSo);

  router.get("/kpi", verifyToken, authorizeRole("admin"), p3Controller.getAllKpi);
  router.post("/kpi", verifyToken, authorizeRole("admin"), p3Controller.createKpi);
  router.put("/kpi/:id", verifyToken, authorizeRole("admin"), p3Controller.updateKpi);
  router.delete("/kpi/:id", verifyToken, authorizeRole("admin"), p3Controller.deleteKpi);

  router.get("/khung", verifyToken, authorizeRole("admin"), p3Controller.getAllKhung);
  router.post("/khung", verifyToken, authorizeRole("admin"), p3Controller.createKhung);
  router.get("/khung/:id", verifyToken, authorizeRole("admin"), p3Controller.getKhungDetail);
  router.put("/khung/:id", verifyToken, authorizeRole("admin"), p3Controller.updateKhung);
  router.delete("/khung/:id", verifyToken, authorizeRole("admin"), p3Controller.deleteKhung);

  router.get("/gan-kpi", verifyToken, authorizeRole(...resultRoles), p3Controller.getAllGanKpi);
  router.get("/form/:cccd_nv", verifyToken, authorizeRole(...workflowRoles), p3Controller.getFormGanKpi);
  router.post("/gan-kpi/batch", verifyToken, authorizeRole(...managerRoles), p3Controller.createGanKpiBatch);
  router.post("/gan-kpi/batch/submit", verifyToken, authorizeRole(...managerRoles), p3Controller.submitGanKpiBatch);
  router.post("/gan-kpi/batch/approve", verifyToken, authorizeRole(...directorRoles), p3Controller.approveGanKpiBatch);
  router.post("/gan-kpi/batch/reject", verifyToken, authorizeRole(...directorRoles), p3Controller.rejectGanKpiBatch);
  router.post("/gan-kpi", verifyToken, authorizeRole(...managerRoles), p3Controller.createGanKpi);
  router.get("/gan-kpi/:id", verifyToken, authorizeRole(...resultRoles), p3Controller.getGanKpiDetail);
  router.put("/gan-kpi/:id", verifyToken, authorizeRole(...managerRoles), p3Controller.updateGanKpi);
  router.post("/gan-kpi/:id/evaluate", verifyToken, authorizeRole(...managerRoles), p3Controller.evaluateGanKpi);
  router.post("/gan-kpi/:id/phan-hoi", verifyToken, authorizeRole(...employeeRoles), p3Controller.createEmployeeFeedback);
  router.post("/phan-hoi/:id/xu-ly", verifyToken, authorizeRole(...managerRoles), p3Controller.resolveEmployeeFeedback);
  router.post("/gan-kpi/:id/chot-phong-ban", verifyToken, authorizeRole(...managerRoles), p3Controller.lockDepartmentKpi);
  router.post("/gan-kpi/:id/submit", verifyToken, authorizeRole(...managerRoles), p3Controller.submitGanKpi);
  router.post("/gan-kpi/:id/approve", verifyToken, authorizeRole(...directorRoles), p3Controller.approveGanKpi);
  router.post("/gan-kpi/:id/reject", verifyToken, authorizeRole(...directorRoles), p3Controller.rejectGanKpi);

  router.get("/lich-su/:cccd_nv", verifyToken, authorizeRole(...resultRoles), p3Controller.getLichSuNhanVien);
  router.get("/bao-cao-cuoi-thang", verifyToken, authorizeRole("hr", "admin", ...directorRoles), p3Controller.getBaoCaoCuoiThang);
  router.put("/nhom-chuc-danh/:id/luong-p3", verifyToken, authorizeRole("admin"), p3Controller.updateNhomChucDanhP3);

  app.use("/api/p3", router);
};

export default p3Routes;

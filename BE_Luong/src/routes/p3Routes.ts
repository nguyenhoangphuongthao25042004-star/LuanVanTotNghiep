import express, { Express } from "express";
import { p3Controller } from "../controllers/p3Controller";
import { authorizeRole, verifyToken } from "../middlewares/xacthucMiddleware";

const employeeRoles = ["nhan_vien"];
const managerRoles = ["truong_phong"];
const directorRoles = ["giam_doc"];
const hrRoles = ["hr", "admin"];
const resultRoles = ["admin", "hr", "giam_doc", "truong_phong", "nhan_vien"];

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

  router.get("/gan-kpi", verifyToken, authorizeRole(...resultRoles), p3Controller.getAllGanKpi);
  router.get("/form/:cccd_nv", verifyToken, authorizeRole(...managerRoles), p3Controller.getFormGanKpi);

  // Truong phong nhap chi tieu KPI dau thang cho nhan vien cua phong minh
  router.post("/gan-kpi/batch", verifyToken, authorizeRole(...managerRoles), p3Controller.createGanKpiBatch);
  router.post("/gan-kpi/batch/submit", verifyToken, authorizeRole(...managerRoles), p3Controller.submitGanKpiBatch);
  router.post("/gan-kpi", verifyToken, authorizeRole(...managerRoles), p3Controller.createGanKpi);
  router.put("/gan-kpi/:id", verifyToken, authorizeRole(...managerRoles), p3Controller.updateGanKpi);
  router.post("/gan-kpi/:id/submit", verifyToken, authorizeRole(...managerRoles), p3Controller.submitGanKpi);

  // Giam doc duyet chi tieu KPI (chot) truoc khi nhan vien thuc hien
  router.post("/gan-kpi/batch/approve", verifyToken, authorizeRole(...directorRoles), p3Controller.approveGanKpiBatch);
  router.post("/gan-kpi/batch/reject", verifyToken, authorizeRole(...directorRoles), p3Controller.rejectGanKpiBatch);
  router.post("/gan-kpi/:id/approve", verifyToken, authorizeRole(...directorRoles), p3Controller.approveGanKpi);
  router.post("/gan-kpi/:id/reject", verifyToken, authorizeRole(...directorRoles), p3Controller.rejectGanKpi);

  // Truong phong cham diem cuoi thang (mot lan, khong sua) + xu ly phan hoi nhan vien
  router.post("/gan-kpi/:id/evaluate", verifyToken, authorizeRole(...managerRoles), p3Controller.evaluateGanKpi);
  router.post("/phan-hoi/:id/xu-ly", verifyToken, authorizeRole(...managerRoles), p3Controller.resolveEmployeeFeedback);

  router.get("/gan-kpi/:id", verifyToken, authorizeRole(...resultRoles), p3Controller.getGanKpiDetail);
  router.post("/gan-kpi/:id/phan-hoi", verifyToken, authorizeRole(...employeeRoles), p3Controller.createEmployeeFeedback);

  router.get("/lich-su/:cccd_nv", verifyToken, authorizeRole(...resultRoles), p3Controller.getLichSuNhanVien);
  router.get("/bao-cao-cuoi-thang", verifyToken, authorizeRole(...hrRoles, ...directorRoles), p3Controller.getBaoCaoCuoiThang);
  router.get("/nhom-chuc-danh", verifyToken, authorizeRole("admin", "hr"), p3Controller.getAllNhomChucDanhP3);
  router.post("/nhom-chuc-danh", verifyToken, authorizeRole("admin"), p3Controller.createNhomChucDanhP3);
  router.put("/nhom-chuc-danh/:id", verifyToken, authorizeRole("admin"), p3Controller.updateNhomChucDanhP3);
  router.delete("/nhom-chuc-danh/:id", verifyToken, authorizeRole("admin"), p3Controller.deleteNhomChucDanhP3);
  router.put("/nhom-chuc-danh/:id/luong-p3", verifyToken, authorizeRole("admin"), p3Controller.updateNhomChucDanhP3);

  app.use("/api/p3", router);
};

export default p3Routes;

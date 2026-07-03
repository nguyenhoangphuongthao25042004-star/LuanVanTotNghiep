import express, { Express } from "express";
import { tonghopthunhapController } from "../controllers/tonghopthunhapController";
import { authorizeRole, verifyToken } from "../middlewares/xacthucMiddleware";

const employeeRoles = ["nhân viên", "nhan vien", "emp", "employee", "trưởng phòng", "truong phong", "manager"];
const hrRoles = ["hr", "admin"];
const directorRoles = ["giám đốc", "giam doc", "director", "board"];

const tonghopthunhapRoutes = (app: Express) => {
  const router = express.Router();

  router.get("/", verifyToken, authorizeRole(...hrRoles, ...directorRoles), tonghopthunhapController.getAll);
  router.post("/", verifyToken, authorizeRole(...hrRoles), tonghopthunhapController.create);
  router.get("/:id", verifyToken, authorizeRole(...hrRoles, ...directorRoles), tonghopthunhapController.getDetail);
  router.put("/:id/chi-tiet", verifyToken, authorizeRole(...hrRoles), tonghopthunhapController.updateDetails);
  router.post("/:id/cong-khai", verifyToken, authorizeRole(...hrRoles), tonghopthunhapController.publish);
  router.post("/:id/khoa", verifyToken, authorizeRole(...hrRoles), tonghopthunhapController.lock);

  router.get("/cua-toi/danh-sach", verifyToken, authorizeRole(...employeeRoles), tonghopthunhapController.getMine);
  router.get("/:id/cua-toi", verifyToken, authorizeRole(...employeeRoles), tonghopthunhapController.getMyDetail);
  router.post("/:id/phan-hoi", verifyToken, authorizeRole(...employeeRoles), tonghopthunhapController.createFeedback);
  router.post("/phan-hoi/:id/xu-ly", verifyToken, authorizeRole(...hrRoles), tonghopthunhapController.resolveFeedback);

  app.use("/api/tong-hop-thu-nhap", router);
};

export default tonghopthunhapRoutes;

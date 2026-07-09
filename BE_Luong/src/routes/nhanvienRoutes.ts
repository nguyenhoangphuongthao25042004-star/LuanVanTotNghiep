import express, { Express } from "express";
import { nhanVienController } from "../controllers/nhanvienController";
import { authorizeRole, verifyToken } from "../middlewares/xacthucMiddleware";

const selfRoles = ["nhan_vien", "truong_phong"];

const nhanVienRoutes = (app: Express) => {
  const router = express.Router();

  router.get("/me/home", verifyToken, authorizeRole(...selfRoles), nhanVienController.getHomeProfile);
  router.get("/", verifyToken, authorizeRole("hr"), nhanVienController.getAllEmployees);
  router.get("/search", verifyToken, authorizeRole("hr"), nhanVienController.timkiemEmployees);
  router.get("/:cccd", verifyToken, authorizeRole("hr"), nhanVienController.getEmployeeDetail);

  app.use("/api/nhan-vien", router);
};

export default nhanVienRoutes;

import express, { Express } from "express";
import { baocaonhansuController } from "../controllers/baocaonhansuController";
import { authorizeRole, verifyToken } from "../middlewares/xacthucMiddleware";

const baocaonhansuRoutes = (app: Express) => {
  const router = express.Router();

  router.get(
    "/phu-cap",
    verifyToken,
    authorizeRole("admin", "hr"),
    baocaonhansuController.getPhuCap,
  );
  router.get(
    "/khau-tru",
    verifyToken,
    authorizeRole("admin", "hr"),
    baocaonhansuController.getKhauTru,
  );
  router.get(
    "/ot",
    verifyToken,
    authorizeRole("admin", "hr"),
    baocaonhansuController.getOT,
  );
  router.get(
    "/ngay-nghi-le",
    verifyToken,
    authorizeRole("admin", "hr"),
    baocaonhansuController.getNgayNghiLe,
  );
  router.get(
    "/nghi-phep-nam",
    verifyToken,
    authorizeRole("admin", "hr"),
    baocaonhansuController.getNghiPhepNam,
  );
  router.get(
    "/thuong-phat",
    verifyToken,
    authorizeRole("admin", "hr"),
    baocaonhansuController.getThuongPhat,
  );

  app.use("/api/hr", router);
};

export default baocaonhansuRoutes;

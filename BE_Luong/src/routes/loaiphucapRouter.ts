import { Router } from "express";
import express, { Express } from "express";
import { phucapController } from "../controllers/loaiphucapController";
import { verifyToken, authorizeRole } from "../middlewares/xacthucMiddleware";

const LoaiPhuCapRoutes = (app: Express) => {
    
  const router = express.Router();
  router.get("/", verifyToken, phucapController.getAllLoaiPhuCap);
  router.get("/:id", verifyToken, phucapController.getLoaiPhuCapById);
  router.post(
    "/create",
    verifyToken,
    authorizeRole("admin"),
    phucapController.createLoaiPhuCap,
  );
  router.put(
    "/update/:id",
    verifyToken,
    authorizeRole("admin"),
    phucapController.updateLoaiPhuCap,
  );
  router.delete(
    "/delete/:id",
    verifyToken,
    authorizeRole("admin"),
    phucapController.deleteLoaiPhuCap,
  );
  app.use("/api/loai-phu-cap", router);
};

export default LoaiPhuCapRoutes;

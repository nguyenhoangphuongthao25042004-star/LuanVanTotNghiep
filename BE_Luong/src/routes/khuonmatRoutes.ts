import express, { Express } from "express";
import { khuonmatController } from "../controllers/khuonmatController";
import { authorizeRole, verifyToken } from "../middlewares/xacthucMiddleware";

const hrRoles = ["hr", "admin"];

const khuonmatRoutes = (app: Express) => {
  const router = express.Router();

  router.get("/dang-ky/:cccd/kiem-tra", khuonmatController.kiemTraNhanVienDangKy);
  router.get("/dang-ky/kiem-tra", khuonmatController.kiemTraNhanVienDangKy);
  router.post("/dang-ky/kiem-tra-trung", khuonmatController.kiemTraTrungKhuonMat);
  router.post("/dang-ky", khuonmatController.dangKyHoSo);
  router.post("/nhan-dien/sync", khuonmatController.syncNhanDien);
  router.get("/ho-so/embeddings", khuonmatController.getHoSoEmbeddings);

  router.get("/nhat-ky", verifyToken, authorizeRole(...hrRoles), khuonmatController.getNhatKyNhanDien);

  app.use("/api/khuon-mat", router);
};

export default khuonmatRoutes;

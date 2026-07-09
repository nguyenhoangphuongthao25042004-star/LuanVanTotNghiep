import express, { Express } from "express";
import { khuonmatController } from "../controllers/khuonmatController";
import { authorizeRole, verifyToken } from "../middlewares/xacthucMiddleware";

const hrRoles = ["hr", "admin"];
const dangKyRoles = ["hr", "admin"];
const nhanDienRoles = ["hr", "admin", "truong_phong", "nhan_vien"];

const khuonmatRoutes = (app: Express) => {
  const router = express.Router();

  router.get("/dang-ky/:cccd/kiem-tra", verifyToken, authorizeRole(...dangKyRoles), khuonmatController.kiemTraNhanVienDangKy);
  router.get("/dang-ky/kiem-tra", verifyToken, authorizeRole(...dangKyRoles), khuonmatController.kiemTraNhanVienDangKy);
  router.post("/dang-ky/kiem-tra-trung", verifyToken, authorizeRole(...dangKyRoles), khuonmatController.kiemTraTrungKhuonMat);
  router.post("/dang-ky", verifyToken, authorizeRole(...dangKyRoles), khuonmatController.dangKyHoSo);
  router.post("/nhan-dien/sync", verifyToken, authorizeRole(...nhanDienRoles), khuonmatController.syncNhanDien);
  router.get("/ho-so/embeddings", verifyToken, authorizeRole(...hrRoles), khuonmatController.getHoSoEmbeddings);

  router.get("/nhat-ky", verifyToken, authorizeRole(...hrRoles), khuonmatController.getNhatKyNhanDien);

  app.use("/api/khuon-mat", router);
};

export default khuonmatRoutes;

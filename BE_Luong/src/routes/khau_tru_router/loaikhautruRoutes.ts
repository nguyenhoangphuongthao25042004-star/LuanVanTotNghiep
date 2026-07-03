import express, { Express } from "express";
import { loaikhautruController } from "../../controllers/khau_tru_controller/loaikhautruController";
import { verifyToken, authorizeRole } from "../../middlewares/xacthucMiddleware";

const loaikhautruRoutes = (app: Express) => {
  const router = express.Router();

  router.get("/", verifyToken, loaikhautruController.getData);
  router.get("/:id", verifyToken, loaikhautruController.GetDataDetail);
  router.post(
    "/create",
    verifyToken,
    authorizeRole("admin"),
    loaikhautruController.CreateData,
  );
  router.put(
    "/update/:id",
    verifyToken,
    authorizeRole("admin"),
    loaikhautruController.UpdateData,
  );
  router.delete(
    "/delete/:id",
    verifyToken,
    authorizeRole("admin"),
    loaikhautruController.DeleteData,
  );

  app.use("/api/loai-khau-tru", router);
};

export default loaikhautruRoutes;

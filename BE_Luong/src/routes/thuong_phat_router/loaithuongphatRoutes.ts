import express, { Express } from "express";
import { loaithuongphatController } from "../../controllers/thuong_phat_controller/loaithuongphatController";
import { verifyToken, authorizeRole } from "../../middlewares/xacthucMiddleware";

const loaithuongphatRoutes = (app: Express) => {
  const router = express.Router();

  router.get("/", verifyToken, loaithuongphatController.getAll);
  router.get("/:id", verifyToken, loaithuongphatController.getDetail);
  router.post(
    "/create",
    verifyToken,
    authorizeRole("admin"),
    loaithuongphatController.create,
  );
  router.put(
    "/update/:id",
    verifyToken,
    authorizeRole("admin"),
    loaithuongphatController.update,
  );
  router.delete(
    "/delete/:id",
    verifyToken,
    authorizeRole("admin"),
    loaithuongphatController.remove,
  );

  app.use("/api/loai-thuong-phat", router);
};

export default loaithuongphatRoutes;

import express, { Express } from "express";
import { mucthuongphatController } from "../../controllers/thuong_phat_controller/mucthuongphatController";
import { verifyToken, authorizeRole } from "../../middlewares/xacthucMiddleware";

const mucthuongphatRoutes = (app: Express) => {
  const router = express.Router();

  router.get("/", verifyToken, mucthuongphatController.getAll);
  router.get("/:id", verifyToken, mucthuongphatController.getDetail);
  router.post(
    "/create",
    verifyToken,
    authorizeRole("admin"),
    mucthuongphatController.create,
  );
  router.put(
    "/update/:id",
    verifyToken,
    authorizeRole("admin"),
    mucthuongphatController.update,
  );
  router.delete(
    "/delete/:id",
    verifyToken,
    authorizeRole("admin"),
    mucthuongphatController.remove,
  );

  app.use("/api/muc-thuong-phat", router);
};

export default mucthuongphatRoutes;

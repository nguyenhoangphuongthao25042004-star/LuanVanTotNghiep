import express, { Express } from "express";
import { baohiemController } from "../../controllers/khau_tru_controller/baohiemController";
import { verifyToken, authorizeRole } from "../../middlewares/xacthucMiddleware";

const baohiemRoutes = (app: Express) => {
  const router = express.Router();

  router.get("/", verifyToken, baohiemController.getAll);
  router.get("/:id", verifyToken, baohiemController.getDetail);
  router.post(
    "/create",
    verifyToken,
    authorizeRole("admin"),
    baohiemController.create,
  );
  router.put(
    "/update/:id",
    verifyToken,
    authorizeRole("admin"),
    baohiemController.update,
  );
  router.delete(
    "/delete/:id",
    verifyToken,
    authorizeRole("admin"),
    baohiemController.remove,
  );

  app.use("/api/bao-hiem", router);
};

export default baohiemRoutes;

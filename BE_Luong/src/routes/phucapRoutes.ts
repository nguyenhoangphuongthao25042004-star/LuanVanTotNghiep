import express, { Express } from "express";
import { phucapController } from "../controllers/phucapController";
import { verifyToken, authorizeRole } from "../middlewares/xacthucMiddleware";

const phucapRoutes = (app: Express) => {
  const router = express.Router();

  router.get(
    "/",
    verifyToken,
    authorizeRole("admin", "hr"),
    phucapController.getAllPhuCap,
  );

  router.post(
    "/create-phu-cap",
    verifyToken,
    authorizeRole("admin"),
    phucapController.createPhuCap,
  );

  router.get(
    "/:id_pc",
    verifyToken,
    authorizeRole("admin", "hr"),
    phucapController.getDetailPhuCap,
  );

  router.delete(
    "/delete-phu-cap/:id_pc",
    verifyToken,
    authorizeRole("admin"),
    phucapController.deletePhuCap,
  );

  router.patch(
    "/update-phu-cap/:id",
    verifyToken,
    authorizeRole("admin"),
    phucapController.updatePhuCap,
  );

  app.use("/api/phu-cap", router);
};

export default phucapRoutes;

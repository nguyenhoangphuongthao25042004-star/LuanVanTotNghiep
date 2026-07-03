import express, { Express } from "express";
import { loainghiphepController } from "../../controllers/nghi_phep_controller/loainghiphepController";
import { verifyToken, authorizeRole } from "../../middlewares/xacthucMiddleware";

const loainghiphepRoutes = (app: Express) => {
  const router = express.Router();

  router.get("/", verifyToken, loainghiphepController.getAll);
  router.get("/:id", verifyToken, loainghiphepController.getDetail);
  router.post(
    "/create",
    verifyToken,
    authorizeRole("admin"),
    loainghiphepController.create,
  );
  router.put(
    "/update/:id",
    verifyToken,
    authorizeRole("admin"),
    loainghiphepController.update,
  );
  router.delete(
    "/delete/:id",
    verifyToken,
    authorizeRole("admin"),
    loainghiphepController.remove,
  );

  app.use("/api/loai-nghi-phep", router);
};

export default loainghiphepRoutes;

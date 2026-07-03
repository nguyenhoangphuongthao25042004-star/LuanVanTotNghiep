import express, { Express } from "express";
import { chinhsachnghiphepController } from "../../controllers/nghi_phep_controller/chinhsachnghiphepController";
import { verifyToken, authorizeRole } from "../../middlewares/xacthucMiddleware";

const chinhsachnghiphepRoutes = (app: Express) => {
  const router = express.Router();

  router.get("/", verifyToken,authorizeRole("admin"), chinhsachnghiphepController.getAll);
  router.get("/:id", verifyToken, authorizeRole("admin"), chinhsachnghiphepController.getDetail);
  router.post(
    "/create",
    verifyToken,
    authorizeRole("admin"),
    chinhsachnghiphepController.create,
  );
  router.put(
    "/update/:id",
    verifyToken,
    authorizeRole("admin"),
    chinhsachnghiphepController.update,
  );
  router.delete(
    "/delete/:id",
    verifyToken,
    authorizeRole("admin"),
    chinhsachnghiphepController.remove,
  );

  app.use("/api/chinh-sach-nghi-phep", router);
};

export default chinhsachnghiphepRoutes;

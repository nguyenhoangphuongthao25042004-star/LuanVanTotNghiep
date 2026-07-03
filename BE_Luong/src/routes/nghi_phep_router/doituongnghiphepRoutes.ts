import express, { Express } from "express";
import { doituongnghiphepController } from "../../controllers/nghi_phep_controller/doituongnghiphepController";
import { verifyToken, authorizeRole } from "../../middlewares/xacthucMiddleware";

const doituongnghiphepRoutes = (app: Express) => {
  const router = express.Router();

  router.get("/", verifyToken, doituongnghiphepController.getAll);
  router.get("/:id", verifyToken, doituongnghiphepController.getDetail);
  router.post(
    "/create",
    verifyToken,
    authorizeRole("admin", "hr"),
    doituongnghiphepController.create,
  );
  router.put(
    "/update/:id",
    verifyToken,
    authorizeRole("admin", "hr"),
    doituongnghiphepController.update,
  );
  router.delete(
    "/delete/:id",
    verifyToken,
    authorizeRole("admin", "hr"),
    doituongnghiphepController.remove,
  );

  app.use("/api/doi-tuong-nghi-phep", router);
};

export default doituongnghiphepRoutes;

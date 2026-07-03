import express, { Express } from "express";
import { bacthueController } from "../../controllers/thue_tncn_controller/bacthueController";
import { verifyToken, authorizeRole } from "../../middlewares/xacthucMiddleware";

const bacthueRoutes = (app: Express) => {
  const router = express.Router();

  router.get("/", verifyToken, bacthueController.getAll);
  router.get("/:id", verifyToken, bacthueController.getDetail);
  router.post(
    "/create",
    verifyToken,
    authorizeRole("admin"),
    bacthueController.create,
  );
  router.put(
    "/update/:id",
    verifyToken,
    authorizeRole("admin"),
    bacthueController.update,
  );
  router.delete(
    "/delete/:id",
    verifyToken,
    authorizeRole("admin"),
    bacthueController.remove,
  );

  app.use("/api/bac-thue-tncn", router);
};

export default bacthueRoutes;

import express, { Express } from "express";
import { khautrukhacController } from "../../controllers/khau_tru_controller/khautrukhacController";
import { verifyToken, authorizeRole } from "../../middlewares/xacthucMiddleware";

const khautrukhacRoutes = (app: Express) => {
  const router = express.Router();

  router.get("/", verifyToken, khautrukhacController.getAll);
  router.get("/:id", verifyToken, khautrukhacController.getDetail);
  router.post(
    "/create",
    verifyToken,
    authorizeRole("admin"),
    khautrukhacController.create,
  );
  router.put(
    "/update/:id",
    verifyToken,
    authorizeRole("admin"),
    khautrukhacController.update,
  );
  router.delete(
    "/delete/:id",
    verifyToken,
    authorizeRole("admin"),
    khautrukhacController.remove,
  );

  app.use("/api/khau-tru-khac", router);
};

export default khautrukhacRoutes;

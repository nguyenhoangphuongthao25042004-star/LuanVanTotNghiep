import express, { Express } from "express";
import { ngaynghileController } from "../../controllers/nghi_phep_controller/ngaynghileController";
import { verifyToken, authorizeRole } from "../../middlewares/xacthucMiddleware";

const ngaynghileRoutes = (app: Express) => {
  const router = express.Router();

  router.get("/", verifyToken, ngaynghileController.getAll);
  router.get("/:id", verifyToken, ngaynghileController.getDetail);
  router.post(
    "/create",
    verifyToken,
    authorizeRole("admin"),
    ngaynghileController.create,
  );
  router.put(
    "/update/:id",
    verifyToken,
    authorizeRole("admin"),
    ngaynghileController.update,
  );
  router.delete(
    "/delete/:id",
    verifyToken,
    authorizeRole("admin"),
    ngaynghileController.remove,
  );

  app.use("/api/ngay-nghi-le", router);
};

export default ngaynghileRoutes;

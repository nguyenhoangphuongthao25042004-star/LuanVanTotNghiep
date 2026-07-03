import express, { Express } from "express";
import { giamtrugiacanhController } from "../../controllers/thue_tncn_controller/giamtrugiacanhController";
import { verifyToken, authorizeRole } from "../../middlewares/xacthucMiddleware";

const giamtrugiacanhRoutes = (app: Express) => {
  const router = express.Router();

  router.get("/", verifyToken, giamtrugiacanhController.getAll);
  router.get("/:id", verifyToken, giamtrugiacanhController.getDetail);
  router.post(
    "/create",
    verifyToken,
    authorizeRole("admin"),
    giamtrugiacanhController.create,
  );
  router.put(
    "/update/:id",
    verifyToken,
    authorizeRole("admin"),
    giamtrugiacanhController.update,
  );
  router.delete(
    "/delete/:id",
    verifyToken,
    authorizeRole("admin"),
    giamtrugiacanhController.remove,
  );

  app.use("/api/giam-tru-gia-canh", router);
};

export default giamtrugiacanhRoutes;

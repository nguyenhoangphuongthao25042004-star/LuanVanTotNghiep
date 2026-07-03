import express, { Express } from "express";
import { cauhinhotController } from "../../controllers/ot_controller/cauhinhotController";
import { verifyToken, authorizeRole } from "../../middlewares/xacthucMiddleware";

const cauhinhotRoutes = (app: Express) => {
  const router = express.Router();

  router.get("/", verifyToken, cauhinhotController.getAll);
  router.get("/:id", verifyToken, cauhinhotController.getDetail);
  router.post(
    "/create",
    verifyToken,
    authorizeRole("admin"),
    cauhinhotController.create,
  );
  router.put(
    "/update/:id",
    verifyToken,
    authorizeRole("admin"),
    cauhinhotController.update,
  );
  router.delete(
    "/delete/:id",
    verifyToken,
    authorizeRole("admin"),
    cauhinhotController.remove,
  );

  app.use("/api/cau-hinh-ot", router);
};

export default cauhinhotRoutes;

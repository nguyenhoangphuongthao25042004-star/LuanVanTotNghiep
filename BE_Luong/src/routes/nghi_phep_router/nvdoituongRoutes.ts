import express, { Express } from "express";
import { nvdoituongController } from "../../controllers/nghi_phep_controller/nvdoituongController";
import { verifyToken } from "../../middlewares/xacthucMiddleware";

const nvdoituongRoutes = (app: Express) => {
  const router = express.Router();

  router.get("/", verifyToken, nvdoituongController.getAll);
  router.get("/:id", verifyToken, nvdoituongController.getDetail);

  app.use("/api/nv-doi-tuong", router);
};

export default nvdoituongRoutes;

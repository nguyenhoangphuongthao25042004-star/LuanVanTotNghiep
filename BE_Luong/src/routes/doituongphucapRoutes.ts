import express, { Express } from "express";
import { verifyToken, authorizeRole } from "../middlewares/xacthucMiddleware";
import { doituongpcController } from "../controllers/doituongpcController";

const doituongphucapRoutes = (app: Express) => {
  const router = express.Router();
  router.get(
    "/",
    verifyToken,
    authorizeRole("admin", "hr"),
    doituongpcController.GetData,
  );
  router.post(
    "/create",
    verifyToken,
    authorizeRole("admin"),
    doituongpcController.CreateData,
  );
  router.get(
    "/:id",
    verifyToken,
    authorizeRole("admin", "hr"),
    doituongpcController.GetDataDetail,
  );
  router.patch(
    "/update/:id",
    verifyToken,
    authorizeRole("admin"),
    doituongpcController.UpdateData,
  );
  router.delete(
    "/delete/:id",
    verifyToken,
    authorizeRole("admin"),
    doituongpcController.DeleteData,
  );

  app.use("/api/doi-tuong-pc", router);
};

export default doituongphucapRoutes;

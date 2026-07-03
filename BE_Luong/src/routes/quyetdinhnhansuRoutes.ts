import express, { Express } from "express";
import { quyetdinhnhansuController } from "../controllers/quyetdinhnhansuController";
import { authorizeRole, verifyToken } from "../middlewares/xacthucMiddleware";

const viewRoles = ["admin", "hr", "giám đốc"];

const quyetdinhnhansuRoutes = (app: Express) => {
  const router = express.Router();

  router.get("/", verifyToken, authorizeRole(...viewRoles), quyetdinhnhansuController.getAll);
  router.get("/lich-su", verifyToken, authorizeRole(...viewRoles), quyetdinhnhansuController.getHistory);
  router.get("/options/:cccd", verifyToken, authorizeRole("hr"), quyetdinhnhansuController.getOptions);
  router.get("/:id", verifyToken, authorizeRole(...viewRoles), quyetdinhnhansuController.getDetail);
  router.post("/preview", verifyToken, authorizeRole("hr"), quyetdinhnhansuController.preview);
  router.post("/", verifyToken, authorizeRole("hr"), quyetdinhnhansuController.create);
  router.post("/ap-dung-den-han", verifyToken, authorizeRole("hr"), quyetdinhnhansuController.applyDue);

  app.use("/api/quyet-dinh-nhan-su", router);
};

export default quyetdinhnhansuRoutes;

import express, { Express } from "express";
import { dashboardController } from "../controllers/dashboardController";
import { authorizeRole, verifyToken } from "../middlewares/xacthucMiddleware";

const dashboardRoutes = (app: Express) => {
  const router = express.Router();

  router.get(
    "/summary",
    verifyToken,
    authorizeRole("admin", "hr"),
    dashboardController.getSummary,
  );

  app.use("/api/hr/dashboard", router);
};

export default dashboardRoutes;

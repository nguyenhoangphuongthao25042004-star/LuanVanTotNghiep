import express, { Express } from "express";
import { danhGiaNangLucController } from "../controllers/danhGiaNangLucController";
import { authorizeRole, verifyToken } from "../middlewares/xacthucMiddleware";

const managerRoles = ["admin", "hr", "giam_doc", "truong_phong"];

const danhGiaNangLucRoutes = (app: Express) => {
  const router = express.Router();

  // Khung nang luc (Competency Framework: phong ban x chuc vu) — Admin config
  router.get(
    "/khung-nang-luc",
    verifyToken,
    authorizeRole("admin", "hr"),
    danhGiaNangLucController.getAllKhung,
  );
  router.get(
    "/khung-nang-luc/:id",
    verifyToken,
    authorizeRole("admin", "hr"),
    danhGiaNangLucController.getKhungDetail,
  );
  router.post(
    "/khung-nang-luc",
    verifyToken,
    authorizeRole("admin"),
    danhGiaNangLucController.createKhung,
  );
  router.put(
    "/khung-nang-luc/:id",
    verifyToken,
    authorizeRole("admin"),
    danhGiaNangLucController.updateKhung,
  );
  router.delete(
    "/khung-nang-luc/:id",
    verifyToken,
    authorizeRole("admin"),
    danhGiaNangLucController.deleteKhung,
  );

  // Danh muc tieu chi (Criteria catalog) — Admin config
  router.get(
    "/tieu-chi-nang-luc",
    verifyToken,
    authorizeRole("admin", "hr"),
    danhGiaNangLucController.getAllTieuChi,
  );
  router.post(
    "/tieu-chi-nang-luc",
    verifyToken,
    authorizeRole("admin"),
    danhGiaNangLucController.createTieuChi,
  );
  router.put(
    "/tieu-chi-nang-luc/:id",
    verifyToken,
    authorizeRole("admin"),
    danhGiaNangLucController.updateTieuChi,
  );
  router.delete(
    "/tieu-chi-nang-luc/:id",
    verifyToken,
    authorizeRole("admin"),
    danhGiaNangLucController.deleteTieuChi,
  );

  // Evaluation Period
  router.get(
    "/evaluation-periods",
    verifyToken,
    authorizeRole("hr"),
    danhGiaNangLucController.getAllKy,
  );
  router.post(
    "/evaluation-periods",
    verifyToken,
    authorizeRole("hr"),
    danhGiaNangLucController.createKy,
  );
  router.get(
    "/evaluation-periods/:id",
    verifyToken,
    authorizeRole("hr"),
    danhGiaNangLucController.getKyDetail,
  );
  router.put(
    "/evaluation-periods/:id",
    verifyToken,
    authorizeRole("hr"),
    danhGiaNangLucController.updateKy,
  );
  router.delete(
    "/evaluation-periods/:id",
    verifyToken,
    authorizeRole("hr"),
    danhGiaNangLucController.deleteKy,
  );
  router.post(
    "/evaluation-periods/:id/generate-employee-list",
    verifyToken,
    authorizeRole("hr"),
    danhGiaNangLucController.generateEmployeeList,
  );
  router.post(
    "/evaluation-periods/:id/generate-forms",
    verifyToken,
    authorizeRole("hr"),
    danhGiaNangLucController.generateForms,
  );
  router.post(
    "/evaluation-periods/:id/open",
    verifyToken,
    authorizeRole("hr"),
    danhGiaNangLucController.openKy,
  );
  router.post(
    "/evaluation-periods/:id/close",
    verifyToken,
    authorizeRole("hr"),
    danhGiaNangLucController.closeKy,
  );
  router.post(
    "/evaluation-periods/:id/lock",
    verifyToken,
    authorizeRole("hr"),
    danhGiaNangLucController.lockKy,
  );

  // Evaluation Form
  router.get(
    "/evaluation-forms",
    verifyToken,
    danhGiaNangLucController.getAllPhieu,
  );
  router.get(
    "/evaluation-forms/:id",
    verifyToken,
    danhGiaNangLucController.getPhieuDetail,
  );
  router.post(
    "/evaluation-forms/:id/self-evaluate",
    verifyToken,
    danhGiaNangLucController.selfEvaluate,
  );
  router.post(
    "/evaluation-forms/:id/manager-evaluate",
    verifyToken,
    authorizeRole(...managerRoles),
    danhGiaNangLucController.managerEvaluate,
  );
  router.post(
    "/evaluation-forms/:id/reopen",
    verifyToken,
    authorizeRole("hr"),
    danhGiaNangLucController.reopenPhieu,
  );
  router.post(
    "/evaluation-forms/:id/calculate",
    verifyToken,
    authorizeRole("hr"),
    danhGiaNangLucController.calculatePhieu,
  );
  router.post(
    "/evaluation-forms/:id/publish",
    verifyToken,
    authorizeRole("hr"),
    danhGiaNangLucController.publishPhieu,
  );

  // Feedback
  router.post(
    "/feedback",
    verifyToken,
    danhGiaNangLucController.createFeedback,
  );
  router.get(
    "/feedback",
    verifyToken,
    danhGiaNangLucController.getAllFeedback,
  );
  router.get(
    "/feedback/:id",
    verifyToken,
    danhGiaNangLucController.getFeedbackDetail,
  );
  router.put(
    "/feedback/:id/process",
    verifyToken,
    authorizeRole("hr"),
    danhGiaNangLucController.processFeedback,
  );

  app.use("/api", router);
};

export default danhGiaNangLucRoutes;

import express, { Express } from "express";
import { danhgiaController } from "../controllers/danhgiaController";
import { authorizeRole, verifyToken } from "../middlewares/xacthucMiddleware";

const danhgiaRoutes = (app: Express) => {
  const router = express.Router();

  router.get(
    "/cau-hinh-luong",
    verifyToken,
    authorizeRole("admin"),
    danhgiaController.getAllCauHinhLuong,
  );
  router.get(
    "/cau-hinh-luong/:id",
    verifyToken,
    authorizeRole("admin"),
    danhgiaController.getCauHinhLuongDetail,
  );
  router.post(
    "/cau-hinh-luong",
    verifyToken,
    authorizeRole("admin"),
    danhgiaController.createCauHinhLuong,
  );
  router.put(
    "/cau-hinh-luong/:id",
    verifyToken,
    authorizeRole("admin"),
    danhgiaController.updateCauHinhLuong,
  );
  router.delete(
    "/cau-hinh-luong/:id",
    verifyToken,
    authorizeRole("admin"),
    danhgiaController.deleteCauHinhLuong,
  );

  router.get(
    "/bac-luong/preview",
    verifyToken,
    authorizeRole("admin"),
    danhgiaController.getBangBacLuongPreview,
  );
  router.get(
    "/bac-luong/preview/:id",
    verifyToken,
    authorizeRole("admin"),
    danhgiaController.getBangBacLuongPreview,
  );

  router.get(
    "/p1/chuc-vu-mau",
    verifyToken,
    authorizeRole("hr", "admin"),
    danhgiaController.getP1TemplatePositions,
  );
  router.post(
    "/p1/bang-luong/preview",
    verifyToken,
    authorizeRole("hr"),
    danhgiaController.previewP1SalaryDraft,
  );
  router.post(
    "/p1/bang-luong",
    verifyToken,
    authorizeRole("hr"),
    danhgiaController.createP1SalaryDraft,
  );
  router.post(
    "/p1/bang-luong/ap-dung",
    verifyToken,
    authorizeRole("hr"),
    danhgiaController.applyP1SalaryDraft,
  );

  router.get(
    "/chuc-vu-danh-gia",
    verifyToken,
    authorizeRole("admin", "hr"),
    danhgiaController.getAllCvuDanhGia,
  );
  router.post(
    "/chuc-vu-danh-gia/recalculate",
    verifyToken,
    authorizeRole("admin", "hr"),
    danhgiaController.recalculateAllCvuDanhGia,
  );
  router.post(
    "/chuc-vu-danh-gia/:id/recalculate",
    verifyToken,
    authorizeRole("admin", "hr"),
    danhgiaController.recalculateCvuDanhGia,
  );
  router.get(
    "/chuc-vu-danh-gia/:id",
    verifyToken,
    authorizeRole("admin", "hr"),
    danhgiaController.getCvuDanhGiaDetail,
  );
  router.post(
    "/chuc-vu-danh-gia",
    verifyToken,
    authorizeRole("admin", "hr"),
    danhgiaController.createCvuDanhGia,
  );
  router.delete(
    "/chuc-vu-danh-gia/:id",
    verifyToken,
    authorizeRole("admin", "hr"),
    danhgiaController.deleteCvuDanhGia,
  );

  app.use("/api/danh-gia", router);
};

export default danhgiaRoutes;

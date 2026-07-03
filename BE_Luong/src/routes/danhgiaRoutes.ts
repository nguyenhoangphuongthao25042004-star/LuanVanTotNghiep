import express, { Express } from "express";
import { danhgiaController } from "../controllers/danhgiaController";
import { authorizeRole, verifyToken } from "../middlewares/xacthucMiddleware";

const danhgiaRoutes = (app: Express) => {
  const router = express.Router();

  router.get(
    "/nhom",
    verifyToken,
    authorizeRole("admin"),
    danhgiaController.getAllNhom,
  );
  router.get(
    "/nhom/:id",
    verifyToken,
    authorizeRole("admin"),
    danhgiaController.getNhomDetail,
  );
  router.post(
    "/nhom",
    verifyToken,
    authorizeRole("admin"),
    danhgiaController.createNhom,
  );
  router.put(
    "/nhom/:id",
    verifyToken,
    authorizeRole("admin"),
    danhgiaController.updateNhom,
  );
  router.delete(
    "/nhom/:id",
    verifyToken,
    authorizeRole("admin"),
    danhgiaController.deleteNhom,
  );

  router.get(
    "/tieu-chi",
    verifyToken,
    authorizeRole("admin"),
    danhgiaController.getAllTieuChi,
  );
  router.get(
    "/tieu-chi/:id",
    verifyToken,
    authorizeRole("admin"),
    danhgiaController.getTieuChiDetail,
  );
  router.post(
    "/tieu-chi",
    verifyToken,
    authorizeRole("admin"),
    danhgiaController.createTieuChi,
  );
  router.put(
    "/tieu-chi/:id",
    verifyToken,
    authorizeRole("admin"),
    danhgiaController.updateTieuChi,
  );
  router.delete(
    "/tieu-chi/:id",
    verifyToken,
    authorizeRole("admin"),
    danhgiaController.deleteTieuChi,
  );

  router.get(
    "/cau-hinh-he-so",
    verifyToken,
    authorizeRole("admin"),
    danhgiaController.getAllCauHinhHeSo,
  );
  router.get(
    "/cau-hinh-he-so/:id",
    verifyToken,
    authorizeRole("admin"),
    danhgiaController.getCauHinhHeSoDetail,
  );
  router.post(
    "/cau-hinh-he-so",
    verifyToken,
    authorizeRole("admin"),
    danhgiaController.createCauHinhHeSo,
  );
  router.post(
    "/cau-hinh-he-so/recalculate-diem-toi-da",
    verifyToken,
    authorizeRole("admin"),
    danhgiaController.recalculateCauHinhHeSoDiemToiDa,
  );
  router.put(
    "/cau-hinh-he-so/:id",
    verifyToken,
    authorizeRole("admin"),
    danhgiaController.updateCauHinhHeSo,
  );
  router.delete(
    "/cau-hinh-he-so/:id",
    verifyToken,
    authorizeRole("admin"),
    danhgiaController.deleteCauHinhHeSo,
  );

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
    "/hr/form-danh-gia-chuc-vu",
    verifyToken,
    authorizeRole("admin", "hr"),
    danhgiaController.getFormDanhGiaChucVu,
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

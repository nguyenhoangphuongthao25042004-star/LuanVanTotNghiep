import express, { Express } from "express";
import { p2Controller } from "../controllers/p2Controller";
import { authorizeRole, verifyToken } from "../middlewares/xacthucMiddleware";

const managerRoles = ["admin", "hr", "giám đốc", "giam doc", "director", "board", "trưởng phòng", "truong phong"];
const p2EvaluatorRoles = ["trưởng phòng", "truong phong"];
const directorRoles = ["admin", "giám đốc", "giam doc", "director", "board"];

const p2Routes = (app: Express) => {
  const router = express.Router();

  router.get(
    "/ky-danh-gia",
    verifyToken,
    authorizeRole("hr"),
    p2Controller.getAllKyDanhGia,
  );
  router.post(
    "/ky-danh-gia",
    verifyToken,
    authorizeRole("hr"),
    p2Controller.createKyDanhGia,
  );
  router.get(
    "/ky-danh-gia/:id",
    verifyToken,
    authorizeRole("hr"),
    p2Controller.getKyDanhGiaDetail,
  );
  router.delete(
    "/ky-danh-gia/:id",
    verifyToken,
    authorizeRole("hr"),
    p2Controller.softDeleteKyDanhGia,
  );
  router.get(
    "/thong-bao-danh-gia",
    verifyToken,
    authorizeRole(...p2EvaluatorRoles),
    p2Controller.getThongBaoDanhGiaChoTruongPhong,
  );

  router.get(
    "/nhom-chuc-danh",
    verifyToken,
    authorizeRole("admin", "hr"),
    p2Controller.getAllNhomChucDanh,
  );
  router.post(
    "/nhom-chuc-danh",
    verifyToken,
    authorizeRole("admin"),
    p2Controller.createNhomChucDanh,
  );
  router.get(
    "/nhom-chuc-danh/:id",
    verifyToken,
    authorizeRole("admin", "hr"),
    p2Controller.getNhomChucDanhDetail,
  );
  router.put(
    "/nhom-chuc-danh/:id",
    verifyToken,
    authorizeRole("admin"),
    p2Controller.updateNhomChucDanh,
  );
  router.delete(
    "/nhom-chuc-danh/:id",
    verifyToken,
    authorizeRole("admin"),
    p2Controller.deleteNhomChucDanh,
  );

  router.get(
    "/nhom-danh-gia-p2",
    verifyToken,
    authorizeRole("admin", "hr"),
    p2Controller.getAllNhomDanhGiaP2,
  );
  router.post(
    "/nhom-danh-gia-p2",
    verifyToken,
    authorizeRole("admin"),
    p2Controller.createNhomDanhGiaP2,
  );
  router.get(
    "/nhom-danh-gia-p2/:id",
    verifyToken,
    authorizeRole("admin", "hr"),
    p2Controller.getNhomDanhGiaP2Detail,
  );
  router.put(
    "/nhom-danh-gia-p2/:id",
    verifyToken,
    authorizeRole("admin"),
    p2Controller.updateNhomDanhGiaP2,
  );
  router.delete(
    "/nhom-danh-gia-p2/:id",
    verifyToken,
    authorizeRole("admin"),
    p2Controller.deleteNhomDanhGiaP2,
  );

  router.get(
    "/tieu-chi",
    verifyToken,
    authorizeRole("admin", "hr"),
    p2Controller.getAllDanhMucTieuChi,
  );
  router.post(
    "/tieu-chi",
    verifyToken,
    authorizeRole("admin"),
    p2Controller.createDanhMucTieuChi,
  );
  router.get(
    "/tieu-chi/:id",
    verifyToken,
    authorizeRole("admin", "hr"),
    p2Controller.getDanhMucTieuChiDetail,
  );
  router.put(
    "/tieu-chi/:id",
    verifyToken,
    authorizeRole("admin"),
    p2Controller.updateDanhMucTieuChi,
  );
  router.delete(
    "/tieu-chi/:id",
    verifyToken,
    authorizeRole("admin"),
    p2Controller.deleteDanhMucTieuChi,
  );

  router.put(
    "/chuc-vu/:id",
    verifyToken,
    authorizeRole("admin"),
    p2Controller.updateChucVuP2,
  );

  router.get(
    "/cau-hinh-tieu-chi-nhom/:id_nhom_chuc_danh",
    verifyToken,
    authorizeRole("admin", "hr"),
    p2Controller.getCauHinhTieuChiByNhomChucDanh,
  );
  router.put(
    "/cau-hinh-tieu-chi-nhom/:id_nhom_chuc_danh",
    verifyToken,
    authorizeRole("admin"),
    p2Controller.replaceCauHinhTieuChiByNhomChucDanh,
  );

  router.get(
    "/cau-hinh-tieu-chi/:id_chuc_vu",
    verifyToken,
    authorizeRole("admin", "hr"),
    p2Controller.getCauHinhTieuChiByChucVu,
  );
  router.put(
    "/cau-hinh-tieu-chi/:id_chuc_vu",
    verifyToken,
    authorizeRole("admin"),
    p2Controller.replaceCauHinhTieuChiByChucVu,
  );

  router.get(
    "/form/:cccd_nv",
    verifyToken,
    authorizeRole(...managerRoles),
    p2Controller.getFormDanhGia,
  );

  router.get(
    "/phieu",
    verifyToken,
    authorizeRole(...managerRoles),
    p2Controller.getAllPhieu,
  );
  router.post(
    "/phieu",
    verifyToken,
    authorizeRole(...p2EvaluatorRoles),
    p2Controller.createPhieuDanhGia,
  );
  router.get(
    "/phieu/:id",
    verifyToken,
    authorizeRole(...managerRoles),
    p2Controller.getPhieuDetail,
  );
  router.put(
    "/phieu/:id",
    verifyToken,
    authorizeRole(...p2EvaluatorRoles),
    p2Controller.updatePhieuDanhGia,
  );
  router.post(
    "/phieu/:id/submit",
    verifyToken,
    authorizeRole(...p2EvaluatorRoles),
    p2Controller.submitPhieu,
  );
  router.post(
    "/phieu/:id/approve",
    verifyToken,
    authorizeRole(...directorRoles),
    p2Controller.approvePhieu,
  );
  router.post(
    "/phieu/:id/reject",
    verifyToken,
    authorizeRole(...directorRoles),
    p2Controller.rejectPhieu,
  );

  app.use("/api/p2", router);
};

export default p2Routes;

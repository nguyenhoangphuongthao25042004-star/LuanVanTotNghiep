import express, { Express } from "express";
import { dexuatthuongphatController } from "../../controllers/thuong_phat_controller/dexuatthuongphatController";
import { authorizeRole, verifyToken } from "../../middlewares/xacthucMiddleware";

const managerRoles = ["admin", "hr", "trưởng phòng", "truong phong", "manager"];
const hrRoles = ["admin", "hr"];
const directorRoles = ["admin", "giám đốc", "giam doc", "director", "board"];
const companyViewerRoles = [...hrRoles, ...directorRoles];

const dexuatthuongphatRoutes = (app: Express) => {
  const router = express.Router();

  router.post(
    "/",
    verifyToken,
    authorizeRole(...managerRoles),
    dexuatthuongphatController.create,
  );
  router.post(
    "/create",
    verifyToken,
    authorizeRole(...managerRoles),
    dexuatthuongphatController.create,
  );
  router.get(
    "/phong-ban-cua-toi",
    verifyToken,
    authorizeRole(...managerRoles),
    dexuatthuongphatController.getMyDepartment,
  );
  router.post(
    "/:id/nop-hr",
    verifyToken,
    authorizeRole(...managerRoles),
    dexuatthuongphatController.submitToHr,
  );

  router.get("/", verifyToken, authorizeRole(...companyViewerRoles), dexuatthuongphatController.getAll);
  router.get(
    "/:id",
    verifyToken,
    authorizeRole(...companyViewerRoles),
    dexuatthuongphatController.getDetail,
  );
  router.post(
    "/:id/hr-gui-duyet",
    verifyToken,
    authorizeRole(...hrRoles),
    dexuatthuongphatController.hrSubmitToDirector,
  );
  router.post(
    "/:id/hr-tu-choi",
    verifyToken,
    authorizeRole(...hrRoles),
    dexuatthuongphatController.hrReject,
  );
  router.post(
    "/:id/giam-doc-duyet",
    verifyToken,
    authorizeRole(...directorRoles),
    dexuatthuongphatController.directorApproveAndApply,
  );
  router.post(
    "/:id/giam-doc-tu-choi",
    verifyToken,
    authorizeRole(...directorRoles),
    dexuatthuongphatController.directorReject,
  );

  app.use("/api/de-xuat-thuong-phat", router);
};

export default dexuatthuongphatRoutes;

import express, { Express } from "express";
import { donnghiphepController } from "../../controllers/nghi_phep_controller/donnghiphepController";
import { verifyToken, authorizeRole } from "../../middlewares/xacthucMiddleware";

const EMPLOYEE_ROLES = ["nhân viên", "nhÃ¢n viÃªn", "nhan vien", "trưởng phòng", "trÆ°á»Ÿng phÃ²ng", "truong phong"];
const APPROVER_ROLES = ["admin", "hr", "trưởng phòng", "trÆ°á»Ÿng phÃ²ng", "truong phong", "giám đốc", "giam doc", "director", "board"];

const donnghiphepRoutes = (app: Express) => {
  const router = express.Router();

  router.get(
    "/me/options",
    verifyToken,
    authorizeRole(...EMPLOYEE_ROLES),
    donnghiphepController.getMyOptions,
  );
  router.get(
    "/me",
    verifyToken,
    authorizeRole(...EMPLOYEE_ROLES),
    donnghiphepController.getMine,
  );
  router.get(
    "/quan-ly",
    verifyToken,
    authorizeRole(...APPROVER_ROLES),
    donnghiphepController.getAll,
  );
  router.get(
    "/quan-ly/:id",
    verifyToken,
    authorizeRole(...APPROVER_ROLES),
    donnghiphepController.getManagementDetail,
  );
  router.get(
    "/",
    verifyToken,
    authorizeRole(...EMPLOYEE_ROLES),
    donnghiphepController.getMine,
  );
  router.get(
    "/:id",
    verifyToken,
    authorizeRole(...EMPLOYEE_ROLES),
    donnghiphepController.getDetail,
  );
  router.post(
    "/create",
    verifyToken,
    authorizeRole(...EMPLOYEE_ROLES),
    donnghiphepController.create,
  );
  router.post(
    "/quan-ly/tao-thay",
    verifyToken,
    authorizeRole("hr", "admin"),
    donnghiphepController.createOnBehalf,
  );
  router.put(
    "/approve/:id",
    verifyToken,
    authorizeRole(...APPROVER_ROLES),
    donnghiphepController.approve,
  );
  router.put(
    "/reject/:id",
    verifyToken,
    authorizeRole(...APPROVER_ROLES),
    donnghiphepController.reject,
  );
  router.delete(
    "/delete/:id",
    verifyToken,
    authorizeRole(...EMPLOYEE_ROLES),
    donnghiphepController.remove,
  );

  app.use("/api/don-nghi-phep", router);
};

export default donnghiphepRoutes;

import express, { Express } from "express";
import { dangnhap } from "../controllers/xacthucController";
import {xacthucValidation} from "../validations/xacthucValidation";

const router = express.Router();

const xacthucRoutes = (app: Express) => {
  const router = express.Router();

  router.post("/login", xacthucValidation.validateLogin, dangnhap); 
  app.use("/api/auth", router); 
};


export default xacthucRoutes;

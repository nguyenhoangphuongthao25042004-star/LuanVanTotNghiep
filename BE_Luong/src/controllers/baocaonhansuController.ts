import { Request, Response } from "express";
import { baocaonhansuService } from "../services/baocaonhansuService";

const handleError = (res: Response, error: any) => {
  if (error.message === "INVALID_MONTH") {
    return res.status(400).json({
      success: false,
      message: "Thang khong hop le",
    });
  }

  if (error.message === "INVALID_YEAR") {
    return res.status(400).json({
      success: false,
      message: "Nam khong hop le",
    });
  }

  return res.status(500).json({
    success: false,
    message: error.message || "Internal Server Error",
  });
};

const getPhuCap = async (req: Request, res: Response) => {
  try {
    const data = await baocaonhansuService.getPhuCapReport();
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getKhauTru = async (req: Request, res: Response) => {
  try {
    const data = await baocaonhansuService.getKhauTruReport(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getOT = async (req: Request, res: Response) => {
  try {
    const data = await baocaonhansuService.getOTReport();
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getNgayNghiLe = async (req: Request, res: Response) => {
  try {
    const data = await baocaonhansuService.getNgayNghiLeReport(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getNghiPhepNam = async (req: Request, res: Response) => {
  try {
    const data = await baocaonhansuService.getNghiPhepNamReport(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getThuongPhat = async (req: Request, res: Response) => {
  try {
    const data = await baocaonhansuService.getThuongPhatReport(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

export const baocaonhansuController = {
  getPhuCap,
  getKhauTru,
  getOT,
  getNgayNghiLe,
  getNghiPhepNam,
  getThuongPhat,
};

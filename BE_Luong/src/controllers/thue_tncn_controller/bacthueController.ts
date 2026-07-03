import { Request, Response } from "express";
import { bacthueService } from "../../services/thue_tncn_service/bacthueService";

const handleBacThueError = (res: Response, error: any) => {
  if (error.message === "NOT_FOUND") {
    return res.status(404).json({
      success: false,
      message: "Khong tim thay bac thue",
    });
  }

  if (error.message === "DUPLICATE_ID") {
    return res.status(400).json({
      success: false,
      message: "Ma bac thue da ton tai",
    });
  }

  if (error.message === "OVERLAP_RANGE") {
    return res.status(400).json({
      success: false,
      message: "Khoang thu nhap cua bac thue bi trung voi bac thue khac",
    });
  }

  return res.status(500).json({
    success: false,
    message: error.message || "Internal Server Error",
  });
};

const getAll = async (req: Request, res: Response) => {
  try {
    const data = await bacthueService.getAllBacThue();
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleBacThueError(res, error);
  }
};

const getDetail = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await bacthueService.getBacThueDetail(req.params.id);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleBacThueError(res, error);
  }
};

const create = async (req: Request, res: Response) => {
  try {
    const data = await bacthueService.createBacThue(req.body);
    return res.status(201).json({
      success: true,
      message: "Tao bac thue thanh cong",
      data,
    });
  } catch (error: any) {
    return handleBacThueError(res, error);
  }
};

const update = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await bacthueService.updateBacThue(req.params.id, req.body);
    return res.status(200).json({
      success: true,
      message: "Cap nhat bac thue thanh cong",
      data,
    });
  } catch (error: any) {
    return handleBacThueError(res, error);
  }
};

const remove = async (req: Request<{ id: string }>, res: Response) => {
  try {
    await bacthueService.deleteBacThue(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Xoa bac thue thanh cong",
    });
  } catch (error: any) {
    return handleBacThueError(res, error);
  }
};

export const bacthueController = {
  getAll,
  getDetail,
  create,
  update,
  remove,
};

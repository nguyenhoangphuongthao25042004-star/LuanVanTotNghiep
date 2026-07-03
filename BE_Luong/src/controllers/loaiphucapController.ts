import { Request, Response } from "express";
import { phucapService } from "../services/loaiphucapService";

const handleLoaiPhuCapError = (res: Response, error: any) => {
  if (error.message === "NOT_FOUND") {
    return res.status(404).json({
      success: false,
      message: "Khong tim thay loai phu cap",
    });
  }

  if (error.message === "NOT_DELETE") {
    return res.status(400).json({
      success: false,
      message: "Khong the xoa vi loai phu cap nay dang duoc su dung",
    });
  }

  return res.status(500).json({
    success: false,
    error: error.message || "Internal Server Error",
  });
};

const getAllLoaiPhuCap = async (req: Request, res: Response) => {
  try {
    const data = await phucapService.getAllLoaiPhuCap();
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleLoaiPhuCapError(res, error);
  }
};

const getLoaiPhuCapById = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const data = await phucapService.getLoaiPhuCapById(req.params.id);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleLoaiPhuCapError(res, error);
  }
};

const createLoaiPhuCap = async (req: Request, res: Response) => {
  try {
    const data = await phucapService.createLoaiPhuCap(req.body);
    return res.status(201).json({ success: true, data });
  } catch (error: any) {
    return handleLoaiPhuCapError(res, error);
  }
};

const updateLoaiPhuCap = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const data = await phucapService.updateLoaiPhuCap(req.params.id, req.body);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleLoaiPhuCapError(res, error);
  }
};

const deleteLoaiPhuCap = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const data = await phucapService.deleteLoaiPhuCap(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Cap nhat trang thai loai phu cap thanh cong",
      data,
    });
  } catch (error: any) {
    return handleLoaiPhuCapError(res, error);
  }
};

export const phucapController = {
  getAllLoaiPhuCap,
  getLoaiPhuCapById,
  createLoaiPhuCap,
  updateLoaiPhuCap,
  deleteLoaiPhuCap,
};

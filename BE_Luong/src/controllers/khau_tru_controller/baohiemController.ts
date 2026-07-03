import { Request, Response } from "express";
import { baohiemService } from "../../services/khau_tru_service/baohiemService";

const handleBaoHiemError = (res: Response, error: any) => {
  if (error.message === "NOT_FOUND") {
    return res.status(404).json({
      success: false,
      message: "Khong tim thay bao hiem",
    });
  }

  if (error.message === "DUPLICATE_ID") {
    return res.status(400).json({
      success: false,
      message: "Ma bao hiem da ton tai",
    });
  }

  if (error.message === "LOAI_KHAU_TRU_NOT_FOUND") {
    return res.status(400).json({
      success: false,
      message: "Loai khau tru khong ton tai",
    });
  }

  if (error.message === "NOT_DELETE") {
    return res.status(400).json({
      success: false,
      message: "Khong the xoa vi bao hiem nay da co lich su ap dung",
    });
  }

  return res.status(500).json({
    success: false,
    message: error.message || "Internal Server Error",
  });
};

const getAll = async (req: Request, res: Response) => {
  try {
    const data = await baohiemService.getAllBaoHiem();
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleBaoHiemError(res, error);
  }
};

const getDetail = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await baohiemService.getBaoHiemDetail(req.params.id);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleBaoHiemError(res, error);
  }
};

const create = async (req: Request, res: Response) => {
  try {
    const data = await baohiemService.createBaoHiem(req.body);
    return res.status(201).json({
      success: true,
      message: "Tao bao hiem thanh cong",
      data,
    });
  } catch (error: any) {
    return handleBaoHiemError(res, error);
  }
};

const update = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await baohiemService.updateBaoHiem(req.params.id, req.body);
    return res.status(200).json({
      success: true,
      message: "Cap nhat bao hiem thanh cong",
      data,
    });
  } catch (error: any) {
    return handleBaoHiemError(res, error);
  }
};

const remove = async (req: Request<{ id: string }>, res: Response) => {
  try {
    await baohiemService.deleteBaoHiem(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Xoa bao hiem thanh cong",
    });
  } catch (error: any) {
    return handleBaoHiemError(res, error);
  }
};

export const baohiemController = {
  getAll,
  getDetail,
  create,
  update,
  remove,
};

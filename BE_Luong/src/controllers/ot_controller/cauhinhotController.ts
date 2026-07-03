import { Request, Response } from "express";
import { cauhinhotService } from "../../services/ot_service/cauhinhotService";

const handleCauHinhOTError = (res: Response, error: any) => {
  if (error.message === "NOT_FOUND") {
    return res.status(404).json({
      success: false,
      message: "Khong tim thay cau hinh OT",
    });
  }

  if (error.message === "DUPLICATE_ID") {
    return res.status(400).json({
      success: false,
      message: "Ma cau hinh OT da ton tai",
    });
  }

  return res.status(500).json({
    success: false,
    message: error.message || "Internal Server Error",
  });
};

const getAll = async (req: Request, res: Response) => {
  try {
    const data = await cauhinhotService.getAllCauHinhOT();
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleCauHinhOTError(res, error);
  }
};

const getDetail = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await cauhinhotService.getCauHinhOTDetail(req.params.id);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleCauHinhOTError(res, error);
  }
};

const create = async (req: Request, res: Response) => {
  try {
    const data = await cauhinhotService.createCauHinhOT(req.body);
    return res.status(201).json({
      success: true,
      message: "Tao cau hinh OT thanh cong",
      data,
    });
  } catch (error: any) {
    return handleCauHinhOTError(res, error);
  }
};

const update = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await cauhinhotService.updateCauHinhOT(
      req.params.id,
      req.body,
    );
    return res.status(200).json({
      success: true,
      message: "Cap nhat cau hinh OT thanh cong",
      data,
    });
  } catch (error: any) {
    return handleCauHinhOTError(res, error);
  }
};

const remove = async (req: Request<{ id: string }>, res: Response) => {
  try {
    await cauhinhotService.deleteCauHinhOT(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Xoa cau hinh OT thanh cong",
    });
  } catch (error: any) {
    return handleCauHinhOTError(res, error);
  }
};

export const cauhinhotController = {
  getAll,
  getDetail,
  create,
  update,
  remove,
};

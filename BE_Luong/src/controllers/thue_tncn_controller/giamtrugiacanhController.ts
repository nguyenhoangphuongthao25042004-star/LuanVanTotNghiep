import { Request, Response } from "express";
import { giamtrugiacanhService } from "../../services/thue_tncn_service/giamtrugiacanhService";

const handleGiamTruGiaCanhError = (res: Response, error: any) => {
  if (error.message === "NOT_FOUND") {
    return res.status(404).json({
      success: false,
      message: "Khong tim thay giam tru gia canh",
    });
  }

  if (error.message === "DUPLICATE_ID") {
    return res.status(400).json({
      success: false,
      message: "Ma giam tru da ton tai",
    });
  }

  if (error.message === "NOT_DELETE") {
    return res.status(400).json({
      success: false,
      message: "Khong the xoa vi giam tru nay da co lich su thue",
    });
  }

  return res.status(500).json({
    success: false,
    message: error.message || "Internal Server Error",
  });
};

const getAll = async (req: Request, res: Response) => {
  try {
    const data = await giamtrugiacanhService.getAllGiamTruGiaCanh();
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleGiamTruGiaCanhError(res, error);
  }
};

const getDetail = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await giamtrugiacanhService.getGiamTruGiaCanhDetail(
      req.params.id,
    );
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleGiamTruGiaCanhError(res, error);
  }
};

const create = async (req: Request, res: Response) => {
  try {
    const data = await giamtrugiacanhService.createGiamTruGiaCanh(req.body);
    return res.status(201).json({
      success: true,
      message: "Tao giam tru gia canh thanh cong",
      data,
    });
  } catch (error: any) {
    return handleGiamTruGiaCanhError(res, error);
  }
};

const update = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await giamtrugiacanhService.updateGiamTruGiaCanh(
      req.params.id,
      req.body,
    );
    return res.status(200).json({
      success: true,
      message: "Cap nhat giam tru gia canh thanh cong",
      data,
    });
  } catch (error: any) {
    return handleGiamTruGiaCanhError(res, error);
  }
};

const remove = async (req: Request<{ id: string }>, res: Response) => {
  try {
    await giamtrugiacanhService.deleteGiamTruGiaCanh(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Xoa giam tru gia canh thanh cong",
    });
  } catch (error: any) {
    return handleGiamTruGiaCanhError(res, error);
  }
};

export const giamtrugiacanhController = {
  getAll,
  getDetail,
  create,
  update,
  remove,
};

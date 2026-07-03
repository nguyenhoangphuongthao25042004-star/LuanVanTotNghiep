import { Request, Response } from "express";
import { mucthuongphatService } from "../../services/thuong_phat_service/mucthuongphatService";

const handleMucThuongPhatError = (res: Response, error: any) => {
  if (error.message === "NOT_FOUND") {
    return res.status(404).json({
      success: false,
      message: "Khong tim thay muc thuong phat",
    });
  }

  if (error.message === "DUPLICATE_ID") {
    return res.status(400).json({
      success: false,
      message: "Ma muc thuong phat da ton tai",
    });
  }

  if (error.message === "LOAI_THUONG_PHAT_NOT_FOUND") {
    return res.status(400).json({
      success: false,
      message: "Loai thuong phat khong ton tai hoac da ngung hoat dong",
    });
  }

  if (error.message === "NOT_DELETE") {
    return res.status(400).json({
      success: false,
      message: "Khong the xoa vi muc thuong phat nay dang duoc su dung",
    });
  }

  return res.status(500).json({
    success: false,
    message: error.message || "Internal Server Error",
  });
};

const getAll = async (req: Request, res: Response) => {
  try {
    const data = await mucthuongphatService.getAllMucThuongPhat();
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleMucThuongPhatError(res, error);
  }
};

const getDetail = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await mucthuongphatService.getMucThuongPhatDetail(
      req.params.id,
    );
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleMucThuongPhatError(res, error);
  }
};

const create = async (req: Request, res: Response) => {
  try {
    const data = await mucthuongphatService.createMucThuongPhat(req.body);
    return res.status(201).json({
      success: true,
      message: "Tao muc thuong phat thanh cong",
      data,
    });
  } catch (error: any) {
    return handleMucThuongPhatError(res, error);
  }
};

const update = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await mucthuongphatService.updateMucThuongPhat(
      req.params.id,
      req.body,
    );
    return res.status(200).json({
      success: true,
      message: "Cap nhat muc thuong phat thanh cong",
      data,
    });
  } catch (error: any) {
    return handleMucThuongPhatError(res, error);
  }
};

const remove = async (req: Request<{ id: string }>, res: Response) => {
  try {
    await mucthuongphatService.deleteMucThuongPhat(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Xoa muc thuong phat thanh cong",
    });
  } catch (error: any) {
    return handleMucThuongPhatError(res, error);
  }
};

export const mucthuongphatController = {
  getAll,
  getDetail,
  create,
  update,
  remove,
};

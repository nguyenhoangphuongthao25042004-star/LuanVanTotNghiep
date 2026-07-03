import { Request, Response } from "express";
import { loaithuongphatService } from "../../services/thuong_phat_service/loaithuongphatService";

const handleLoaiThuongPhatError = (res: Response, error: any) => {
  if (error.message === "NOT_FOUND") {
    return res.status(404).json({
      success: false,
      message: "Khong tim thay loai thuong phat",
    });
  }

  if (error.message === "DUPLICATE_ID") {
    return res.status(400).json({
      success: false,
      message: "Ma loai thuong phat da ton tai",
    });
  }

  if (error.message === "NOT_DELETE") {
    return res.status(400).json({
      success: false,
      message: "Khong the xoa vi loai nay dang duoc su dung",
    });
  }

  return res.status(500).json({
    success: false,
    message: error.message || "Internal Server Error",
  });
};

const getAll = async (req: Request, res: Response) => {
  try {
    const data = await loaithuongphatService.getAllLoaiThuongPhat();
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleLoaiThuongPhatError(res, error);
  }
};

const getDetail = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await loaithuongphatService.getLoaiThuongPhatDetail(
      req.params.id,
    );
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleLoaiThuongPhatError(res, error);
  }
};

const create = async (req: Request, res: Response) => {
  try {
    const data = await loaithuongphatService.createLoaiThuongPhat(req.body);
    return res.status(201).json({
      success: true,
      message: "Tao loai thuong phat thanh cong",
      data,
    });
  } catch (error: any) {
    return handleLoaiThuongPhatError(res, error);
  }
};

const update = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await loaithuongphatService.updateLoaiThuongPhat(
      req.params.id,
      req.body,
    );
    return res.status(200).json({
      success: true,
      message: "Cap nhat loai thuong phat thanh cong",
      data,
    });
  } catch (error: any) {
    return handleLoaiThuongPhatError(res, error);
  }
};

const remove = async (req: Request<{ id: string }>, res: Response) => {
  try {
    await loaithuongphatService.deleteLoaiThuongPhat(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Xoa loai thuong phat thanh cong",
    });
  } catch (error: any) {
    return handleLoaiThuongPhatError(res, error);
  }
};

export const loaithuongphatController = {
  getAll,
  getDetail,
  create,
  update,
  remove,
};

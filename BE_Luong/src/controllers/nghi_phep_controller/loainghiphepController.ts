import { Request, Response } from "express";
import { loainghiphepService } from "../../services/nghi_phep_service/loainghiphepService";

const handleLoaiNghiPhepError = (res: Response, error: any) => {
  if (error.message === "NOT_FOUND") {
    return res.status(404).json({ success: false, message: "Khong tim thay loai nghi phep" });
  }

  if (error.message === "DUPLICATE_ID") {
    return res.status(400).json({ success: false, message: "Ma loai nghi phep da ton tai" });
  }

  if (error.message === "DUPLICATE_MA_LOAI") {
    return res.status(400).json({ success: false, message: "Ma loai da ton tai" });
  }

  if (error.message === "NOT_DELETE") {
    return res.status(400).json({
      success: false,
      message: "Khong the xoa vi loai nghi phep nay dang duoc su dung",
    });
  }

  return res.status(500).json({
    success: false,
    message: error.message || "Internal Server Error",
  });
};

const getAll = async (req: Request, res: Response) => {
  try {
    const data = await loainghiphepService.getAllLoaiNghiPhep();
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleLoaiNghiPhepError(res, error);
  }
};

const getDetail = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await loainghiphepService.getLoaiNghiPhepDetail(req.params.id);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleLoaiNghiPhepError(res, error);
  }
};

const create = async (req: Request, res: Response) => {
  try {
    const data = await loainghiphepService.createLoaiNghiPhep(req.body);
    return res.status(201).json({
      success: true,
      message: "Tao loai nghi phep thanh cong",
      data,
    });
  } catch (error: any) {
    return handleLoaiNghiPhepError(res, error);
  }
};

const update = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await loainghiphepService.updateLoaiNghiPhep(
      req.params.id,
      req.body,
    );
    return res.status(200).json({
      success: true,
      message: "Cap nhat loai nghi phep thanh cong",
      data,
    });
  } catch (error: any) {
    return handleLoaiNghiPhepError(res, error);
  }
};

const remove = async (req: Request<{ id: string }>, res: Response) => {
  try {
    await loainghiphepService.deleteLoaiNghiPhep(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Xoa loai nghi phep thanh cong",
    });
  } catch (error: any) {
    return handleLoaiNghiPhepError(res, error);
  }
};

export const loainghiphepController = {
  getAll,
  getDetail,
  create,
  update,
  remove,
};

import { Request, Response } from "express";
import { nvdoituongService } from "../../services/nghi_phep_service/nvdoituongService";

const handleNvDoiTuongError = (res: Response, error: any) => {
  if (error.message === "NOT_FOUND") {
    return res.status(404).json({ success: false, message: "Khong tim thay doi tuong nhan vien" });
  }

  if (error.message === "DUPLICATE_ID" || error.message === "NHAN_VIEN_NOT_FOUND") {
    return res.status(400).json({ success: false, message: error.message });
  }

  return res.status(500).json({
    success: false,
    message: error.message || "Internal Server Error",
  });
};

const getAll = async (req: Request, res: Response) => {
  try {
    const data = await nvdoituongService.getAllNvDoiTuong(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleNvDoiTuongError(res, error);
  }
};

const getDetail = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await nvdoituongService.getNvDoiTuongDetail(req.params.id);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleNvDoiTuongError(res, error);
  }
};

const create = async (req: Request, res: Response) => {
  try {
    const data = await nvdoituongService.createNvDoiTuong(req.body);
    return res.status(201).json({
      success: true,
      message: "Tao doi tuong nhan vien thanh cong",
      data,
    });
  } catch (error: any) {
    return handleNvDoiTuongError(res, error);
  }
};

const update = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await nvdoituongService.updateNvDoiTuong(
      req.params.id,
      req.body,
    );
    return res.status(200).json({
      success: true,
      message: "Cap nhat doi tuong nhan vien thanh cong",
      data,
    });
  } catch (error: any) {
    return handleNvDoiTuongError(res, error);
  }
};

const remove = async (req: Request<{ id: string }>, res: Response) => {
  try {
    await nvdoituongService.deleteNvDoiTuong(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Xoa doi tuong nhan vien thanh cong",
    });
  } catch (error: any) {
    return handleNvDoiTuongError(res, error);
  }
};

export const nvdoituongController = {
  getAll,
  getDetail,
  create,
  update,
  remove,
};

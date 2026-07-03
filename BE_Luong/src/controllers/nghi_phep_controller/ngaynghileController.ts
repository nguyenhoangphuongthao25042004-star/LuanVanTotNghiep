import { Request, Response } from "express";
import { ngaynghileService } from "../../services/nghi_phep_service/ngaynghileService";

const handleNgayNghiLeError = (res: Response, error: any) => {
  if (error.message === "NOT_FOUND") {
    return res.status(404).json({ success: false, message: "Khong tim thay ngay nghi le" });
  }

  if (error.message === "DUPLICATE_ID") {
    return res.status(400).json({ success: false, message: "Ma ngay nghi da ton tai" });
  }

  if (error.message === "DUPLICATE_DATE") {
    return res.status(400).json({ success: false, message: "Ngay nghi nay da ton tai" });
  }

  return res.status(500).json({
    success: false,
    message: error.message || "Internal Server Error",
  });
};

const getAll = async (req: Request, res: Response) => {
  try {
    const data = await ngaynghileService.getAllNgayNghiLe();
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleNgayNghiLeError(res, error);
  }
};

const getDetail = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await ngaynghileService.getNgayNghiLeDetail(req.params.id);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleNgayNghiLeError(res, error);
  }
};

const create = async (req: Request, res: Response) => {
  try {
    const data = await ngaynghileService.createNgayNghiLe(req.body);
    return res.status(201).json({
      success: true,
      message: "Tao ngay nghi le thanh cong",
      data,
    });
  } catch (error: any) {
    return handleNgayNghiLeError(res, error);
  }
};

const update = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await ngaynghileService.updateNgayNghiLe(
      req.params.id,
      req.body,
    );
    return res.status(200).json({
      success: true,
      message: "Cap nhat ngay nghi le thanh cong",
      data,
    });
  } catch (error: any) {
    return handleNgayNghiLeError(res, error);
  }
};

const remove = async (req: Request<{ id: string }>, res: Response) => {
  try {
    await ngaynghileService.deleteNgayNghiLe(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Xoa ngay nghi le thanh cong",
    });
  } catch (error: any) {
    return handleNgayNghiLeError(res, error);
  }
};

export const ngaynghileController = {
  getAll,
  getDetail,
  create,
  update,
  remove,
};

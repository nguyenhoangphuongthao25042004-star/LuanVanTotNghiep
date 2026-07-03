import { Request, Response } from "express";
import { khautrukhacService } from "../../services/khau_tru_service/khautrukhacService";

const handleKhauTruKhacError = (res: Response, error: any) => {
  if (error.message === "NOT_FOUND") {
    return res.status(404).json({
      success: false,
      message: "Khong tim thay khau tru khac",
    });
  }

  if (error.message === "DUPLICATE_ID") {
    return res.status(400).json({
      success: false,
      message: "Ma khau tru da ton tai",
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
      message: "Khong the xoa vi khau tru nay da co lich su ap dung",
    });
  }

  return res.status(500).json({
    success: false,
    message: error.message || "Internal Server Error",
  });
};

const getAll = async (req: Request, res: Response) => {
  try {
    const data = await khautrukhacService.getAllKhauTruKhac();
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleKhauTruKhacError(res, error);
  }
};

const getDetail = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await khautrukhacService.getKhauTruKhacDetail(req.params.id);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleKhauTruKhacError(res, error);
  }
};

const create = async (req: Request, res: Response) => {
  try {
    const data = await khautrukhacService.createKhauTruKhac(req.body);
    return res.status(201).json({
      success: true,
      message: "Tao khau tru khac thanh cong",
      data,
    });
  } catch (error: any) {
    return handleKhauTruKhacError(res, error);
  }
};

const update = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await khautrukhacService.updateKhauTruKhac(
      req.params.id,
      req.body,
    );
    return res.status(200).json({
      success: true,
      message: "Cap nhat khau tru khac thanh cong",
      data,
    });
  } catch (error: any) {
    return handleKhauTruKhacError(res, error);
  }
};

const remove = async (req: Request<{ id: string }>, res: Response) => {
  try {
    await khautrukhacService.deleteKhauTruKhac(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Xoa khau tru khac thanh cong",
    });
  } catch (error: any) {
    return handleKhauTruKhacError(res, error);
  }
};

export const khautrukhacController = {
  getAll,
  getDetail,
  create,
  update,
  remove,
};

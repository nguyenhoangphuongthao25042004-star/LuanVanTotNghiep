import { Request, Response } from "express";
import { chinhsachnghiphepService } from "../../services/nghi_phep_service/chinhsachnghiphepService";

const handleChinhSachNghiPhepError = (res: Response, error: any) => {
  if (error.message === "NOT_FOUND") {
    return res.status(404).json({ success: false, message: "Khong tim thay chinh sach nghi phep" });
  }

  if (error.message === "DUPLICATE_ID") {
    return res.status(400).json({ success: false, message: "Ma chinh sach da ton tai" });
  }

  if (error.message === "LOAI_NGHI_PHEP_NOT_FOUND") {
    return res.status(400).json({
      success: false,
      message: "Loai nghi phep khong ton tai hoac da ngung hoat dong",
    });
  }

  if (error.message === "DUPLICATE_POLICY") {
    return res.status(400).json({
      success: false,
      message: "Chinh sach nghi phep bi trung doi tuong ap dung trong nam",
    });
  }

  if (error.message === "NOT_DELETE") {
    return res.status(400).json({
      success: false,
      message: "Khong the xoa vi chinh sach nghi phep nay dang duoc su dung",
    });
  }

  if (
    error.message === "DOI_TUONG_NGHI_PHEP_NOT_FOUND" ||
    error.message === "DOI_TUONG_KHONG_THUOC_LOAI_NGHI"
  ) {
    return res.status(400).json({ success: false, message: error.message });
  }

  return res.status(500).json({
    success: false,
    message: error.message || "Internal Server Error",
  });
};

const getAll = async (req: Request, res: Response) => {
  try {
    const data = await chinhsachnghiphepService.getAllChinhSachNghiPhep();
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleChinhSachNghiPhepError(res, error);
  }
};

const getDetail = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await chinhsachnghiphepService.getChinhSachNghiPhepDetail(
      req.params.id,
    );
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleChinhSachNghiPhepError(res, error);
  }
};

const create = async (req: Request, res: Response) => {
  try {
    const data = await chinhsachnghiphepService.createChinhSachNghiPhep(
      req.body,
    );
    return res.status(201).json({
      success: true,
      message: "Tao chinh sach nghi phep thanh cong",
      data,
    });
  } catch (error: any) {
    return handleChinhSachNghiPhepError(res, error);
  }
};

const update = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await chinhsachnghiphepService.updateChinhSachNghiPhep(
      req.params.id,
      req.body,
    );
    return res.status(200).json({
      success: true,
      message: "Cap nhat chinh sach nghi phep thanh cong",
      data,
    });
  } catch (error: any) {
    return handleChinhSachNghiPhepError(res, error);
  }
};

const remove = async (req: Request<{ id: string }>, res: Response) => {
  try {
    await chinhsachnghiphepService.deleteChinhSachNghiPhep(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Xoa chinh sach nghi phep thanh cong",
    });
  } catch (error: any) {
    return handleChinhSachNghiPhepError(res, error);
  }
};

export const chinhsachnghiphepController = {
  getAll,
  getDetail,
  create,
  update,
  remove,
};

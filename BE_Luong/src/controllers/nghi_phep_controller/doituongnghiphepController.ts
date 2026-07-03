import { Request, Response } from "express";
import { doituongnghiphepService } from "../../services/nghi_phep_service/doituongnghiphepService";

const handleError = (res: Response, error: any) => {
  if (error.message === "NOT_FOUND") {
    return res.status(404).json({ success: false, message: "Khong tim thay doi tuong nghi phep" });
  }

  if (
    error.message === "DUPLICATE_ID" ||
    error.message === "DUPLICATE_CODE" ||
    error.message === "LOAI_NGHI_PHEP_NOT_FOUND" ||
    error.message === "NOT_DELETE"
  ) {
    return res.status(400).json({
      success: false,
      message:
        error.message === "NOT_DELETE"
          ? "Khong the xoa vi doi tuong nghi phep nay dang duoc su dung"
          : error.message,
    });
  }

  return res.status(500).json({ success: false, message: error.message || "Internal Server Error" });
};

const getAll = async (req: Request, res: Response) => {
  try {
    const data = await doituongnghiphepService.getAllDoiTuongNghiPhep(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getDetail = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await doituongnghiphepService.getDoiTuongNghiPhepDetail(req.params.id);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const create = async (req: Request, res: Response) => {
  try {
    const data = await doituongnghiphepService.createDoiTuongNghiPhep(req.body);
    return res.status(201).json({ success: true, message: "Tao doi tuong nghi phep thanh cong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const update = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await doituongnghiphepService.updateDoiTuongNghiPhep(req.params.id, req.body);
    return res.status(200).json({ success: true, message: "Cap nhat doi tuong nghi phep thanh cong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const remove = async (req: Request<{ id: string }>, res: Response) => {
  try {
    await doituongnghiphepService.deleteDoiTuongNghiPhep(req.params.id);
    return res.status(200).json({ success: true, message: "Xoa doi tuong nghi phep thanh cong" });
  } catch (error: any) {
    return handleError(res, error);
  }
};

export const doituongnghiphepController = {
  getAll,
  getDetail,
  create,
  update,
  remove,
};

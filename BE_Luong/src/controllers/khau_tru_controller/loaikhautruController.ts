import { Request, Response } from "express";
import { loaikhautruService } from "../../services/khau_tru_service/loaikhautruService";
import { loaikhautruValidation } from "../../validations/khau_tru_valida/loaikhautruValidation";

const handleLoaiKhauTruError = (res: Response, error: any) => {
  if (error.message === "NOT_FOUND") {
    return res.status(404).json({
      success: false,
      message: "Không tìm thấy loại khấu trừ",
    });
  }

  if (error.message === "DUPLICATE_ID") {
    return res.status(400).json({
      success: false,
      message: "Mã loại khấu trừ đã tồn tại",
    });
  }

  if (error.message === "DUPLICATE_MA_LOAI") {
    return res.status(400).json({
      success: false,
      message: "Mã loại đã tồn tại",
    });
  }

  if (error.message === "NOT_DELETE") {
    return res.status(400).json({
      success: false,
      message: "Không thể xóa vì loại khấu trừ này đang được sử dụng",
    });
  }

  return res.status(500).json({
    success: false,
    message: error.message || "Internal Server Error",
  });
};

const getData = async (req: Request, res: Response) => {
  try {
    const data = await loaikhautruService.GetData();
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleLoaiKhauTruError(res, error);
  }
};

const GetDataDetail = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const { id } = req.params;
    const data = await loaikhautruService.GetDataDetail(id);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleLoaiKhauTruError(res, error);
  }
};

const CreateData = async (req: Request, res: Response) => {
  const body = req.body;

  try {
    loaikhautruValidation.validateCreateLoaiKT(body);
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  try {
    const data = await loaikhautruService.CreateData(body);
    return res.status(201).json({ success: true, data });
  } catch (error: any) {
    return handleLoaiKhauTruError(res, error);
  }
};

const UpdateData = async (req: Request<{ id: string }>, res: Response) => {
  const { id } = req.params;
  const body = req.body;

  try {
    loaikhautruValidation.validateUpdateLoaiKT(body);
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  try {
    const data = await loaikhautruService.UpdateData(id, body);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleLoaiKhauTruError(res, error);
  }
};

const DeleteData = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const { id } = req.params;
    await loaikhautruService.DeleteData(id);
    return res.status(200).json({
      success: true,
      message: "Xóa loại khấu trừ thành công",
    });
  } catch (error: any) {
    return handleLoaiKhauTruError(res, error);
  }
};

export const loaikhautruController = {
  getData,
  GetDataDetail,
  CreateData,
  UpdateData,
  DeleteData,
};

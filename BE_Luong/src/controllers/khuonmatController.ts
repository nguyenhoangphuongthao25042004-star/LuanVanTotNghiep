import { Request, Response } from "express";
import { khuonmatService } from "../services/khuonmatService";

const errorMap: Record<string, { status: number; message: string }> = {
  CCCD_REQUIRED: { status: 400, message: "CCCD nhan vien khong duoc de trong" },
  CCCD_INVALID: { status: 400, message: "CCCD nhan vien phai co 12 ky tu" },
  EMPLOYEE_NOT_FOUND: { status: 404, message: "Khong tim thay nhan vien theo CCCD" },
  EMPLOYEE_NOT_ACTIVE: { status: 400, message: "Nhan vien khong con hieu luc lam viec" },
  FACE_PROFILE_NOT_REGISTERED: { status: 400, message: "Nhan vien chua dang ky khuon mat" },
  FACE_EMBEDDING_REQUIRED: { status: 400, message: "Du lieu embedding khuon mat khong duoc de trong" },
  FACE_DUPLICATE: { status: 409, message: "Khuon mat nay da duoc dang ky cho nhan vien khac" },
  THOI_GIAN_NHAN_DIEN_REQUIRED: { status: 400, message: "Thoi gian nhan dien khong duoc de trong" },
  THOI_GIAN_NHAN_DIEN_INVALID: { status: 400, message: "Thoi gian nhan dien khong hop le" },
  NHAT_KY_NHAN_DIEN_EMPTY: { status: 400, message: "Danh sach nhat ky nhan dien khong duoc de trong" },
};

const handleError = (res: Response, error: any) => {
  const mapped = errorMap[error.message];
  if (mapped) return res.status(mapped.status).json({ success: false, message: mapped.message, data: error.data });
  return res.status(400).json({ success: false, message: error.message || "Co loi xay ra" });
};

const kiemTraNhanVienDangKy = async (req: Request, res: Response) => {
  try {
    const data = await khuonmatService.kiemTraNhanVienDangKy(String(req.params.cccd || req.query.cccd || req.query.ma_nhan_vien || ""));
    return res.status(200).json({ success: true, message: "Nhan vien hop le de dang ky khuon mat", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const dangKyHoSo = async (req: Request, res: Response) => {
  try {
    const data = await khuonmatService.dangKyHoSo(req.body);
    return res.status(201).json({ success: true, message: "Dang ky khuon mat thanh cong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const kiemTraTrungKhuonMat = async (req: Request, res: Response) => {
  try {
    const data = await khuonmatService.kiemTraTrungKhuonMat(req.body);
    return res.status(200).json({ success: true, message: "Da kiem tra trung khuon mat", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const syncNhanDien = async (req: Request, res: Response) => {
  try {
    const data = await khuonmatService.syncNhanDien(req.body);
    return res.status(201).json({ success: true, message: "Da dong bo nhat ky nhan dien khuon mat", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getNhatKyNhanDien = async (req: Request, res: Response) => {
  try {
    const data = await khuonmatService.getNhatKyNhanDien(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getHoSoEmbeddings = async (_req: Request, res: Response) => {
  try {
    const data = await khuonmatService.getHoSoEmbeddings();
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

export const khuonmatController = {
  kiemTraNhanVienDangKy,
  kiemTraTrungKhuonMat,
  dangKyHoSo,
  syncNhanDien,
  getNhatKyNhanDien,
  getHoSoEmbeddings,
};

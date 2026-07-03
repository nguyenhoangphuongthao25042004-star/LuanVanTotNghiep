import { Request, Response } from "express";
import { AuthRequest } from "../middlewares/xacthucMiddleware";
import { tonghopthunhapService } from "../services/tonghopthunhapService";

const handleError = (res: Response, error: any) => {
  const statusMap: Record<string, number> = {
    TONG_HOP_THU_NHAP_NOT_FOUND: 404,
    PHAN_HOI_NOT_FOUND: 404,
    TONG_HOP_THU_NHAP_SCOPE_DENIED: 403,
    TONG_HOP_THU_NHAP_NOT_VISIBLE: 403,
  };
  return res.status(statusMap[error.message] || 400).json({ success: false, message: error.message });
};

const create = async (req: AuthRequest, res: Response) => {
  try {
    const data = await tonghopthunhapService.create(req.body, req.user);
    return res.status(201).json({ success: true, message: "Tao danh sach tong hop thu nhap thanh cong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const updateDetails = async (req: AuthRequest & Request<{ id: string }>, res: Response) => {
  try {
    const data = await tonghopthunhapService.updateDetails(req.params.id, req.body, req.user);
    return res.status(200).json({ success: true, message: "Cap nhat chi tiet tong hop thu nhap thanh cong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getAll = async (req: Request, res: Response) => {
  try {
    const data = await tonghopthunhapService.getAll(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getMine = async (req: AuthRequest, res: Response) => {
  try {
    const data = await tonghopthunhapService.getMine(req.query, req.user);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getDetail = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await tonghopthunhapService.getDetail(req.params.id);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const publish = async (req: AuthRequest & Request<{ id: string }>, res: Response) => {
  try {
    const data = await tonghopthunhapService.publish(req.params.id, req.user);
    return res.status(200).json({ success: true, message: "Da gui cong khai danh sach tong hop thu nhap", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getMyDetail = async (req: AuthRequest & Request<{ id: string }>, res: Response) => {
  try {
    const data = await tonghopthunhapService.getMyDetail(req.params.id, req.user);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const createFeedback = async (req: AuthRequest & Request<{ id: string }>, res: Response) => {
  try {
    const data = await tonghopthunhapService.createFeedback(req.params.id, req.body, req.user);
    return res.status(201).json({ success: true, message: "Da gui khieu nai/phien hoi thu nhap cho HR", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const resolveFeedback = async (req: AuthRequest & Request<{ id: string }>, res: Response) => {
  try {
    const data = await tonghopthunhapService.resolveFeedback(req.params.id, req.body, req.user);
    return res.status(200).json({ success: true, message: "Da xu ly phan hoi thu nhap", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const lock = async (req: AuthRequest & Request<{ id: string }>, res: Response) => {
  try {
    const data = await tonghopthunhapService.lock(req.params.id, req.user);
    return res.status(200).json({ success: true, message: "Da chot danh sach tong hop thu nhap", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

export const tonghopthunhapController = {
  create,
  updateDetails,
  getAll,
  getMine,
  getDetail,
  publish,
  getMyDetail,
  createFeedback,
  resolveFeedback,
  lock,
};

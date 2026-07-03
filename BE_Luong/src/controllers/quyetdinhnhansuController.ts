import { Response } from "express";
import { AuthRequest } from "../middlewares/xacthucMiddleware";
import { quyetdinhnhansuService } from "../services/quyetdinhnhansuService";

const handleError = (res: Response, error: any) => {
  const message = error.message || "Internal Server Error";
  const statusMap: Record<string, { status: number; message: string }> = {
    PERSONNEL_DECISION_EMPTY: { status: 400, message: "Danh sách quyết định không được để trống" },
    PERSONNEL_DECISION_NOT_FOUND: { status: 404, message: "Không tìm thấy quyết định nhân sự" },
    NHAN_VIEN_NOT_FOUND: { status: 400, message: "Nhân viên áp dụng không tồn tại" },
    SALARY_BAND_NOT_FOUND: { status: 400, message: "Không tìm thấy bậc lương sau điều chỉnh" },
    CHUC_VU_NOT_FOUND: { status: 400, message: "Không tìm thấy chức vụ sau điều chỉnh" },
    PHONG_BAN_NOT_FOUND: { status: 400, message: "Không tìm thấy phòng ban sau điều chỉnh" },
  };

  const mapped = statusMap[message];
  if (mapped) return res.status(mapped.status).json({ success: false, message: mapped.message });
  if (error.code === "P2002") {
    return res.status(400).json({ success: false, message: "Số quyết định đã tồn tại" });
  }
  return res.status(error.code ? 500 : 400).json({ success: false, message });
};

const getAll = async (req: AuthRequest, res: Response) => {
  try {
    const data = await quyetdinhnhansuService.getAllDecisions(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getHistory = async (req: AuthRequest, res: Response) => {
  try {
    const data = await quyetdinhnhansuService.getHistory(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getDetail = async (req: AuthRequest, res: Response) => {
  try {
    const data = await quyetdinhnhansuService.getDecisionDetail(String(req.params.id));
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getOptions = async (req: AuthRequest, res: Response) => {
  try {
    const data = await quyetdinhnhansuService.getDecisionOptions(String(req.params.cccd), req.query.loai_quyet_dinh);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const preview = async (req: AuthRequest, res: Response) => {
  try {
    const data = await quyetdinhnhansuService.previewDecisions(req.body);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const create = async (req: AuthRequest, res: Response) => {
  try {
    const data = await quyetdinhnhansuService.createDecisions(req.body, req.user);
    if (data?.requires_confirmation) {
      return res.status(409).json({ success: false, ...data });
    }
    return res.status(201).json({
      success: true,
      message: "Đã ghi nhận quyết định nhân sự ở trạng thái Chờ hiệu lực",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const applyDue = async (req: AuthRequest, res: Response) => {
  try {
    const data = await quyetdinhnhansuService.applyDueDecisions();
    return res.status(200).json({
      success: true,
      message: "Đã áp dụng các quyết định nhân sự đến ngày hiệu lực",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

export const quyetdinhnhansuController = {
  getAll,
  getHistory,
  getDetail,
  getOptions,
  preview,
  create,
  applyDue,
};

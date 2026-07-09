import { Request, Response } from "express";
import { AuthRequest } from "../middlewares/xacthucMiddleware";
import { danhGiaNangLucService } from "../services/danhGiaNangLucService";

const handleError = (res: Response, error: any) => {
  const message = error.message || "Internal Server Error";

  const statusMap: Record<string, { status: number; message: string }> = {
    NOT_FOUND: { status: 404, message: "Không tìm thấy dữ liệu" },
    DUPLICATE_ID: { status: 400, message: "Mã đã tồn tại" },
    DUPLICATE_NAME: { status: 400, message: "Tên đã tồn tại" },
    DUPLICATE_MA_KY: { status: 400, message: "Mã kỳ đánh giá đã tồn tại" },
    TIEU_CHI_NOT_FOUND: { status: 400, message: "Tiêu chí năng lực không tồn tại" },
    PHONG_BAN_NOT_FOUND: { status: 400, message: "Phòng ban không tồn tại" },
    CHUC_VU_NOT_FOUND: { status: 400, message: "Chức vụ không tồn tại" },
    KY_NOT_DRAFT: {
      status: 400,
      message: "Chỉ có thể thao tác khi kỳ đánh giá đang ở trạng thái nháp",
    },
    KY_INVALID_TRANSITION: {
      status: 400,
      message: "Trạng thái kỳ đánh giá không hợp lệ cho thao tác này",
    },
    NO_VALID_EMPLOYEES: {
      status: 400,
      message: "Không có nhân viên hợp lệ để tạo phiếu đánh giá",
    },
    FORMS_NOT_READY: {
      status: 400,
      message: "Còn phiếu đánh giá chưa được công bố nên chưa thể khóa kỳ",
    },
    FEEDBACK_PENDING: {
      status: 400,
      message: "Còn phản hồi chưa xử lý nên chưa thể khóa kỳ",
    },
    INVALID_STATUS: {
      status: 400,
      message: "Trạng thái phiếu đánh giá không hợp lệ cho thao tác này",
    },
    SCORE_INCOMPLETE: {
      status: 400,
      message: "Cần chấm đủ điểm cho tất cả tiêu chí",
    },
    COMMENT_REQUIRED: {
      status: 400,
      message: "Cần nhập nhận xét cho tất cả tiêu chí theo cấu hình mẫu đánh giá",
    },
    NOT_CALCULATED: {
      status: 400,
      message: "Phiếu chưa được tính điểm nên chưa thể công bố",
    },
    PHIEU_NOT_PUBLISHED: {
      status: 400,
      message: "Phiếu đánh giá liên quan không ở trạng thái đã công bố",
    },
    SCOPE_DENIED: {
      status: 403,
      message: "Bạn không có quyền thao tác trên dữ liệu này",
    },
    PHONG_BAN_REQUIRED: {
      status: 400,
      message: "Phải chọn ít nhất một phòng ban cho kỳ đánh giá",
    },
    KHUNG_ALREADY_EXISTS: {
      status: 400,
      message: "Khung năng lực cho phòng ban và chức vụ này đã tồn tại",
    },
    NOT_DELETE: {
      status: 400,
      message: "Không thể xóa vì tiêu chí này đang được sử dụng",
    },
  };

  if (message === "KHUNG_NANG_LUC_MISSING") {
    return res.status(400).json({
      success: false,
      message: "Có chức vụ trong phòng ban chưa được cấu hình khung năng lực",
      missing: error.missing || [],
    });
  }

  const mapped = statusMap[message];
  if (mapped) {
    return res.status(mapped.status).json({ success: false, message: mapped.message });
  }

  return res.status(error.code ? 500 : 400).json({ success: false, message });
};

const getAllKhung = async (req: Request, res: Response) => {
  try {
    const data = await danhGiaNangLucService.getAllKhung(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getKhungDetail = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await danhGiaNangLucService.getKhungDetail(req.params.id);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const createKhung = async (req: Request, res: Response) => {
  try {
    const data = await danhGiaNangLucService.createKhung(req.body);
    return res.status(201).json({
      success: true,
      message: "Tạo khung năng lực thành công",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const updateKhung = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await danhGiaNangLucService.updateKhung(req.params.id, req.body);
    return res.status(200).json({
      success: true,
      message: "Cập nhật khung năng lực thành công",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const deleteKhung = async (req: Request<{ id: string }>, res: Response) => {
  try {
    await danhGiaNangLucService.deleteKhung(req.params.id);
    return res.status(200).json({ success: true, message: "Xóa khung năng lực thành công" });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getAllTieuChi = async (req: Request, res: Response) => {
  try {
    const data = await danhGiaNangLucService.getAllTieuChi();
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const createTieuChi = async (req: Request, res: Response) => {
  try {
    const data = await danhGiaNangLucService.createTieuChi(req.body);
    return res.status(201).json({
      success: true,
      message: "Tạo tiêu chí năng lực thành công",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const updateTieuChi = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await danhGiaNangLucService.updateTieuChi(req.params.id, req.body);
    return res.status(200).json({
      success: true,
      message: "Cập nhật tiêu chí năng lực thành công",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const deleteTieuChi = async (req: Request<{ id: string }>, res: Response) => {
  try {
    await danhGiaNangLucService.deleteTieuChi(req.params.id);
    return res.status(200).json({ success: true, message: "Xóa tiêu chí năng lực thành công" });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getAllKy = async (req: Request, res: Response) => {
  try {
    const data = await danhGiaNangLucService.getAllKy(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getKyDetail = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await danhGiaNangLucService.getKyDetail(req.params.id);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const createKy = async (req: AuthRequest, res: Response) => {
  try {
    const data = await danhGiaNangLucService.createKy(req.body, req.user);
    return res.status(201).json({
      success: true,
      message: "Tạo kỳ đánh giá thành công",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const updateKy = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await danhGiaNangLucService.updateKy(req.params.id, req.body);
    return res.status(200).json({
      success: true,
      message: "Cập nhật kỳ đánh giá thành công",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const deleteKy = async (req: Request<{ id: string }>, res: Response) => {
  try {
    await danhGiaNangLucService.deleteKy(req.params.id);
    return res.status(200).json({ success: true, message: "Xóa kỳ đánh giá thành công" });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const generateEmployeeList = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await danhGiaNangLucService.generateEmployeeList(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Tạo danh sách nhân viên đánh giá thành công",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const generateForms = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await danhGiaNangLucService.generateForms(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Tạo phiếu đánh giá thành công",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const openKy = async (req: AuthRequest & Request<{ id: string }>, res: Response) => {
  try {
    const data = await danhGiaNangLucService.openKy(req.params.id, req.user);
    return res.status(200).json({ success: true, message: "Mở kỳ đánh giá thành công", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const closeKy = async (req: AuthRequest & Request<{ id: string }>, res: Response) => {
  try {
    const data = await danhGiaNangLucService.closeKy(req.params.id, req.user);
    return res.status(200).json({ success: true, message: "Đóng kỳ đánh giá thành công", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const lockKy = async (req: AuthRequest & Request<{ id: string }>, res: Response) => {
  try {
    const data = await danhGiaNangLucService.lockKy(req.params.id, req.user);
    return res.status(200).json({ success: true, message: "Khóa kỳ đánh giá thành công", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getAllPhieu = async (req: AuthRequest, res: Response) => {
  try {
    const data = await danhGiaNangLucService.getAllPhieu(req.query, req.user);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getPhieuDetail = async (req: AuthRequest & Request<{ id: string }>, res: Response) => {
  try {
    const data = await danhGiaNangLucService.getPhieuDetail(req.params.id, req.user);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const selfEvaluate = async (req: AuthRequest & Request<{ id: string }>, res: Response) => {
  try {
    const data = await danhGiaNangLucService.selfEvaluate(req.params.id, req.body, req.user);
    return res.status(200).json({
      success: true,
      message: "Cập nhật tự đánh giá thành công",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const managerEvaluate = async (req: AuthRequest & Request<{ id: string }>, res: Response) => {
  try {
    const data = await danhGiaNangLucService.managerEvaluate(req.params.id, req.body, req.user);
    return res.status(200).json({
      success: true,
      message: "Cập nhật đánh giá của quản lý thành công",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const calculatePhieu = async (req: AuthRequest & Request<{ id: string }>, res: Response) => {
  try {
    const data = await danhGiaNangLucService.calculatePhieu(req.params.id, req.user);
    return res.status(200).json({ success: true, message: "Tính điểm thành công", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const publishPhieu = async (req: AuthRequest & Request<{ id: string }>, res: Response) => {
  try {
    const data = await danhGiaNangLucService.publishPhieu(req.params.id, req.user);
    return res.status(200).json({ success: true, message: "Công bố kết quả thành công", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const reopenPhieu = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await danhGiaNangLucService.reopenPhieu(req.params.id);
    return res.status(200).json({ success: true, message: "Mở lại phiếu đánh giá thành công", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const createFeedback = async (req: AuthRequest, res: Response) => {
  try {
    const data = await danhGiaNangLucService.createFeedback(req.body, req.user);
    return res.status(201).json({
      success: true,
      message: "Gửi phản hồi thành công",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getAllFeedback = async (req: AuthRequest, res: Response) => {
  try {
    const data = await danhGiaNangLucService.getAllFeedback(req.query, req.user);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getFeedbackDetail = async (req: AuthRequest & Request<{ id: string }>, res: Response) => {
  try {
    const data = await danhGiaNangLucService.getFeedbackDetail(req.params.id, req.user);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const processFeedback = async (req: AuthRequest & Request<{ id: string }>, res: Response) => {
  try {
    const data = await danhGiaNangLucService.processFeedback(req.params.id, req.body, req.user);
    return res.status(200).json({
      success: true,
      message: "Xử lý phản hồi thành công",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

export const danhGiaNangLucController = {
  getAllKhung,
  getKhungDetail,
  createKhung,
  updateKhung,
  deleteKhung,
  getAllTieuChi,
  createTieuChi,
  updateTieuChi,
  deleteTieuChi,
  getAllKy,
  getKyDetail,
  createKy,
  updateKy,
  deleteKy,
  generateEmployeeList,
  generateForms,
  openKy,
  closeKy,
  lockKy,
  getAllPhieu,
  getPhieuDetail,
  selfEvaluate,
  managerEvaluate,
  calculatePhieu,
  publishPhieu,
  reopenPhieu,
  createFeedback,
  getAllFeedback,
  getFeedbackDetail,
  processFeedback,
};

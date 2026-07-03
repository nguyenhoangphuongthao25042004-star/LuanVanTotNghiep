import { Request, Response } from "express";
import { AuthRequest } from "../middlewares/xacthucMiddleware";
import { p2Service } from "../services/p2Service";

const handleError = (res: Response, error: any) => {
  const message = error.message || "Internal Server Error";

  const statusMap: Record<string, { status: number; message: string }> = {
    NOT_FOUND: { status: 404, message: "Không tìm thấy dữ liệu P2" },
    DUPLICATE_ID: { status: 400, message: "Mã đã tồn tại" },
    DUPLICATE_NAME: { status: 400, message: "Tên đã tồn tại" },
    DUPLICATE_PHIEU: {
      status: 400,
      message: "Nhân viên đã có phiếu đánh giá trong kỳ này",
    },
    NOT_DELETE: {
      status: 400,
      message: "Không thể xóa vì dữ liệu đang được sử dụng",
    },
    NHOM_CHUC_DANH_NOT_FOUND: {
      status: 400,
      message: "Nhóm chức danh không tồn tại",
    },
    TIEU_CHI_NOT_FOUND: {
      status: 400,
      message: "Tiêu chí năng lực không tồn tại",
    },
    CHUC_VU_NOT_FOUND: { status: 400, message: "Chức vụ không tồn tại" },
    NHAN_VIEN_NOT_FOUND: { status: 400, message: "Nhân viên không tồn tại" },
    MANAGER_NOT_FOUND: { status: 400, message: "Quản lý không tồn tại" },
    MANAGER_REQUIRED: {
      status: 400,
      message: "Cần truyền CCCD quản lý hoặc đăng nhập bằng tài khoản quản lý",
    },
    NO_P2_CONFIG: {
      status: 400,
      message: "Chức vụ chưa được cấu hình tiêu chí P2",
    },
    SCORE_INCOMPLETE: {
      status: 400,
      message: "Cần chấm đủ tất cả tiêu chí P2 của chức vụ",
    },
    PHIEU_LOCKED: {
      status: 400,
      message: "Phiếu đã nộp hoặc đã duyệt nên không được sửa",
    },
    INVALID_STATUS: {
      status: 400,
      message: "Trạng thái phiếu không hợp lệ cho thao tác này",
    },
    P2_MANAGER_SCOPE_DENIED: {
      status: 403,
      message: "Trưởng phòng chỉ được đánh giá nhân viên thuộc phòng ban của mình",
    },
  };

  const mapped = statusMap[message];
  if (mapped) {
    return res.status(mapped.status).json({
      success: false,
      message: mapped.message,
    });
  }

  return res.status(error.code ? 500 : 400).json({
    success: false,
    message,
  });
};

const isConfirmationPayload = (data: any) =>
  data?.requires_confirmation === true;

const getAllKyDanhGia = async (req: Request, res: Response) => {
  try {
    const data = await p2Service.getAllKyDanhGia(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getKyDanhGiaDetail = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const data = await p2Service.getKyDanhGiaDetail(req.params.id);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const createKyDanhGia = async (req: AuthRequest, res: Response) => {
  try {
    const data = await p2Service.createKyDanhGia(req.body, req.user);
    return res.status(201).json({
      success: true,
      message: "Tao ky danh gia P2 thanh cong",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const softDeleteKyDanhGia = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const data = await p2Service.softDeleteKyDanhGia(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Xoa mem ky danh gia P2 thanh cong",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getThongBaoDanhGiaChoTruongPhong = async (
  req: AuthRequest,
  res: Response,
) => {
  try {
    const data = await p2Service.getThongBaoDanhGiaChoTruongPhong();
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getAllNhomChucDanh = async (req: Request, res: Response) => {
  try {
    const data = await p2Service.getAllNhomChucDanh();
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getNhomChucDanhDetail = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const data = await p2Service.getNhomChucDanhDetail(req.params.id);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const createNhomChucDanh = async (req: Request, res: Response) => {
  try {
    const data = await p2Service.createNhomChucDanh(req.body);
    if (isConfirmationPayload(data)) {
      return res.status(409).json({ success: false, ...data });
    }
    return res.status(201).json({
      success: true,
      message: "Tạo nhóm chức danh thành công",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const updateNhomChucDanh = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const data = await p2Service.updateNhomChucDanh(req.params.id, req.body);
    if (isConfirmationPayload(data)) {
      return res.status(409).json({ success: false, ...data });
    }
    return res.status(200).json({
      success: true,
      message: "Cập nhật nhóm chức danh thành công",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const deleteNhomChucDanh = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    await p2Service.deleteNhomChucDanh(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Xóa nhóm chức danh thành công",
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getAllNhomDanhGiaP2 = async (req: Request, res: Response) => {
  try {
    const data = await p2Service.getAllNhomDanhGiaP2();
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getNhomDanhGiaP2Detail = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const data = await p2Service.getNhomDanhGiaP2Detail(req.params.id);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const createNhomDanhGiaP2 = async (req: Request, res: Response) => {
  try {
    const data = await p2Service.createNhomDanhGiaP2(req.body);
    return res.status(201).json({
      success: true,
      message: "Tao nhom danh gia P2 thanh cong",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const updateNhomDanhGiaP2 = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const data = await p2Service.updateNhomDanhGiaP2(req.params.id, req.body);
    return res.status(200).json({
      success: true,
      message: "Cap nhat nhom danh gia P2 thanh cong",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const deleteNhomDanhGiaP2 = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    await p2Service.deleteNhomDanhGiaP2(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Xoa nhom danh gia P2 thanh cong",
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getAllDanhMucTieuChi = async (req: Request, res: Response) => {
  try {
    const data = await p2Service.getAllDanhMucTieuChi();
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getDanhMucTieuChiDetail = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const data = await p2Service.getDanhMucTieuChiDetail(req.params.id);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const createDanhMucTieuChi = async (req: Request, res: Response) => {
  try {
    const data = await p2Service.createDanhMucTieuChi(req.body);
    return res.status(201).json({
      success: true,
      message: "Tạo tiêu chí năng lực P2 thành công",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const updateDanhMucTieuChi = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const data = await p2Service.updateDanhMucTieuChi(req.params.id, req.body);
    return res.status(200).json({
      success: true,
      message: "Cập nhật tiêu chí năng lực P2 thành công",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const deleteDanhMucTieuChi = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    await p2Service.deleteDanhMucTieuChi(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Xóa tiêu chí năng lực P2 thành công",
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const updateChucVuP2 = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await p2Service.updateChucVuP2(req.params.id, req.body);
    return res.status(200).json({
      success: true,
      message: "Cập nhật thông tin P2 của chức vụ thành công",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getCauHinhTieuChiByChucVu = async (
  req: Request<{ id_chuc_vu: string }>,
  res: Response,
) => {
  try {
    const data = await p2Service.getCauHinhTieuChiByChucVu(
      req.params.id_chuc_vu,
    );
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getCauHinhTieuChiByNhomChucDanh = async (
  req: Request<{ id_nhom_chuc_danh: string }>,
  res: Response,
) => {
  try {
    const data = await p2Service.getCauHinhTieuChiByNhomChucDanh(
      req.params.id_nhom_chuc_danh,
    );
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const replaceCauHinhTieuChiByNhomChucDanh = async (
  req: Request<{ id_nhom_chuc_danh: string }>,
  res: Response,
) => {
  try {
    const data = await p2Service.replaceCauHinhTieuChiByNhomChucDanh(
      req.params.id_nhom_chuc_danh,
      req.body,
    );
    return res.status(200).json({
      success: true,
      message: "Cau hinh tieu chi P2 cho nhom chuc danh thanh cong",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const replaceCauHinhTieuChiByChucVu = async (
  req: Request<{ id_chuc_vu: string }>,
  res: Response,
) => {
  try {
    const data = await p2Service.replaceCauHinhTieuChiByChucVu(
      req.params.id_chuc_vu,
      req.body,
    );
    return res.status(200).json({
      success: true,
      message: "Cấu hình tiêu chí P2 cho chức vụ thành công",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getFormDanhGia = async (
  req: AuthRequest & Request<{ cccd_nv: string }>,
  res: Response,
) => {
  try {
    const data = await p2Service.getFormDanhGia(req.params.cccd_nv, req.user);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getAllPhieu = async (req: AuthRequest, res: Response) => {
  try {
    const data = await p2Service.getAllPhieu(req.query, req.user);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getPhieuDetail = async (req: AuthRequest & Request<{ id: string }>, res: Response) => {
  try {
    const data = await p2Service.getPhieuDetail(req.params.id, req.user);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const createPhieuDanhGia = async (req: AuthRequest, res: Response) => {
  try {
    const data = await p2Service.createPhieuDanhGia(req.body, req.user);
    return res.status(201).json({
      success: true,
      message: "Tạo phiếu đánh giá P2 thành công",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const updatePhieuDanhGia = async (
  req: AuthRequest & Request<{ id: string }>,
  res: Response,
) => {
  try {
    const data = await p2Service.updatePhieuDanhGia(req.params.id, req.body, req.user);
    return res.status(200).json({
      success: true,
      message: "Cập nhật phiếu đánh giá P2 thành công",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const submitPhieu = async (req: AuthRequest & Request<{ id: string }>, res: Response) => {
  try {
    const data = await p2Service.submitPhieu(req.params.id, req.user);
    return res.status(200).json({
      success: true,
      message: "Nộp phiếu đánh giá P2 thành công",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const approvePhieu = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await p2Service.approvePhieu(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Duyệt phiếu đánh giá P2 thành công",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const rejectPhieu = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await p2Service.rejectPhieu(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Từ chối phiếu đánh giá P2 thành công",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

export const p2Controller = {
  getAllKyDanhGia,
  getKyDanhGiaDetail,
  createKyDanhGia,
  softDeleteKyDanhGia,
  getThongBaoDanhGiaChoTruongPhong,
  getAllNhomChucDanh,
  getNhomChucDanhDetail,
  createNhomChucDanh,
  updateNhomChucDanh,
  deleteNhomChucDanh,
  getAllNhomDanhGiaP2,
  getNhomDanhGiaP2Detail,
  createNhomDanhGiaP2,
  updateNhomDanhGiaP2,
  deleteNhomDanhGiaP2,
  getAllDanhMucTieuChi,
  getDanhMucTieuChiDetail,
  createDanhMucTieuChi,
  updateDanhMucTieuChi,
  deleteDanhMucTieuChi,
  updateChucVuP2,
  getCauHinhTieuChiByChucVu,
  getCauHinhTieuChiByNhomChucDanh,
  replaceCauHinhTieuChiByNhomChucDanh,
  replaceCauHinhTieuChiByChucVu,
  getFormDanhGia,
  getAllPhieu,
  getPhieuDetail,
  createPhieuDanhGia,
  updatePhieuDanhGia,
  submitPhieu,
  approvePhieu,
  rejectPhieu,
};

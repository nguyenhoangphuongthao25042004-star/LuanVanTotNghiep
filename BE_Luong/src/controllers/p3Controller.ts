import { Request, Response } from "express";
import { AuthRequest } from "../middlewares/xacthucMiddleware";
import { p3Service } from "../services/p3Service";

const handleError = (res: Response, error: any) => {
  const message = error.message || "Internal Server Error";
  const statusMap: Record<string, { status: number; message: string }> = {
    NOT_FOUND: { status: 404, message: "Khong tim thay du lieu P3" },
    DUPLICATE_ID: { status: 400, message: "Ma da ton tai" },
    DUPLICATE_NAME: { status: 400, message: "Ten da ton tai" },
    P3_KHUNG_REMOVED: { status: 400, message: "P3 khong con dung khung KPI do HR tao; truong phong tao KPI truc tiep cho tung nhan vien" },
    DUPLICATE_KHUNG: { status: 400, message: "Phong ban da co khung KPI P3 trong quy nay" },
    DUPLICATE_GAN_KPI: { status: 400, message: "Nhan vien da duoc gan KPI P3 trong thang nay" },
    PHONG_BAN_NOT_FOUND: { status: 400, message: "Phong ban khong ton tai" },
    KPI_NOT_FOUND: { status: 400, message: "KPI khong ton tai hoac khong ap dung" },
    KHUNG_KPI_NOT_FOUND: { status: 400, message: "Khung KPI khong ton tai hoac khong ap dung" },
    KHUNG_KPI_MONTH_MISMATCH: { status: 400, message: "Thang gan KPI khong thuoc quy cua khung KPI" },
    NHAN_VIEN_NOT_FOUND: { status: 400, message: "Nhan vien khong ton tai" },
    MANAGER_NOT_FOUND: { status: 400, message: "Truong phong khong ton tai" },
    NHOM_CHUC_DANH_NOT_FOUND: { status: 400, message: "Nhom chuc danh khong ton tai" },
    NHAN_VIEN_KHONG_THUOC_PHONG_BAN_KPI: {
      status: 400,
      message: "Nhan vien khong thuoc phong ban cua truong phong",
    },
    KPI_TARGET_INCOMPLETE: { status: 400, message: "Can gan target cho day du KPI cua nhan vien" },
    KPI_WEIGHT_INVALID: { status: 400, message: "Tong trong so KPI phai bang 100" },
    SCORE_INCOMPLETE: { status: 400, message: "Can cham day du KPI cua nhan vien" },
    HE_SO_NOT_FOUND: { status: 400, message: "Khong tim thay he so KPI phu hop voi tong diem" },
    KPI_LOCKED: { status: 400, message: "Bang KPI da nop/duyet/cham nen khong duoc sua" },
    KPI_NOT_EFFECTIVE: { status: 400, message: "Bang KPI chua duoc duyet nen chua co hieu luc de cham" },
    INVALID_STATUS: { status: 400, message: "Trang thai khong hop le cho thao tac nay" },
    P3_MANAGER_SCOPE_DENIED: {
      status: 403,
      message: "Truong phong chi duoc cham KPI nhan vien thuoc phong ban cua minh",
    },
    P3_HR_FINAL_ONLY: {
      status: 403,
      message: "HR chi duoc xem ket qua P3 cuoi cung sau khi Ban Giam Doc da duyet",
    },
    P3_EMPLOYEE_SCOPE_DENIED: {
      status: 403,
      message: "Nhan vien chi duoc xem KPI cua chinh minh",
    },
    P3_KPI_NOT_VISIBLE_TO_EMPLOYEE: {
      status: 403,
      message: "Nhan vien chi duoc xem KPI sau khi Ban Giam Doc da duyet",
    },
    P3_FEEDBACK_OPEN: { status: 400, message: "Con phan hoi KPI cua nhan vien chua xu ly" },
    PHAN_HOI_NOT_FOUND: { status: 404, message: "Khong tim thay phan hoi KPI" },
    NOI_DUNG_REQUIRED: { status: 400, message: "Can nhap noi dung phan hoi" },
    NOT_DELETE: { status: 400, message: "Khong the xoa vi du lieu dang duoc su dung" },
  };

  const mapped = statusMap[message];
  if (mapped) return res.status(mapped.status).json({ success: false, message: mapped.message });
  return res.status(error.code ? 500 : 400).json({ success: false, message });
};

const getAllHeSo = async (req: Request, res: Response) => {
  try {
    const data = await p3Service.getAllHeSo();
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const createHeSo = async (req: Request, res: Response) => {
  try {
    const data = await p3Service.createHeSo(req.body);
    return res.status(201).json({ success: true, message: "Tao he so KPI P3 thanh cong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const updateHeSo = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await p3Service.updateHeSo(req.params.id, req.body);
    return res.status(200).json({ success: true, message: "Cap nhat he so KPI P3 thanh cong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const deleteHeSo = async (req: Request<{ id: string }>, res: Response) => {
  try {
    await p3Service.deleteHeSo(req.params.id);
    return res.status(200).json({ success: true, message: "Xoa he so KPI P3 thanh cong" });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getAllKpi = async (req: Request, res: Response) => {
  try {
    const data = await p3Service.getAllKpi();
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const createKpi = async (req: Request, res: Response) => {
  try {
    const data = await p3Service.createKpi(req.body);
    return res.status(201).json({ success: true, message: "Tao KPI P3 thanh cong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const updateKpi = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await p3Service.updateKpi(req.params.id, req.body);
    return res.status(200).json({ success: true, message: "Cap nhat KPI P3 thanh cong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const deleteKpi = async (req: Request<{ id: string }>, res: Response) => {
  try {
    await p3Service.deleteKpi(req.params.id);
    return res.status(200).json({ success: true, message: "Xoa KPI P3 thanh cong" });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getAllKhung = async (req: Request, res: Response) => {
  try {
    const data = await p3Service.getAllKhung(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getKhungDetail = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await p3Service.getKhungDetail(req.params.id);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getFormGanKpi = async (req: AuthRequest & Request<{ cccd_nv: string }>, res: Response) => {
  try {
    const data = await p3Service.getFormGanKpi(req.params.cccd_nv, req.query, req.user);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const createKhung = async (req: AuthRequest, res: Response) => {
  try {
    const data = await p3Service.createKhung(req.body, req.user);
    return res.status(201).json({ success: true, message: "Tao khung KPI P3 thanh cong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const updateKhung = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await p3Service.updateKhung(req.params.id, req.body);
    return res.status(200).json({ success: true, message: "Cap nhat khung KPI P3 thanh cong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const deleteKhung = async (req: Request<{ id: string }>, res: Response) => {
  try {
    await p3Service.deleteKhung(req.params.id);
    return res.status(200).json({ success: true, message: "Xoa khung KPI P3 thanh cong" });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getAllGanKpi = async (req: AuthRequest, res: Response) => {
  try {
    const data = await p3Service.getAllGanKpi(req.query, req.user);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getGanKpiDetail = async (req: AuthRequest & Request<{ id: string }>, res: Response) => {
  try {
    const data = await p3Service.getGanKpiDetail(req.params.id, req.user);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const createGanKpi = async (req: AuthRequest, res: Response) => {
  try {
    const data = await p3Service.createGanKpi(req.body, req.user);
    return res.status(201).json({ success: true, message: "Gan KPI P3 cho nhan vien thanh cong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const createGanKpiBatch = async (req: AuthRequest, res: Response) => {
  try {
    const data = await p3Service.createGanKpiBatch(req.body, req.user);
    return res.status(201).json({ success: true, message: "Gan KPI P3 theo thang thanh cong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const updateGanKpi = async (req: AuthRequest, res: Response) => {
  try {
    const data = await p3Service.updateGanKpi(String(req.params.id), req.body, req.user);
    return res.status(200).json({ success: true, message: "Cap nhat bang KPI P3 cua nhan vien thanh cong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const submitGanKpi = async (req: AuthRequest & Request<{ id: string }>, res: Response) => {
  try {
    const data = await p3Service.submitGanKpi(req.params.id, req.user);
    return res.status(200).json({ success: true, message: "Nop bang KPI P3 thanh cong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const submitGanKpiBatch = async (req: AuthRequest, res: Response) => {
  try {
    const data = await p3Service.submitGanKpiBatch(req.body, req.user);
    return res.status(200).json({ success: true, message: "Nop bang KPI P3 theo thang thanh cong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const approveGanKpi = async (req: AuthRequest, res: Response) => {
  try {
    const data = await p3Service.approveGanKpi(String(req.params.id), req.user);
    return res.status(200).json({ success: true, message: "Duyet bang KPI P3 thanh cong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const approveGanKpiBatch = async (req: AuthRequest, res: Response) => {
  try {
    const data = await p3Service.approveGanKpiBatch(req.body, req.user);
    return res.status(200).json({ success: true, message: "Duyet bang KPI P3 theo thang thanh cong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const rejectGanKpi = async (req: AuthRequest, res: Response) => {
  try {
    const data = await p3Service.rejectGanKpi(String(req.params.id), req.body, req.user);
    return res.status(200).json({ success: true, message: "Da gui phan hoi KPI P3 cho truong phong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const rejectGanKpiBatch = async (req: AuthRequest, res: Response) => {
  try {
    const data = await p3Service.rejectGanKpiBatch(req.body, req.user);
    return res.status(200).json({ success: true, message: "Da gui phan hoi KPI P3 theo thang cho truong phong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const evaluateGanKpi = async (req: AuthRequest & Request<{ id: string }>, res: Response) => {
  try {
    const data = await p3Service.evaluateGanKpi(req.params.id, req.body, req.user);
    return res.status(200).json({ success: true, message: "Da cham KPI P3 va luu ket qua cho HR xem", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const createEmployeeFeedback = async (req: AuthRequest & Request<{ id: string }>, res: Response) => {
  try {
    const data = await p3Service.createEmployeeFeedback(req.params.id, req.body, req.user);
    return res.status(201).json({ success: true, message: "Da gui phan hoi KPI cho truong phong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const resolveEmployeeFeedback = async (req: AuthRequest & Request<{ id: string }>, res: Response) => {
  try {
    const data = await p3Service.resolveEmployeeFeedback(req.params.id, req.body, req.user);
    return res.status(200).json({ success: true, message: "Da xu ly phan hoi KPI", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const lockDepartmentKpi = async (req: AuthRequest & Request<{ id: string }>, res: Response) => {
  try {
    const data = await p3Service.lockDepartmentKpi(req.params.id, req.user);
    return res.status(200).json({ success: true, message: "Da chot KPI phong ban", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getLichSuNhanVien = async (req: AuthRequest & Request<{ cccd_nv: string }>, res: Response) => {
  try {
    const data = await p3Service.getLichSuNhanVien(req.params.cccd_nv, req.user);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getBaoCaoCuoiThang = async (req: AuthRequest, res: Response) => {
  try {
    const data = await p3Service.getBaoCaoCuoiThang(req.query, req.user);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const updateNhomChucDanhP3 = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await p3Service.updateNhomChucDanhP3(req.params.id, req.body);
    return res.status(200).json({ success: true, message: "Cap nhat luong P3 toi da thanh cong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

export const p3Controller = {
  getAllHeSo,
  createHeSo,
  updateHeSo,
  deleteHeSo,
  getAllKpi,
  createKpi,
  updateKpi,
  deleteKpi,
  getAllKhung,
  getKhungDetail,
  getFormGanKpi,
  createKhung,
  updateKhung,
  deleteKhung,
  getAllGanKpi,
  getGanKpiDetail,
  createGanKpi,
  createGanKpiBatch,
  updateGanKpi,
  submitGanKpi,
  submitGanKpiBatch,
  approveGanKpi,
  approveGanKpiBatch,
  rejectGanKpi,
  rejectGanKpiBatch,
  evaluateGanKpi,
  createEmployeeFeedback,
  resolveEmployeeFeedback,
  lockDepartmentKpi,
  getLichSuNhanVien,
  getBaoCaoCuoiThang,
  updateNhomChucDanhP3,
};

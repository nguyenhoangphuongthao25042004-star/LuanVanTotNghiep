import { Request, Response } from "express";
import { AuthRequest } from "../middlewares/xacthucMiddleware";
import { bangluongService } from "../services/bangluongService";

const errorMap: Record<string, { status: number; message: string }> = {
  DUPLICATE_KY_LUONG: { status: 400, message: "Ky luong thang nay da ton tai" },
  CON_KY_LUONG_CHUA_HOAN_TAT: { status: 400, message: "Phai hoan tat va khoa ky luong dang xu ly truoc khi tao thang moi" },
  KY_LUONG_PHAI_LA_THANG_KE_TIEP: { status: 400, message: "Ky luong moi phai la thang ke tiep ky luong gan nhat" },
  KY_LUONG_NOT_FOUND: { status: 404, message: "Khong tim thay ky luong" },
  KY_LUONG_LOCKED: { status: 400, message: "Ky luong da khoa/cong bo nen chi duoc xem" },
  KY_LUONG_NOT_GENERATED: { status: 400, message: "Ky luong chua o trang thai GENERATED nen chua the gui/khoa" },
  CON_PHAN_HOI_LUONG_CHUA_XU_LY: { status: 400, message: "Con phan hoi phieu luong cua nhan vien chua xu ly" },
  KY_LUONG_KHONG_DUOC_SINH_LAI: { status: 400, message: "Ky luong da gui cho nhan vien nen khong duoc sinh lai" },
  NO_UPDATE_DATA: { status: 400, message: "Khong co du lieu de cap nhat" },
  QUA_HAN_DIEU_CHINH: { status: 400, message: "Da qua han gui yeu cau dieu chinh phieu luong cua ky nay" },
  DIEU_CHINH_KHONG_HOP_LE: { status: 400, message: "So tien dieu chinh tang/giam phai lon hon hoac bang 0" },
  DIEU_CHINH_TAO_LUONG_AM: { status: 400, message: "Dieu chinh nay se lam luong thuc linh bi am, vui long kiem tra lai" },
  PHIEN_BAN_NOT_FOUND: { status: 404, message: "Khong tim thay phien ban phieu luong" },
  PHIEN_BAN_KHONG_CUNG_PHIEU_LUONG: { status: 400, message: "Hai phien ban khong thuoc cung mot phieu luong" },
  CHUA_CAU_HINH_GIAM_TRU_GIA_CANH: { status: 400, message: "Chua cau hinh giam tru gia canh" },
  CHUA_CAU_HINH_BAC_THUE: { status: 400, message: "Chua cau hinh bac thue TNCN" },
  CHUA_CO_BANG_CONG_THANG: { status: 400, message: "Chua co du lieu bang cong thang tu module cham cong" },
  CHUA_CO_KY_CONG_THANG: { status: 400, message: "Chua co ky cong cua thang nay" },
  KY_CONG_CHUA_CHOT: { status: 400, message: "Phai chot ky cong thang truoc khi tao hoac sinh bang luong" },
  BANG_CONG_THANG_CHUA_KHOA: { status: 400, message: "Bang cong thang chua duoc khoa hoan toan" },
  CHUA_CO_TONG_HOP_THU_NHAP: { status: 400, message: "Chua co bang tong hop thuong/phat/phu cap cua thang nay" },
  TONG_HOP_THU_NHAP_CHUA_KHOA: { status: 400, message: "Bang tong hop thuong/phat/phu cap chua duoc khoa" },
  CHUA_CO_BANG_KPI_THANG: { status: 400, message: "Chua co bang KPI da khoa cua thang nay" },
  KHONG_CO_NHAN_VIEN_DE_TINH_LUONG: { status: 400, message: "Khong co nhan vien phu hop de tinh luong" },
  PHIEU_LUONG_NOT_FOUND: { status: 404, message: "Khong tim thay phieu luong" },
  PHIEU_LUONG_NOT_TEMP: { status: 400, message: "Chi duoc phan hoi/xu ly khi phieu luong dang la phieu tam" },
  PHAN_HOI_LUONG_NOT_FOUND: { status: 404, message: "Khong tim thay phan hoi phieu luong" },
  PHAN_HOI_LUONG_DA_XU_LY: { status: 400, message: "Phan hoi phieu luong da duoc xu ly" },
  INVALID_STATUS: { status: 400, message: "Trang thai khong hop le" },
  NOI_DUNG_REQUIRED: { status: 400, message: "Can nhap noi dung phan hoi" },
};

const handleError = (res: Response, error: any) => {
  const mapped = errorMap[error.message];
  if (mapped) return res.status(mapped.status).json({ success: false, message: mapped.message });
  return res.status(400).json({ success: false, message: error.message || "Co loi xay ra" });
};

const getKyLuong = async (req: Request, res: Response) => {
  try {
    const data = await bangluongService.getKyLuong(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const createKyLuong = async (req: AuthRequest, res: Response) => {
  try {
    const data = await bangluongService.createKyLuong(req.body, req.user);
    return res.status(201).json({ success: true, message: "Tao ky luong thanh cong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const updateKyLuong = async (req: AuthRequest & Request<{ id: string }>, res: Response) => {
  try {
    const data = await bangluongService.updateKyLuong(req.params.id, req.body, req.user);
    return res.status(200).json({ success: true, message: "Cap nhat ky luong thanh cong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getKyLuongDetail = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await bangluongService.getKyLuongDetail(req.params.id, req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const generatePayroll = async (req: AuthRequest & Request<{ id: string }>, res: Response) => {
  try {
    const data = await bangluongService.generatePayroll(req.params.id, req.body, req.user);
    return res.status(200).json({ success: true, message: "Da sinh bang luong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const sendTemporaryPayslips = async (req: AuthRequest & Request<{ id: string }>, res: Response) => {
  try {
    const data = await bangluongService.sendTemporaryPayslips(req.params.id, req.user);
    return res.status(200).json({ success: true, message: "Da gui phieu luong tam cho nhan vien", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const lockKyLuong = async (req: AuthRequest & Request<{ id: string }>, res: Response) => {
  try {
    const data = await bangluongService.lockKyLuong(req.params.id, req.user);
    return res.status(200).json({ success: true, message: "Da khoa bang luong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getPhieuLuong = async (req: Request, res: Response) => {
  try {
    const data = await bangluongService.getPhieuLuong(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getMyPhieuLuong = async (req: AuthRequest, res: Response) => {
  try {
    const data = await bangluongService.getMyPhieuLuong(req.user, req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getPayrollFeedback = async (req: Request, res: Response) => {
  try {
    const data = await bangluongService.getPayrollFeedback(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getPayrollFeedbackDetail = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await bangluongService.getPayrollFeedbackDetail(req.params.id);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const createPayrollFeedback = async (req: AuthRequest & Request<{ id: string }>, res: Response) => {
  try {
    const data = await bangluongService.createPayrollFeedback(req.params.id, req.body, req.user);
    return res.status(201).json({ success: true, message: "Da gui phan hoi phieu luong cho HR", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const previewPayrollFeedback = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await bangluongService.previewPayrollAdjustment(req.params.id, req.body);
    return res.status(200).json({ success: true, message: "Xem truoc chenh lech phieu luong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const adjustPayrollFeedback = async (req: AuthRequest & Request<{ id: string }>, res: Response) => {
  try {
    const data = await bangluongService.adjustPayrollFeedback(req.params.id, req.body, req.user);
    return res.status(200).json({ success: true, message: "Da dieu chinh phieu luong tu phan hoi", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const resolvePayrollFeedback = async (req: AuthRequest & Request<{ id: string }>, res: Response) => {
  try {
    const data = await bangluongService.resolvePayrollFeedback(req.params.id, req.body, req.user);
    return res.status(200).json({ success: true, message: "Da xu ly phan hoi phieu luong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getPhienBanList = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await bangluongService.getPhienBanList(req.params.id);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const comparePhienBan = async (req: Request, res: Response) => {
  try {
    const { a, b } = req.query;
    const data = await bangluongService.comparePhienBan(String(a), String(b));
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

export const bangluongController = {
  getKyLuong,
  createKyLuong,
  updateKyLuong,
  getKyLuongDetail,
  generatePayroll,
  sendTemporaryPayslips,
  lockKyLuong,
  getPhieuLuong,
  getMyPhieuLuong,
  getPayrollFeedback,
  getPayrollFeedbackDetail,
  createPayrollFeedback,
  previewPayrollFeedback,
  adjustPayrollFeedback,
  resolvePayrollFeedback,
  getPhienBanList,
  comparePhienBan,
};

import { Request, Response } from "express";
import { AuthRequest } from "../middlewares/xacthucMiddleware";
import { chamcongService } from "../services/chamcongService";

const errorMap: Record<string, { status: number; message: string }> = {
  DUPLICATE_KY_CONG: { status: 400, message: "Ky cong thang nay da ton tai" },
  CON_KY_CONG_DANG_MO: { status: 400, message: "Phai chot ky cong dang mo truoc khi tao thang moi" },
  KY_CONG_PHAI_LA_THANG_KE_TIEP: { status: 400, message: "Ky cong moi phai la thang ke tiep ky cong gan nhat" },
  KY_CONG_NOT_FOUND: { status: 404, message: "Khong tim thay ky cong" },
  KY_CONG_CLOSED: { status: 400, message: "Ky cong da dong nen chi duoc doc du lieu" },
  CHUA_DEN_NGAY_CHOT_CONG: { status: 400, message: "Chua den ngay chot cong da cau hinh" },
  CON_DON_PENDING: { status: 400, message: "Con don bo sung cong, nghi phep hoac OT dang cho duyet" },
  CHUA_CO_BANG_CONG_THANG: { status: 400, message: "Chua co bang cong thang" },
  BANG_CONG_THANG_NOT_FOUND: { status: 404, message: "Khong tim thay bang cong thang cua nhan vien" },
  BANG_CONG_PHONG_BAN_NOT_FOUND: { status: 404, message: "Khong tim thay bang cong cua phong ban" },
  CON_YEU_CAU_BO_SUNG_CONG: { status: 400, message: "Con yeu cau bo sung cong chua hoan tat" },
  CON_DON_CA_NHAN_CHUA_XU_LY: { status: 400, message: "Con don OT, nghi phep hoac bo sung cong ca nhan chua xu ly" },
  CON_DON_PHONG_BAN_CHUA_XU_LY: { status: 400, message: "Con don OT, nghi phep hoac bo sung cong cua phong ban chua xu ly" },
  CON_NHAN_VIEN_CHUA_XAC_NHAN: { status: 400, message: "Con nhan vien chua xac nhan bang cong va chua den han chot" },
  CON_PHONG_BAN_CHUA_XAC_NHAN: { status: 400, message: "Con phong ban chua duoc truong phong xac nhan" },
  VUOT_GIOI_HAN_BO_SUNG_CONG: { status: 400, message: "Nhan vien da vuot gioi han bo sung cong trong thang" },
  DON_OT_NOT_FOUND: { status: 404, message: "Khong tim thay don OT" },
  DUPLICATE_BANG_CHAM_CONG: { status: 400, message: "Bang cham cong thang nay da ton tai" },
  BANG_CHAM_CONG_NOT_FOUND: { status: 404, message: "Khong tim thay bang cham cong" },
  BANG_CHAM_CONG_LOCKED: { status: 400, message: "Bang cham cong da khoa nen khong duoc sua" },
  BANG_CHAM_CONG_NOT_SENT: { status: 400, message: "Bang cham cong chua duoc HR gui" },
  BANG_CHAM_CONG_NOT_MANAGER_LOCKED: { status: 400, message: "Bang cham cong chua duoc truong phong chot" },
  CHAM_CONG_NOT_FOUND: { status: 404, message: "Khong tim thay dong cham cong" },
  CHAM_CONG_LOCKED: { status: 400, message: "Dong cham cong da duoc chot nen khong duoc sua" },
  PHAN_ANH_NOT_FOUND: { status: 404, message: "Khong tim thay phan anh cham cong" },
  PHAN_ANH_LOCKED: { status: 400, message: "Phan anh da duoc xu ly" },
  DUPLICATE_PHAN_ANH: { status: 400, message: "Nhan vien da co phan anh dang cho xu ly" },
  CON_PHAN_ANH_CHUA_XU_LY: { status: 400, message: "Con phan anh cham cong chua xu ly" },
  MANAGER_DEPARTMENT_NOT_FOUND: { status: 400, message: "Khong xac dinh duoc phong ban cua truong phong" },
  FORBIDDEN: { status: 403, message: "Khong co quyen thao tac du lieu nay" },
  LOAI_LOG_INVALID: { status: 400, message: "Loai log cham cong khong hop le" },
  NGAY_CONG_NOT_FOUND: { status: 404, message: "Khong tim thay ngay cong" },
  DON_BO_SUNG_CONG_NOT_FOUND: { status: 404, message: "Khong tim thay don bo sung cong" },
  NO_ADJUSTMENT_DATA: { status: 400, message: "Khong co du lieu dieu chinh cong" },
  CA_LAM_VIEC_NOT_FOUND: { status: 404, message: "Khong tim thay ca lam viec" },
  NHAN_VIEN_NOT_FOUND: { status: 404, message: "Khong tim thay nhan vien" },
};

const handleError = (res: Response, error: any) => {
  const mapped = errorMap[error.message];
  if (mapped) return res.status(mapped.status).json({ success: false, message: mapped.message });
  return res.status(400).json({ success: false, message: error.message || "Co loi xay ra" });
};

const getAllBang = async (req: Request, res: Response) => {
  try {
    const data = await chamcongService.getAllBang(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getBangDetail = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await chamcongService.getBangDetail(req.params.id, req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const createBang = async (req: AuthRequest, res: Response) => {
  try {
    const data = await chamcongService.createBang(req.body, req.user);
    return res.status(201).json({ success: true, message: "Tao ky cong thanh cong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const sendBang = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await chamcongService.sendBang(req.params.id);
    return res.status(200).json({ success: true, message: "Da xu ly lai ngay cong va bang cong thang", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const hrLockBang = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await chamcongService.hrLockBang(req.params.id, (req as AuthRequest).user);
    return res.status(200).json({ success: true, message: "HR da chot ky cong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getMyAttendance = async (req: AuthRequest, res: Response) => {
  try {
    const data = await chamcongService.getMyAttendance(req.user, req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getMyLogs = async (req: AuthRequest, res: Response) => {
  try {
    const data = await chamcongService.getMyLogs(req.user, req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const createLog = async (req: AuthRequest, res: Response) => {
  try {
    const data = await chamcongService.createLog(req.body, req.user);
    return res.status(201).json({ success: true, message: "Da ghi nhan log cham cong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const hrCreateManualLog = async (req: AuthRequest, res: Response) => {
  try {
    const data = await chamcongService.hrCreateManualLog(req.body, req.user);
    return res.status(201).json({ success: true, message: "Da ghi nhan cham cong thu cong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const importLogs = async (req: AuthRequest, res: Response) => {
  try {
    const data = await chamcongService.importLogs(req.body, req.user);
    return res.status(201).json({ success: true, message: "Da import du lieu cham cong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const hrAdjustNgayCongBatch = async (req: AuthRequest, res: Response) => {
  try {
    const data = await chamcongService.hrAdjustNgayCongBatch(req.body, req.user);
    return res.status(200).json({ success: true, message: "Da xu ly dieu chinh cong hang loat", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const createNgoaiLe = async (req: AuthRequest, res: Response) => {
  try {
    const data = await chamcongService.createNgoaiLe(req.body, req.user);
    return res.status(201).json({ success: true, message: "Da gui yeu cau xu ly ngoai le cham cong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const confirmEmployee = async (req: AuthRequest, res: Response) => {
  try {
    const data = await chamcongService.confirmEmployee(String(req.params.id), req.user);
    return res.status(200).json({ success: true, message: "Nhan vien da xac nhan bang cong thang", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getManagerDetails = async (req: AuthRequest, res: Response) => {
  try {
    const data = await chamcongService.getManagerDetails(req.user, req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getManagerNgoaiLe = async (req: AuthRequest, res: Response) => {
  try {
    const data = await chamcongService.getManagerNgoaiLe(req.user, req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const resolveNgoaiLe = async (req: AuthRequest, res: Response) => {
  try {
    const data = await chamcongService.resolveNgoaiLe(String(req.params.id), req.body, req.user);
    return res.status(200).json({ success: true, message: "Da xu ly ngoai le cham cong", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const managerLockDepartment = async (req: AuthRequest, res: Response) => {
  try {
    const data = await chamcongService.managerLockDepartment(String(req.params.id), req.user);
    return res.status(200).json({ success: true, message: "Truong phong da xac nhan bang cong phong ban", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const createOt = async (req: AuthRequest, res: Response) => {
  try {
    const data = await chamcongService.createOt(req.body, req.user);
    return res.status(201).json({ success: true, message: "Da tao don OT", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const resolveOt = async (req: AuthRequest, res: Response) => {
  try {
    const data = await chamcongService.resolveOt(String(req.params.id), req.body, req.user);
    return res.status(200).json({ success: true, message: "Da xu ly don OT", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const xuLyNgayCong = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const tong_ngay_cong = await chamcongService.xuLyNgayCong(req.params.id);
    const bang_cong = await chamcongService.sinhBangCongThang(req.params.id, "DRAFT");
    return res.status(200).json({ success: true, message: "Da xu ly ngay cong", data: { tong_ngay_cong, tong_bang_cong: bang_cong.length } });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getMyDonOt = async (req: AuthRequest, res: Response) => {
  try {
    const data = await chamcongService.getMyDonOt(req.user, req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getMyNgoaiLe = async (req: AuthRequest, res: Response) => {
  try {
    const data = await chamcongService.getMyNgoaiLe(req.user, req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getMyMonthlyAttendance = async (req: AuthRequest, res: Response) => {
  try {
    const data = await chamcongService.getMyMonthlyAttendance(req.user, req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getHrLogs = async (req: Request, res: Response) => {
  try {
    const data = await chamcongService.getHrLogs(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getHrNgayCong = async (req: Request, res: Response) => {
  try {
    const data = await chamcongService.getHrNgayCong(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getHrDonBoSungCong = async (req: Request, res: Response) => {
  try {
    const data = await chamcongService.getHrDonBoSungCong(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getHrDonOt = async (req: Request, res: Response) => {
  try {
    const data = await chamcongService.getHrDonOt(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getCaLamViec = async (req: Request, res: Response) => {
  try {
    const data = await chamcongService.getCaLamViec(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const createCaLamViec = async (req: AuthRequest, res: Response) => {
  try {
    const data = await chamcongService.createCaLamViec(req.body);
    return res.status(201).json({ success: true, message: "Da tao ca lam viec", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const updateCaLamViec = async (req: AuthRequest, res: Response) => {
  try {
    const data = await chamcongService.updateCaLamViec(String(req.params.maCa), req.body);
    return res.status(200).json({ success: true, message: "Da cap nhat ca lam viec", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getManagerDonOt = async (req: AuthRequest, res: Response) => {
  try {
    const data = await chamcongService.getManagerDonOt(req.user, req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getBoardDonOt = async (req: AuthRequest, res: Response) => {
  try {
    const data = await chamcongService.getBoardDonOt(req.user, req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const hrAdjustNgayCong = async (req: AuthRequest, res: Response) => {
  try {
    const data = await chamcongService.hrAdjustNgayCong(String(req.params.id), req.body, req.user);
    return res.status(200).json({ success: true, message: "Da dieu chinh ngay cong va luu lich su", data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getLichSuDieuChinhCong = async (req: Request, res: Response) => {
  try {
    const data = await chamcongService.getLichSuDieuChinhCong(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

export const chamcongController = {
  getAllBang,
  getHrLogs,
  getHrNgayCong,
  getHrDonBoSungCong,
  getHrDonOt,
  getCaLamViec,
  createCaLamViec,
  updateCaLamViec,
  getBangDetail,
  createBang,
  sendBang,
  hrLockBang,
  getMyAttendance,
  getMyMonthlyAttendance,
  getMyLogs,
  createLog,
  hrCreateManualLog,
  importLogs,
  hrAdjustNgayCongBatch,
  createNgoaiLe,
  confirmEmployee,
  getManagerDetails,
  getManagerNgoaiLe,
  getManagerDonOt,
  getBoardDonOt,
  resolveNgoaiLe,
  managerLockDepartment,
  createOt,
  getMyDonOt,
  getMyNgoaiLe,
  resolveOt,
  xuLyNgayCong,
  hrAdjustNgayCong,
  getLichSuDieuChinhCong,
};

import { Request, Response } from "express";
import { AuthRequest } from "../../middlewares/xacthucMiddleware";
import { donnghiphepService } from "../../services/nghi_phep_service/donnghiphepService";

const handleDonNghiPhepError = (res: Response, error: any) => {
  const badRequestErrors = [
    "DUPLICATE_ID",
    "NHAN_VIEN_NOT_FOUND",
    "LOAI_NGHI_PHEP_NOT_FOUND",
    "CHINH_SACH_NGHI_PHEP_NOT_FOUND",
    "DOI_TUONG_NGHI_PHEP_NOT_FOUND",
    "DOI_TUONG_KHONG_THUOC_LOAI_NGHI",
    "DOI_TUONG_THAI_SAN_KHONG_PHU_HOP_GIOI_TINH",
    "NAM_KHONG_DUOC_TAO_NGHI_THAI_SAN_LAO_DONG_NU",
    "HAN_MUC_NGHI_PHEP_NOT_FOUND",
    "KHONG_DU_NGAY_PHEP",
    "DEN_NGAY_REQUIRED",
    "INVALID_DATE_RANGE",
    "VUOT_SO_NGAY_CHINH_SACH",
    "VUOT_SO_LAN_KHAM_THAI",
    "VUOT_SO_NGAY_THAI_LUU",
    "THIEU_LAN_KHAM",
    "THIEU_TUOI_THAI",
    "DON_KHONG_CHO_DUYET",
    "ONLY_PENDING_CAN_CANCEL",
    "UNAUTHENTICATED",
    // BHXH 2024 / BLLĐ 2019 — mở rộng
    "NV_DA_NGHI_VIEC",
    "CHUA_DU_DIEU_KIEN_DUONG_SUC",
    "CHUA_DU_DIEU_KIEN_DUONG_SUC_THAI_SAN",
    "LOAI_LY_DO_KHONG_PH_HOP",
    "LOAI_LY_DO_REQUIRED",
    "ID_NGUOI_LIEN_QUAN_INVALID",
    "DON_NGHI_BI_TRUNG",
    "CHUA_CO_CHINH_SACH_PH_HOP",
    "TRUONG_PHONG_NGHI_PHEP_CAN_GIAM_DOC_DUYET",
    "KY_CONG_CLOSED",
    "LY_DO_TAO_THAY_REQUIRED",
    // Two-step approval / permission scope / half-day / balance adjustment
    "MANAGER_DEPARTMENT_NOT_FOUND",
    "CHI_HR_MOI_DUOC_DUYET_CUOI_CUNG",
    "BUOI_NGHI_KHONG_HOP_LE",
    "NGHI_NUA_NGAY_CHI_AP_DUNG_1_NGAY",
    "NGHI_NUA_NGAY_KHONG_AP_DUNG",
    "DIEU_CHINH_VUOT_QUA_SO_NGAY_CON_LAI",
    "TEP_DINH_KEM_REQUIRED",
    "TEP_DINH_KEM_QUA_DAI",
  ];

  if (error.message === "NOT_FOUND") {
    return res.status(404).json({ success: false, message: "Khong tim thay don nghi phep" });
  }

  if (error.message === "SCOPE_DENIED") {
    return res.status(403).json({
      success: false,
      message: "Ban khong co quyen thao tac tren don nghi phep ngoai phong ban minh",
    });
  }

  if (badRequestErrors.includes(error.message)) {
    return res.status(400).json({ success: false, message: error.message });
  }

  return res.status(500).json({
    success: false,
    message: error.message || "Internal Server Error",
  });
};

const getAll = async (req: AuthRequest, res: Response) => {
  try {
    const data = await donnghiphepService.getAllDonNghiPhep(req.query, req.user);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleDonNghiPhepError(res, error);
  }
};

const getMine = async (req: AuthRequest, res: Response) => {
  try {
    const data = await donnghiphepService.getMyDonNghiPhep(req.user, req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleDonNghiPhepError(res, error);
  }
};

const getMyOptions = async (req: AuthRequest, res: Response) => {
  try {
    const data = await donnghiphepService.getLeaveOptionsForEmployee(
      req.user,
      req.query,
    );
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleDonNghiPhepError(res, error);
  }
};

const getDetail = async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    const data = await donnghiphepService.getMyDonNghiPhepDetail(
      id,
      req.user,
    );
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleDonNghiPhepError(res, error);
  }
};

const getManagementDetail = async (req: AuthRequest & Request<{ id: string }>, res: Response) => {
  try {
    const data = await donnghiphepService.getDonNghiPhepDetail(req.params.id, req.user);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleDonNghiPhepError(res, error);
  }
};

const create = async (req: AuthRequest, res: Response) => {
  try {
    const data = await donnghiphepService.createMyDonNghiPhep(
      req.body,
      req.user,
    );
    return res.status(201).json({
      success: true,
      message: "Tao don nghi phep thanh cong",
      data,
    });
  } catch (error: any) {
    return handleDonNghiPhepError(res, error);
  }
};

const createOnBehalf = async (req: AuthRequest, res: Response) => {
  try {
    const data = await donnghiphepService.createLeaveOnBehalf(req.body, req.user);
    return res.status(201).json({ success: true, message: "HR tao don nghi thay thanh cong", data });
  } catch (error: any) {
    return handleDonNghiPhepError(res, error);
  }
};

const updateAttachment = async (req: AuthRequest & Request<{ id: string }>, res: Response) => {
  try {
    const data = await donnghiphepService.updateMyDonNghiPhepAttachment(
      String(req.params.id),
      req.body,
      req.user,
    );
    return res.status(200).json({
      success: true,
      message: "Bo sung tep dinh kem thanh cong",
      data,
    });
  } catch (error: any) {
    return handleDonNghiPhepError(res, error);
  }
};

const approve = async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    const data = await donnghiphepService.approveDonNghiPhep(
      id,
      { ...req.body, nguoi_duyet: req.user?.cccd || req.body.nguoi_duyet },
      req.user,
    );
    return res.status(200).json({
      success: true,
      message: "Duyet don nghi phep thanh cong",
      data,
    });
  } catch (error: any) {
    return handleDonNghiPhepError(res, error);
  }
};

const reject = async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    const data = await donnghiphepService.rejectDonNghiPhep(
      id,
      { ...req.body, nguoi_duyet: req.user?.cccd || req.body.nguoi_duyet },
      req.user,
    );
    return res.status(200).json({
      success: true,
      message: "Tu choi don nghi phep thanh cong",
      data,
    });
  } catch (error: any) {
    return handleDonNghiPhepError(res, error);
  }
};

const remove = async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    await donnghiphepService.cancelMyDonNghiPhep(id, req.user);
    return res.status(200).json({
      success: true,
      message: "Huy don nghi phep thanh cong",
    });
  } catch (error: any) {
    return handleDonNghiPhepError(res, error);
  }
};

const getHanMuc = async (req: Request, res: Response) => {
  try {
    const data = await donnghiphepService.getHanMucForHr(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleDonNghiPhepError(res, error);
  }
};

const adjustHanMuc = async (req: AuthRequest, res: Response) => {
  try {
    const data = await donnghiphepService.adjustHanMuc(req.body, req.user);
    return res.status(200).json({
      success: true,
      message: "Dieu chinh han muc nghi phep thanh cong",
      data,
    });
  } catch (error: any) {
    return handleDonNghiPhepError(res, error);
  }
};

const getLichSuDieuChinhHanMuc = async (req: Request, res: Response) => {
  try {
    const data = await donnghiphepService.getLichSuDieuChinhHanMuc(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleDonNghiPhepError(res, error);
  }
};

export const donnghiphepController = {
  getAll,
  getMine,
  getMyOptions,
  getDetail,
  getManagementDetail,
  create,
  createOnBehalf,
  updateAttachment,
  approve,
  reject,
  remove,
  getHanMuc,
  adjustHanMuc,
  getLichSuDieuChinhHanMuc,
};

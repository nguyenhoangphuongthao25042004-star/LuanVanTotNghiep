import { Request, Response } from "express";
import { danhgiaService } from "../services/danhgiaService";
import { AuthRequest } from "../middlewares/xacthucMiddleware";

const handleError = (res: Response, error: any) => {
  if (error.message === "NOT_FOUND") {
    return res.status(404).json({
      success: false,
      message: "Khong tim thay du lieu danh gia",
    });
  }

  if (error.message === "NHOM_NOT_FOUND") {
    return res.status(400).json({
      success: false,
      message: "Nhom danh gia khong ton tai",
    });
  }

  if (error.message === "DUPLICATE_ID") {
    return res.status(400).json({
      success: false,
      message: "Ma da ton tai",
    });
  }

  if (error.message === "DUPLICATE_CODE_LEVEL") {
    return res.status(400).json({
      success: false,
      message: "Ma tieu chi va cap do da ton tai",
    });
  }

  if (error.message === "NOT_DELETE") {
    return res.status(400).json({
      success: false,
      message: "Khong the xoa vi du lieu nay dang duoc su dung",
    });
  }

  if (error.message === "NO_CRITERIA") {
    return res.status(400).json({
      success: false,
      message: "Chua co tieu chi danh gia de tinh diem toi da",
    });
  }

  if (error.message === "CONFIG_NOT_FOUND") {
    return res.status(400).json({
      success: false,
      message: "Chua co cau hinh he so hoac cau hinh luong dang ap dung",
    });
  }

  if (error.message === "CHUC_VU_NOT_FOUND") {
    return res.status(400).json({
      success: false,
      message: "Chuc vu khong ton tai",
    });
  }

  if (error.message === "CRITERIA_SELECTION_INVALID") {
    return res.status(400).json({
      success: false,
      message: "Lua chon tieu chi khong hop le",
    });
  }

  if (error.message === "CRITERIA_SELECTION_INCOMPLETE") {
    return res.status(400).json({
      success: false,
      message: "Can chon du moi tieu chi mot cap do",
    });
  }

  if (error.message === "CONFIG_IMMUTABLE") {
    return res.status(400).json({
      success: false,
      message: "Cau hinh da tao khong duoc sua, vui long tao cau hinh moi",
    });
  }

  if (error.message === "P1_EMPTY_ROWS") {
    return res.status(400).json({
      success: false,
      message: "Danh sach luong muc giua P1 khong duoc de trong",
    });
  }

  if (error.message === "P1_DRAFT_NOT_FOUND") {
    return res.status(404).json({
      success: false,
      message: "Khong tim thay bang P1 moi o trang thai Khong ap dung",
    });
  }

  if (error.message === "INVALID_EFFECTIVE_DATE") {
    return res.status(400).json({
      success: false,
      message: "Ngay ap dung khong hop le",
    });
  }

  if (error.message === "INVALID_P1_BAND_MAPPING") {
    return res.status(400).json({
      success: false,
      message: "Mapping bac P1 khong hop le",
    });
  }

  return res.status(500).json({
    success: false,
    message: error.message || "Internal Server Error",
  });
};

const getAllNhom = async (req: Request, res: Response) => {
  try {
    const data = await danhgiaService.getAllNhom();
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getNhomDetail = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await danhgiaService.getNhomDetail(req.params.id);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const createNhom = async (req: Request, res: Response) => {
  try {
    const data = await danhgiaService.createNhom(req.body);
    return res.status(201).json({
      success: true,
      message: "Tao nhom danh gia thanh cong",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const updateNhom = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await danhgiaService.updateNhom(req.params.id, req.body);
    return res.status(200).json({
      success: true,
      message: "Cap nhat nhom danh gia thanh cong",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const deleteNhom = async (req: Request<{ id: string }>, res: Response) => {
  try {
    await danhgiaService.deleteNhom(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Xoa nhom danh gia thanh cong",
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getAllTieuChi = async (req: Request, res: Response) => {
  try {
    const data = await danhgiaService.getAllTieuChi(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getTieuChiDetail = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const data = await danhgiaService.getTieuChiDetail(req.params.id);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const createTieuChi = async (req: Request, res: Response) => {
  try {
    const data = await danhgiaService.createTieuChi(req.body);
    return res.status(201).json({
      success: true,
      message: "Tao tieu chi danh gia thanh cong",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const updateTieuChi = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const data = await danhgiaService.updateTieuChi(req.params.id, req.body);
    return res.status(200).json({
      success: true,
      message: "Cap nhat tieu chi danh gia thanh cong",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const deleteTieuChi = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    await danhgiaService.deleteTieuChi(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Xoa tieu chi danh gia thanh cong",
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getAllCauHinhHeSo = async (req: Request, res: Response) => {
  try {
    const data = await danhgiaService.getAllCauHinhHeSo();
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getCauHinhHeSoDetail = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const data = await danhgiaService.getCauHinhHeSoDetail(req.params.id);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const createCauHinhHeSo = async (req: Request, res: Response) => {
  try {
    const data = await danhgiaService.createCauHinhHeSo(req.body);
    return res.status(201).json({
      success: true,
      message: "Tao cau hinh he so thanh cong",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const updateCauHinhHeSo = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const data = await danhgiaService.updateCauHinhHeSo(req.params.id, req.body);
    return res.status(200).json({
      success: true,
      message: "Cap nhat cau hinh he so thanh cong",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const deleteCauHinhHeSo = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    await danhgiaService.deleteCauHinhHeSo(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Ngung ap dung cau hinh he so thanh cong",
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const recalculateCauHinhHeSoDiemToiDa = async (
  req: Request,
  res: Response,
) => {
  try {
    const data = await (danhgiaService as any).recalculateCauHinhHeSoDiemToiDa();
    return res.status(200).json({
      success: true,
      message: "Tinh lai diem toi da cau hinh he so thanh cong",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getAllCauHinhLuong = async (req: Request, res: Response) => {
  try {
    const data = await danhgiaService.getAllCauHinhLuong();
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getCauHinhLuongDetail = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const data = await danhgiaService.getCauHinhLuongDetail(req.params.id);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const createCauHinhLuong = async (req: Request, res: Response) => {
  try {
    const data = await danhgiaService.createCauHinhLuong(req.body);
    return res.status(201).json({
      success: true,
      message: "Tao cau hinh luong thanh cong",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const updateCauHinhLuong = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const data = await danhgiaService.updateCauHinhLuong(
      req.params.id,
      req.body,
    );
    return res.status(200).json({
      success: true,
      message: "Cap nhat cau hinh luong thanh cong",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const deleteCauHinhLuong = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    await danhgiaService.deleteCauHinhLuong(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Ngung ap dung cau hinh luong thanh cong",
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getBangBacLuongPreview = async (
  req: Request<{ id?: string }>,
  res: Response,
) => {
  try {
    const data = await (danhgiaService as any).getBangBacLuongPreview(req.params.id);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getP1TemplatePositions = async (req: Request, res: Response) => {
  try {
    const data = await (danhgiaService as any).getP1TemplatePositions();
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const previewP1SalaryDraft = async (req: Request, res: Response) => {
  try {
    const data = await (danhgiaService as any).buildP1Preview(req.body);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const createP1SalaryDraft = async (req: Request, res: Response) => {
  try {
    const data = await (danhgiaService as any).createP1SalaryDraft(req.body);
    if (data?.requires_confirmation) {
      return res.status(409).json({ success: false, ...data });
    }
    return res.status(201).json({
      success: true,
      message: "Da tao bang bac luong P1 moi o trang thai Khong ap dung",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const applyP1SalaryDraft = async (req: AuthRequest, res: Response) => {
  try {
    const data = await (danhgiaService as any).applyP1SalaryDraft(req.body, req.user);
    return res.status(200).json({
      success: true,
      message: "Da ap dung luong P1 moi cho cong ty tu ky luong thang tiep theo",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getFormDanhGiaChucVu = async (req: Request, res: Response) => {
  try {
    const data = await (danhgiaService as any).getFormDanhGiaChucVu();
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getAllCvuDanhGia = async (req: Request, res: Response) => {
  try {
    const data = await (danhgiaService as any).getAllCvuDanhGia(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getCvuDanhGiaDetail = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const data = await (danhgiaService as any).getCvuDanhGiaDetail(req.params.id);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const createCvuDanhGia = async (req: Request, res: Response) => {
  try {
    const data = await (danhgiaService as any).createCvuDanhGia(req.body);
    return res.status(201).json({
      success: true,
      message: "Danh gia chuc vu va tao bang luong thanh cong",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const recalculateCvuDanhGia = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const data = await (danhgiaService as any).recalculateCvuDanhGia(
      req.params.id,
    );
    return res.status(200).json({
      success: true,
      message: "Tinh lai danh gia chuc vu thanh cong",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const recalculateAllCvuDanhGia = async (req: Request, res: Response) => {
  try {
    const data = await (danhgiaService as any).recalculateAllCvuDanhGia();
    return res.status(200).json({
      success: true,
      message: "Tinh lai tat ca danh gia chuc vu dang ap dung thanh cong",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const deleteCvuDanhGia = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const data = await (danhgiaService as any).softDeleteCvuDanhGia(
      req.params.id,
    );
    return res.status(200).json({
      success: true,
      message: "Ngung ap dung danh gia chuc vu thanh cong",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

export const danhgiaController = {
  getAllNhom,
  getNhomDetail,
  createNhom,
  updateNhom,
  deleteNhom,
  getAllTieuChi,
  getTieuChiDetail,
  createTieuChi,
  updateTieuChi,
  deleteTieuChi,
  getAllCauHinhHeSo,
  getCauHinhHeSoDetail,
  createCauHinhHeSo,
  updateCauHinhHeSo,
  deleteCauHinhHeSo,
  recalculateCauHinhHeSoDiemToiDa,
  getAllCauHinhLuong,
  getCauHinhLuongDetail,
  createCauHinhLuong,
  updateCauHinhLuong,
  deleteCauHinhLuong,
  getBangBacLuongPreview,
  getP1TemplatePositions,
  previewP1SalaryDraft,
  createP1SalaryDraft,
  applyP1SalaryDraft,
  getFormDanhGiaChucVu,
  getAllCvuDanhGia,
  getCvuDanhGiaDetail,
  createCvuDanhGia,
  recalculateCvuDanhGia,
  recalculateAllCvuDanhGia,
  deleteCvuDanhGia,
};

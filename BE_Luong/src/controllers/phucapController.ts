import { Request, Response } from "express";
import { phucapService } from "../services/phucapService";

const getAllPhuCap = async (req: Request, res: Response) => {
  try {
    const data = await phucapService.getAllPhuCap();
    return res.status(200).json({
      success: true,
      message: "Lấy danh sách phụ cấp thành công",
      data,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const createPhuCap = async (req: Request, res: Response) => {
  try {
    const data = await phucapService.createPhuCap(req.body);
    return res
      .status(201)
      .json({ success: true, message: "Tạo phụ cấp thành công", data });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
const getDetailPhuCap = async (req: Request, res: Response) => {
  try {
    const { id_pc } = req.params;
    const idPc = Array.isArray(id_pc) ? id_pc[0] : id_pc;
    const data = await phucapService.getDetailPhuCap(idPc);
    return res.status(200).json({
      success: true,
      message: "Lấy chi tiết phụ cấp thành công",
      data,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const deletePhuCap = async (req: Request, res: Response) => {
  try {
    const { id_pc } = req.params;
    const idPc = Array.isArray(id_pc) ? id_pc[0] : id_pc;
    const data = await phucapService.deletePhuCap(idPc);
    return res.status(200).json({
      success: true,
      message: "Cap nhat trang thai phu cap thanh cong",
      data,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const updatePhuCap = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const idPc = Array.isArray(id) ? id[0] : id;
    const data = await phucapService.updatePhuCap(idPc, req.body);
    return res
      .status(200)
      .json({ success: true, message: "Cập nhật phụ cấp thành công", data });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const phucapController = {
  getAllPhuCap,
  createPhuCap,
  getDetailPhuCap,
  deletePhuCap,
  updatePhuCap,
};

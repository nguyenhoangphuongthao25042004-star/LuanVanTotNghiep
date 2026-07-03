import { Request, Response } from "express";
import { doituongpcService } from "../services/doituongpcService";
const GetData = async (req: Request, res: Response) => {
  try {
    const data = await doituongpcService.GetData(req.query);
    return res.status(200).json({
      success: true,
      message: "Lấy danh sách đối tượng phụ cấp thành công",
      data,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const GetDataDetail = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = await doituongpcService.GetDataDetail(
      Array.isArray(id) ? id[0] : id,
    );
    return res.status(200).json({
      success: true,
      message: "Lấy chi tiết đối tượng phụ cấp thành công",
      data,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const CreateData = async (req: Request, res: Response) => {
  try {
    const data = await doituongpcService.CreateData(req.body);
    return res.status(201).json({
      success: true,
      message: "Tạo đối tượng phụ cấp thành công",
      data,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const UpdateData = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const { id } = req.params;
    const data = await doituongpcService.UpdateData(id, req.body);
    return res.status(200).json({
      success: true,
      message: "Cập nhật đối tượng phụ cấp thành công",
      data,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const DeleteData = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const { id } = req.params;
    const data = await doituongpcService.DeleteData(id);
    return res.status(200).json({
      success: true,
      message: "Cap nhat trang thai doi tuong phu cap thanh cong",
      data,
    });
  } catch (error: any) {
    if (error.message === "NOT_DELETE") {
      return res.status(400).json({
        success: false,
        message: "Khong the xoa vi doi tuong phu cap nay dang duoc su dung",
      });
    }
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const doituongpcController = {
  GetData,
  GetDataDetail,
  CreateData,
  UpdateData,
  DeleteData,
};

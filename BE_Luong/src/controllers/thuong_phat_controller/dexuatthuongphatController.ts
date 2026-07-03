import { Response } from "express";
import { AuthRequest } from "../../middlewares/xacthucMiddleware";
import { dexuatthuongphatService } from "../../services/thuong_phat_service/dexuatthuongphatService";

const paramId = (req: AuthRequest) => String(req.params.id);

const errorMap: Record<string, { status: number; message: string }> = {
  UNAUTHENTICATED: { status: 401, message: "Ban chua dang nhap" },
  FORBIDDEN: { status: 403, message: "Ban khong co quyen thao tac de xuat nay" },
  PROPOSAL_NOT_FOUND: { status: 404, message: "Khong tim thay de xuat thuong phat" },
  MANAGER_DEPARTMENT_NOT_FOUND: {
    status: 400,
    message: "Khong xac dinh duoc phong ban cua truong phong",
  },
  EMPLOYEE_NOT_FOUND: { status: 400, message: "Nhan vien trong de xuat khong ton tai" },
  EMPLOYEE_NOT_IN_DEPARTMENT: {
    status: 400,
    message: "Chi duoc lap de xuat cho nhan vien thuoc phong ban cua minh",
  },
  MUC_THUONG_PHAT_NOT_FOUND: {
    status: 400,
    message: "Muc thuong phat khong ton tai hoac da ngung ap dung",
  },
  INVALID_STATUS: { status: 400, message: "Trang thai de xuat khong hop le cho thao tac nay" },
  DETAIL_REQUIRED: { status: 400, message: "Can co it nhat mot nhan vien trong de xuat" },
  EMPLOYEE_REQUIRED: { status: 400, message: "Thieu CCCD nhan vien" },
  MUC_THUONG_PHAT_REQUIRED: { status: 400, message: "Thieu muc thuong phat" },
  GIA_TRI_INVALID: { status: 400, message: "Gia tri de xuat khong hop le" },
  TIEU_DE_REQUIRED: { status: 400, message: "Tieu de de xuat la bat buoc" },
  REJECT_REASON_REQUIRED: { status: 400, message: "Can nhap ly do tu choi" },
};

const handleError = (res: Response, error: any) => {
  const mapped = errorMap[error.message];
  if (mapped) {
    return res.status(mapped.status).json({ success: false, message: mapped.message });
  }
  return res.status(500).json({
    success: false,
    message: error.message || "Internal Server Error",
  });
};

const create = async (req: AuthRequest, res: Response) => {
  try {
    const data = await dexuatthuongphatService.createProposal(req.body, req.user);
    return res.status(201).json({
      success: true,
      message: "Tao de xuat thuong phat thanh cong",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getMyDepartment = async (req: AuthRequest, res: Response) => {
  try {
    const data = await dexuatthuongphatService.getMyDepartmentProposals(req.user, req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getAll = async (req: AuthRequest, res: Response) => {
  try {
    const data = await dexuatthuongphatService.getAllProposals(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const getDetail = async (req: AuthRequest, res: Response) => {
  try {
    const data = await dexuatthuongphatService.getProposalDetail(paramId(req));
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const submitToHr = async (req: AuthRequest, res: Response) => {
  try {
    const data = await dexuatthuongphatService.submitToHr(paramId(req), req.user);
    return res.status(200).json({
      success: true,
      message: "Da nop de xuat len HR",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const hrSubmitToDirector = async (req: AuthRequest, res: Response) => {
  try {
    const data = await dexuatthuongphatService.hrSubmitToDirector(paramId(req), req.user);
    return res.status(200).json({
      success: true,
      message: "HR da gui de xuat len ban giam doc",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const hrReject = async (req: AuthRequest, res: Response) => {
  try {
    const data = await dexuatthuongphatService.hrReject(paramId(req), req.body, req.user);
    return res.status(200).json({
      success: true,
      message: "HR da tu choi de xuat",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const directorReject = async (req: AuthRequest, res: Response) => {
  try {
    const data = await dexuatthuongphatService.directorReject(paramId(req), req.body, req.user);
    return res.status(200).json({
      success: true,
      message: "Ban giam doc da tu choi de xuat",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

const directorApproveAndApply = async (req: AuthRequest, res: Response) => {
  try {
    const data = await dexuatthuongphatService.directorApproveAndApply(
      paramId(req),
      req.body,
      req.user,
    );
    return res.status(200).json({
      success: true,
      message: "Ban giam doc da duyet va ap dung thuong phat",
      data,
    });
  } catch (error: any) {
    return handleError(res, error);
  }
};

export const dexuatthuongphatController = {
  create,
  getMyDepartment,
  getAll,
  getDetail,
  submitToHr,
  hrSubmitToDirector,
  hrReject,
  directorReject,
  directorApproveAndApply,
};

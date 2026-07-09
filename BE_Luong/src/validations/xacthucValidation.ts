import { Request, Response, NextFunction } from 'express';

const validateLogin = (req: Request, res: Response, next: NextFunction): void => {
  const data = req.body;
  const errors: string[] = [];

  if (!data.ten_tai_khoan || data.ten_tai_khoan.trim() === "") {
    errors.push("Tên tài khoản không được để trống");
  }

  if (!data.mat_khau || data.mat_khau.trim() === "") {
    errors.push("Mật khẩu không được để trống");
  }

  if (errors.length > 0) {
    res.status(400).json({
      success: false,
      message: "Dữ liệu đầu vào không hợp lệ",
      errors: errors 
    });
    return;
  }

  next();
};

export const xacthucValidation = { validateLogin };
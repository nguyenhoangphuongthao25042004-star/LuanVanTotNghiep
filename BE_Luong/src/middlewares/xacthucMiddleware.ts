import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

// 1. Mở rộng interface Request của Express để có thể gắn thêm thuộc tính 'user'
export interface AuthRequest extends Request {
  user?: any; // Chứa thông tin payload từ Token: id_nhan_vien, ten_tai_khoan, role...
}

const verifyToken = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Truy cập bị từ chối. Không tìm thấy token xác thực." });
    return;
  }

  const token = authHeader.split(" ")[1];

  try {
    const secret = process.env.JWT_SECRET || "secret";
    const decoded = jwt.verify(token, secret);
    req.user = decoded;
    next();
  } catch (error: any) {
    if (error.name === "TokenExpiredError") {
      res.status(401).json({ error: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại." });
    } else {
      res.status(401).json({ error: "Token không hợp lệ hoặc đã bị can thiệp." });
    }
  }
};


const normalizeRole = (value: any) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");

const canonicalRole = (value: any) => {
  const raw = String(value || "").trim().toLowerCase();
  const normalized = normalizeRole(raw);

  if (
    normalized.includes("nhan vien") ||
    normalized === "emp" ||
    normalized === "employee" ||
    raw.includes("nhĂ¢n") ||
    raw.includes("nhÃ¢n") ||
    raw.includes("nhĂƒÂ¢n")
  ) {
    return "employee";
  }

  if (
    normalized.includes("truong phong") ||
    normalized === "manager" ||
    raw.includes("trÆ°") ||
    raw.includes("trĂ†") ||
    raw.includes("trưởng phòng")
  ) {
    return "manager";
  }

  if (
    normalized.includes("giam doc") ||
    normalized === "director" ||
    normalized === "board" ||
    raw.includes("giĂ¡m") ||
    raw.includes("giÃ¡m") ||
    raw.includes("giĂƒÂ¡m")
  ) {
    return "director";
  }

  return normalized;
};

const authorizeRole = (...roles: string[]) => {
  return ( req: AuthRequest, res: Response, next: NextFunction ): void => {
    if (!req.user) {
      res.status(401).json({ error: "Bạn chưa đăng nhập."});
      return;
    }

    const userRole = canonicalRole(req.user.role);
    const allowedRoles = roles.map(canonicalRole);
    if (!allowedRoles.includes(userRole)) {
      res.status(403).json({error: "Bạn không có quyền truy cập chức năng này."});
      return;
    }
    next();
  };
};


export { verifyToken, authorizeRole };

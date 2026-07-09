import { Request, Response } from "express";
import { dashboardService } from "../services/dashboardService";

const getSummary = async (req: Request, res: Response) => {
  try {
    const data = await dashboardService.getSummary(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Internal Server Error",
    });
  }
};

export const dashboardController = {
  getSummary,
};

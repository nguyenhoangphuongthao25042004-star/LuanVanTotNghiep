import API from "./api";

const getPhuCapReport = () => API.get("/hr/phu-cap");

const getKhauTruReport = (params?: { thang?: number; nam?: number }) =>
  API.get("/hr/khau-tru", { params });

const getNgayNghiLeReport = (params?: { nam?: number }) =>
  API.get("/hr/ngay-nghi-le", { params });

const getNghiPhepNamReport = (params?: { nam?: number }) =>
  API.get("/hr/nghi-phep-nam", { params });

const getThuongPhatReport = (params?: {
  thang?: number;
  nam?: number;
  loai?: "THUONG" | "PHAT";
}) => API.get("/hr/thuong-phat", { params });

export {
  getPhuCapReport,
  getKhauTruReport,
  getNgayNghiLeReport,
  getNghiPhepNamReport,
  getThuongPhatReport,
};

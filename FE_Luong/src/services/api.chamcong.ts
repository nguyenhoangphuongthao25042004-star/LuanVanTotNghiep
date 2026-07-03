import API from "./api";

const listKyCong = (params?: any) => API.get("/cham-cong/ky-cong", { params });
const getKyCongDetail = (id: string, params?: any) => API.get(`/cham-cong/ky-cong/${id}`, { params });
const createKyCong = (payload: any) => API.post("/cham-cong/ky-cong", payload);
const processKyCong = (id: string) => API.post(`/cham-cong/ky-cong/${id}/xu-ly-ngay-cong`);
const closeKyCong = (id: string) => API.post(`/cham-cong/ky-cong/${id}/chot`);

const getHrLogs = (params?: any) => API.get("/cham-cong/logs", { params });
const getHrNgayCong = (params?: any) => API.get("/cham-cong/ngay-cong", { params });
const getHrDonBoSungCong = (params?: any) => API.get("/cham-cong/don-bo-sung-cong", { params });
const getHrDonOt = (params?: any) => API.get("/cham-cong/don-ot", { params });
const getWorkShifts = (params?: any) => API.get("/cham-cong/cau-hinh/ca-lam-viec", { params });
const createWorkShift = (payload: any) => API.post("/cham-cong/cau-hinh/ca-lam-viec", payload);
const updateWorkShift = (maCa: string, payload: any) => API.put(`/cham-cong/cau-hinh/ca-lam-viec/${maCa}`, payload);
const adjustNgayCong = (id: string, payload: any) => API.patch(`/cham-cong/ngay-cong/${id}/dieu-chinh`, payload);
const getAdjustmentHistory = (params?: any) => API.get("/cham-cong/lich-su-dieu-chinh", { params });

const getMyAttendance = (params?: any) => API.get("/cham-cong/nhan-vien/me", { params });
const getMyMonthlyAttendance = (params?: any) => API.get("/cham-cong/nhan-vien/bang-cong", { params });
const getMyLogs = (params?: any) => API.get("/cham-cong/nhan-vien/logs", { params });
const createLog = (payload: any) => API.post("/cham-cong/nhan-vien/logs", payload);
const createNgoaiLe = (payload: any) => API.post("/cham-cong/nhan-vien/don-bo-sung-cong", payload);
const createOt = (payload: any) => API.post("/cham-cong/nhan-vien/don-ot", payload);
const getMyDonOt = (params?: any) => API.get("/cham-cong/nhan-vien/don-ot", { params });
const getOtConfigs = () => API.get("/cau-hinh-ot");
const confirmEmployee = (id: string) => API.post(`/cham-cong/nhan-vien/bang-cong/${id}/xac-nhan`);

const getManagerAttendance = (params?: any) => API.get("/cham-cong/truong-phong/bang-cong", { params });
const getManagerDisputes = (params?: any) => API.get("/cham-cong/truong-phong/phan-anh", { params });
const getManagerNgoaiLe = (params?: any) => API.get("/cham-cong/truong-phong/ngoai-le", { params });
const getManagerDonOt = (params?: any) => API.get("/cham-cong/truong-phong/don-ot", { params });
const getBoardDonOt = (params?: any) => API.get("/cham-cong/ban-giam-doc/don-ot", { params });
const resolveNgoaiLe = (id: string, payload: any) => API.post(`/cham-cong/truong-phong/don-bo-sung-cong/${id}/xu-ly`, payload);
const resolveDispute = (id: string, payload: any) => API.post(`/cham-cong/truong-phong/phan-anh/${id}/xu-ly`, payload);
const resolveOt = (id: string, payload: any) => API.post(`/cham-cong/truong-phong/don-ot/${id}/xu-ly`, payload);
const boardResolveOt = (id: string, payload: any) => API.post(`/cham-cong/ban-giam-doc/don-ot/${id}/xu-ly`, payload);
const managerConfirmDepartment = (id: string) => API.post(`/cham-cong/truong-phong/ky-cong/${id}/xac-nhan`);

export const AttendanceAPI = {
  listKyCong,
  getKyCongDetail,
  createKyCong,
  processKyCong,
  closeKyCong,
  getHrLogs,
  getHrNgayCong,
  getHrDonBoSungCong,
  getHrDonOt,
  getWorkShifts,
  createWorkShift,
  updateWorkShift,
  adjustNgayCong,
  getAdjustmentHistory,
  getMyAttendance,
  getMyMonthlyAttendance,
  getMyLogs,
  createLog,
  createNgoaiLe,
  createOt,
  getMyDonOt,
  getOtConfigs,
  confirmEmployee,
  getManagerAttendance,
  getManagerDisputes,
  getManagerNgoaiLe,
  getManagerDonOt,
  getBoardDonOt,
  resolveNgoaiLe,
  resolveDispute,
  resolveOt,
  boardResolveOt,
  managerConfirmDepartment,
};

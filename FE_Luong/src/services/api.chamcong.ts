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
const adjustNgayCongBatch = (items: any[]) =>
  API.patch("/cham-cong/ngay-cong/dieu-chinh-hang-loat", { items });
const getAdjustmentHistory = (params?: any) => API.get("/cham-cong/lich-su-dieu-chinh", { params });
const createManualLog = (payload: any) => API.post("/cham-cong/hr/logs/thu-cong", payload);
const importLogs = (items: any[]) => API.post("/cham-cong/hr/logs/import", { items });

const getMyAttendance = (params?: any) => API.get("/cham-cong/nhan-vien/me", { params });
const getMyMonthlyAttendance = (params?: any) => API.get("/cham-cong/nhan-vien/bang-cong", { params });
const getMyLogs = (params?: any) => API.get("/cham-cong/nhan-vien/logs", { params });
const createLog = (payload: any) => API.post("/cham-cong/nhan-vien/logs", payload);
const createNgoaiLe = (payload: any) => API.post("/cham-cong/nhan-vien/don-bo-sung-cong", payload);
const getMyNgoaiLe = (params?: any) => API.get("/cham-cong/nhan-vien/don-bo-sung-cong", { params });
const createOt = (payload: any) => API.post("/cham-cong/nhan-vien/don-ot", payload);
const getMyDonOt = (params?: any) => API.get("/cham-cong/nhan-vien/don-ot", { params });
const getOtConfigs = () => API.get("/cau-hinh-ot");
const confirmEmployee = (id: string) => API.post(`/cham-cong/nhan-vien/bang-cong/${id}/xac-nhan`);

// Route thật là /truong-phong/chi-tiet (trả về { id_pb, bang_cong_thang, ngay_cong }) —
// trước đây gọi nhầm "/truong-phong/bang-cong", route đó không tồn tại (404), khiến trang
// chấm công phòng ban của Trưởng phòng luôn báo lỗi không tải được dữ liệu.
const getManagerAttendance = (params?: any) => API.get("/cham-cong/truong-phong/chi-tiet", { params });
// Route thật là /truong-phong/don-bo-sung-cong (đã xác nhận đọc trực tiếp chamcongRoutes.ts) —
// trước đây gọi nhầm "/ngoai-le", route đó không tồn tại (404).
const getManagerNgoaiLe = (params?: any) => API.get("/cham-cong/truong-phong/don-bo-sung-cong", { params });
const getManagerDonOt = (params?: any) => API.get("/cham-cong/truong-phong/don-ot", { params });
const getBoardDonOt = (params?: any) => API.get("/cham-cong/ban-giam-doc/don-ot", { params });
const resolveNgoaiLe = (id: string, payload: any) => API.post(`/cham-cong/truong-phong/don-bo-sung-cong/${id}/xu-ly`, payload);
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
  adjustNgayCongBatch,
  getAdjustmentHistory,
  createManualLog,
  importLogs,
  getMyAttendance,
  getMyMonthlyAttendance,
  getMyLogs,
  createLog,
  createNgoaiLe,
  getMyNgoaiLe,
  createOt,
  getMyDonOt,
  getOtConfigs,
  confirmEmployee,
  getManagerAttendance,
  getManagerNgoaiLe,
  getManagerDonOt,
  getBoardDonOt,
  resolveNgoaiLe,
  resolveOt,
  boardResolveOt,
  managerConfirmDepartment,
};

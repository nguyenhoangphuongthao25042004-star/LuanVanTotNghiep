// Centralized backend error-code → Vietnamese message map for the Payroll
// domain, mirroring src/utils/leaveErrorMap.ts. Sourced verbatim from
// bangluongController.ts's errorMap.
export const payrollErrorMap: Record<string, string> = {
  DUPLICATE_KY_LUONG: "Kỳ lương cho tháng này đã tồn tại.",
  CON_KY_LUONG_CHUA_HOAN_TAT: "Còn kỳ lương trước chưa hoàn tất (chưa khóa), không thể tạo kỳ mới.",
  KY_LUONG_PHAI_LA_THANG_KE_TIEP: "Kỳ lương mới phải là tháng kế tiếp của kỳ gần nhất.",
  KY_LUONG_LOCKED: "Kỳ lương đã khóa, không thể chỉnh sửa.",
  KY_LUONG_NOT_GENERATED: "Kỳ lương chưa được sinh bảng lương.",
  CON_PHAN_HOI_LUONG_CHUA_XU_LY: "Còn phản hồi phiếu lương chưa được xử lý.",
  KY_LUONG_KHONG_DUOC_SINH_LAI: "Kỳ lương ở trạng thái này không thể sinh lại bảng lương.",
  QUA_HAN_DIEU_CHINH: "Đã quá hạn điều chỉnh phiếu lương của kỳ này.",
  DIEU_CHINH_KHONG_HOP_LE: "Số tiền điều chỉnh tăng/giảm phải lớn hơn hoặc bằng 0.",
  PHIEN_BAN_NOT_FOUND: "Không tìm thấy phiên bản phiếu lương.",
  PHIEN_BAN_KHONG_CUNG_PHIEU_LUONG: "Chỉ có thể so sánh các phiên bản của cùng một phiếu lương.",
  CHUA_CAU_HINH_GIAM_TRU_GIA_CANH: "Chưa cấu hình mức giảm trừ gia cảnh.",
  CHUA_CAU_HINH_BAC_THUE: "Chưa cấu hình bậc thuế thu nhập cá nhân.",
  CHUA_CO_BANG_CONG_THANG: "Chưa có bảng công tháng cho kỳ này.",
  CHUA_CO_KY_CONG_THANG: "Chưa có kỳ công cho tháng này — cần tạo và chốt kỳ công trước.",
  KY_CONG_CHUA_CHOT: "Kỳ công của tháng này chưa được chốt.",
  BANG_CONG_THANG_CHUA_KHOA: "Bảng công tháng chưa được khóa, không thể tạo kỳ lương.",
  CHUA_CO_TONG_HOP_THU_NHAP: "Chưa có tổng hợp thu nhập cho tháng này.",
  TONG_HOP_THU_NHAP_CHUA_KHOA: "Tổng hợp thu nhập của tháng này chưa được khóa.",
  CHUA_CO_BANG_KPI_THANG: "Chưa có bảng KPI (P3) cho tháng này.",
  KHONG_CO_NHAN_VIEN_DE_TINH_LUONG: "Không có nhân viên hợp lệ để tính lương.",
  PHIEU_LUONG_NOT_FOUND: "Không tìm thấy phiếu lương.",
  PHIEU_LUONG_NOT_TEMP: "Phiếu lương không còn ở trạng thái tạm để điều chỉnh.",
  PHAN_HOI_LUONG_NOT_FOUND: "Không tìm thấy phản hồi phiếu lương.",
  PHAN_HOI_LUONG_DA_XU_LY: "Phản hồi này đã được xử lý trước đó.",
  INVALID_STATUS: "Trạng thái không hợp lệ.",
  NOI_DUNG_REQUIRED: "Vui lòng nhập nội dung phản hồi.",
  KY_LUONG_NOT_FOUND: "Không tìm thấy kỳ lương.",
};

export const getPayrollErrorMessage = (error: any, fallback: string) => {
  const code = error?.response?.data?.message;
  if (code && payrollErrorMap[code]) return payrollErrorMap[code];
  return error?.response?.data?.message || error?.response?.data?.error || fallback;
};

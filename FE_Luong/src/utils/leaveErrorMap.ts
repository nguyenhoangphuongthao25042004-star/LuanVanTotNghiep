// Centralized backend error-code → Vietnamese message map for the Leave domain.
// Originated in employee/nghiphep.tsx (request composition), extended with the
// approval/adjustment-side codes so the HR consolidated page shows the same
// friendly messages instead of raw codes.
export const leaveErrorMap: Record<string, string> = {
  DUPLICATE_ID: "Mã đơn nghỉ phép đã tồn tại.",
  NHAN_VIEN_NOT_FOUND: "Không tìm thấy thông tin nhân viên.",
  LOAI_NGHI_PHEP_NOT_FOUND: "Loại nghỉ phép không tồn tại hoặc đã bị khóa.",
  CHINH_SACH_NGHI_PHEP_NOT_FOUND: "Chưa cấu hình chính sách nghỉ phép cho năm nay.",
  DOI_TUONG_NGHI_PHEP_NOT_FOUND: "Không tìm thấy đối tượng nghỉ phép.",
  DOI_TUONG_KHONG_THUOC_LOAI_NGHI: "Đối tượng không khớp với loại nghỉ phép.",
  DOI_TUONG_THAI_SAN_KHONG_PHU_HOP_GIOI_TINH: "Đối tượng nghỉ thai sản không phù hợp với giới tính.",
  NAM_KHONG_DUOC_TAO_NGHI_THAI_SAN_LAO_DONG_NU:
    "Nhân viên nam không thể tạo đơn nghỉ thai sản dành cho lao động nữ.",
  HAN_MUC_NGHI_PHEP_NOT_FOUND: "Không tìm thấy hạn mức nghỉ phép của nhân viên.",
  KHONG_DU_NGAY_PHEP: "Số ngày phép còn lại không đủ.",
  DEN_NGAY_REQUIRED: "Vui lòng chọn ngày kết thúc nghỉ.",
  INVALID_DATE_RANGE: "Khoảng thời gian nghỉ không hợp lệ.",
  VUOT_SO_NGAY_CHINH_SACH: "Số ngày nghỉ vượt quá giới hạn của chính sách/quy định.",
  VUOT_SO_LAN_KHAM_THAI: "Vượt quá số lần khám thai tối đa trong năm (5 lần).",
  VUOT_SO_NGAY_THAI_LUU: "Vượt quá số ngày nghỉ thai lưu tối đa theo quy định.",
  THIEU_LAN_KHAM: "Vui lòng điền lần khám thai.",
  THIEU_TUOI_THAI: "Vui lòng điền tuổi thai.",
  DON_NGHI_BI_TRUNG: "Khoảng thời gian nghỉ bị trùng với một đơn khác đang chờ duyệt hoặc đã duyệt.",
  NV_DA_NGHI_VIEC: "Nhân viên đã nghỉ việc, không thể tạo đơn.",
  CHUA_DU_DIEU_KIEN_DUONG_SUC:
    "Chưa đủ điều kiện dưỡng sức (yêu cầu từ 30 ngày nghỉ ốm đau được duyệt trong năm).",
  CHUA_DU_DIEU_KIEN_DUONG_SUC_THAI_SAN:
    "Chưa đủ điều kiện dưỡng sức sau thai sản (phải tạo đơn trong vòng 30 ngày kể từ ngày kết thúc nghỉ thai sản đã duyệt).",
  LOAI_LY_DO_KHONG_PH_HOP: "Lý do nghỉ chi tiết không hợp lệ.",
  LOAI_LY_DO_REQUIRED: "Vui lòng chọn lý do chi tiết.",
  ID_NGUOI_LIEN_QUAN_INVALID: "Mã định danh người liên quan không hợp lệ (yêu cầu 12 ký tự số).",
  CHUA_CO_CHINH_SACH_PH_HOP: "Không tìm thấy chính sách nghỉ phép phù hợp cho trường hợp này.",
  BUOI_NGHI_KHONG_HOP_LE: "Buổi nghỉ không hợp lệ.",
  NGHI_NUA_NGAY_CHI_AP_DUNG_1_NGAY: "Nghỉ nửa ngày chỉ áp dụng cho đơn 1 ngày.",
  NGHI_NUA_NGAY_KHONG_AP_DUNG: "Loại nghỉ này không áp dụng nghỉ nửa ngày.",
  DON_KHONG_CHO_DUYET: "Đơn không ở trạng thái chờ duyệt.",
  CHI_HR_MOI_DUOC_DUYET_CUOI_CUNG: "Chỉ HR/Admin mới được duyệt bước cuối cùng của đơn này.",
  TRUONG_PHONG_NGHI_PHEP_CAN_GIAM_DOC_DUYET:
    "Đơn của trưởng phòng cần HR/Ban giám đốc duyệt, trưởng phòng khác không thể duyệt.",
  SCOPE_DENIED: "Bạn không có quyền thao tác trên đơn của phòng ban khác.",
  MANAGER_DEPARTMENT_NOT_FOUND: "Không xác định được phòng ban của trưởng phòng.",
  ONLY_PENDING_CAN_CANCEL: "Chỉ có thể hủy đơn đang chờ duyệt.",
  LY_DO_TAO_THAY_REQUIRED: "Vui lòng nhập lý do khi tạo đơn thay cho nhân viên.",
  KY_CONG_CLOSED: "Kỳ công của khoảng thời gian này đã chốt, không thể thao tác.",
  DIEU_CHINH_VUOT_QUA_SO_NGAY_CON_LAI: "Điều chỉnh khiến số ngày còn lại bị âm, vui lòng kiểm tra lại.",
};

export const getLeaveErrorMessage = (error: any, fallback: string) => {
  const code = error?.response?.data?.message;
  if (code && leaveErrorMap[code]) return leaveErrorMap[code];
  return error?.response?.data?.message || error?.response?.data?.error || fallback;
};

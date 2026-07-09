# Backend Gap Report — Attendance / Chấm công (Phase 5)

Ghi nhận trong quá trình refactor Frontend Attendance. Backend đang đóng băng (không sửa).

## 1. Không có API để nhân viên xem danh sách đơn giải trình của chính mình
`don_bo_sung_cong` chỉ có `POST /cham-cong/nhan-vien/don-bo-sung-cong` (tạo) — không có
`GET` liệt kê theo `cccd_nv`. Tín hiệu duy nhất suy ra được là
`bang_cong_thang.xac_nhan_nhan_vien` chuyển sang `"CO_YEU_CAU_BO_SUNG"` khi đang có đơn chờ xử
lý cho tháng đó (và trở lại `"CHO_XAC_NHAN"` nếu bị từ chối) — không phải danh sách từng đơn
kèm trạng thái riêng (Chờ duyệt/Đã duyệt/Từ chối) như gợi ý bố cục ban đầu.
**Ảnh hưởng**: Tab "Giải trình" của nhân viên hiển thị đúng dữ liệu có thật — các ngày
`THIEU_CHECK_IN`/`THIEU_CHECK_OUT` trong tháng cần xử lý (từ `GET /nhan-vien/me`) + trạng thái
xác nhận tổng của tháng — kèm `Alert` nêu rõ không có danh sách đơn chi tiết, không tự dựng dữ
liệu giả.
**Đề xuất**: bổ sung `GET /cham-cong/nhan-vien/don-bo-sung-cong` (tự scope theo user).

## 2. `resolveNgoaiLe` (duyệt/từ chối) không kiểm tra phạm vi phòng ban phía server
`GET /truong-phong/don-bo-sung-cong` (danh sách) có lọc đúng theo phòng ban của trưởng phòng
(`getManagerDepartment`), nhưng `POST /truong-phong/don-bo-sung-cong/:id/xu-ly` (hành động)
không kiểm tra lại — nếu biết `id` của phòng ban khác, request vẫn được xử lý.
**Ảnh hưởng**: Frontend chỉ cho phép thao tác trên các `id` lấy được từ danh sách đã lọc đúng
(không cho nhập tay id), giảm thiểu rủi ro dù không loại bỏ hoàn toàn được lỗ hổng phía server.
**Đề xuất**: thêm kiểm tra phòng ban trong `resolveNgoaiLe` giống `managerLockDepartment`.

## 3. `hrAdjustNgayCong` không kiểm tra `don_bo_sung_cong` đang ở trạng thái `APPROVED`
`PATCH /cham-cong/ngay-cong/:id/dieu-chinh` (áp dụng đơn vào ngày công) chấp nhận
`id_don_bo_sung_cong` ở bất kỳ trạng thái nào (kể cả `PENDING`/`REJECTED`) mà không chặn.
**Ảnh hưởng**: Frontend (`AttendanceAdjustmentTab.tsx`, đã có sẵn từ trước) tiếp tục là nơi
duy nhất gate hành động này — chỉ hiện nút "Áp dụng" khi đơn đã `APPROVED`.
**Đề xuất**: thêm kiểm tra trạng thái trong `hrAdjustNgayCong`.

## 4. Endpoint sai/đã xoá trong FE (đã sửa trong đợt refactor này)
- `AttendanceAPI.getManagerNgoaiLe` gọi nhầm `GET /cham-cong/truong-phong/ngoai-le` — route
  không tồn tại (404). Route thật là `GET /cham-cong/truong-phong/don-bo-sung-cong`. Đã sửa.
- `getManagerDisputes`/`resolveDispute` ("phản ánh chấm công") gọi
  `/cham-cong/truong-phong/phan-anh` — không route, không service, không model ở backend (tàn
  dư thiết kế cũ, `chamcongValidation.validatePhanAnh`/error codes liên quan cũng không được
  gắn vào bất kỳ route nào). Đã xoá khỏi `api.chamcong.ts`.

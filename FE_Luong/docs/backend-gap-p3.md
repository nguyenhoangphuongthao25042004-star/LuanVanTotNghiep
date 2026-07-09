# Backend Gap Report — P3 KPI & Đánh giá hiệu suất (Phase 4)

Ghi nhận trong quá trình refactor Frontend P3. Backend đang đóng băng (không sửa). Các gap
dưới đây được né bằng cách tính toán/tổng hợp phía Frontend từ dữ liệu thật hoặc yêu cầu người
dùng tự chọn (không đoán/không hardcode/không mock).

## 1. Không có endpoint tự sinh danh sách nhân viên theo phòng ban cho KPI
Khác với P1 (`bảng bậc`) và P2 (`generate-employee-list`), module P3 không có bước "hệ thống
tự lấy nhân viên trong phòng ban" ở backend. `POST /p3/gan-kpi/batch` yêu cầu FE tự truyền
mảng `nhan_vien[]` (cccd cụ thể).
**Ảnh hưởng**: Frontend tự dựng danh sách qua `GET /phong-ban/:id/nhan-vien` (endpoint có sẵn,
dùng lại từ Phase 3) rồi truyền cccd vào body `batch`.
**Đề xuất**: BE có thể bổ sung 1 endpoint "roster theo phòng ban" chuyên cho P3 nếu muốn giảm
số lần gọi API phía FE.

## 2. Không có cách xác định ai là Trưởng phòng của 1 phòng ban qua API
`POST /p3/gan-kpi/batch` bắt buộc `cccd_truong_phong` trong body. Backend tự xác định "trưởng
phòng thật" dựa trên `tai_khoan.vai_tro.ten_vai_tro` (canonical `truong_phong`), nhưng
**không có endpoint nào cho phép Frontend đọc field này theo phòng ban** —
`GET /phong-ban/:id/nhan-vien` chỉ trả `cccd, ho_ten, gioi_tinh, sdt, email, chuc_vu` (tên
chức vụ), không có `vai_tro`/role. Chỉ `GET /nhan-vien/me/home` (chính chủ tự xem) mới có
field `role`.
**Ảnh hưởng**: Wizard tạo KPI bắt buộc HR **tự chọn thủ công** ai là Trưởng phòng phụ trách
trong danh sách nhân viên của phòng ban đó, kèm cảnh báo rõ ràng trên UI — hệ thống không thể
tự xác minh, nếu chọn sai người, người được gán sẽ không thao tác được ở bước Đánh giá
(`P3_MANAGER_SCOPE_DENIED` khi họ cố xử lý một `gan_kpi_p3` không thuộc quyền).
**Đề xuất**: bổ sung `role`/`vai_tro` vào response của `GET /phong-ban/:id/nhan-vien`, hoặc
một endpoint riêng "trưởng phòng theo phòng ban".

## 3. Không thể quản lý "Nhóm chức danh" (nhom_chuc_danh) — quyết định lương P3 tối đa
Chỉ có `PUT /p3/nhom-chuc-danh/:id/luong-p3` (admin) để **cập nhật** lương P3 tối đa của một
nhóm đã biết trước `id` — **không có endpoint liệt kê, tạo, hay xoá** `nhom_chuc_danh`.
`GET /chuc-vu` cũng không trả `id_nhom_chuc_danh` (bị `chucVuMapper.mapPosList` lọc bỏ, cùng
dạng gap đã ghi nhận ở Phase 3 với `luong_p2_toi_da`).
**Ảnh hưởng**: Không thể xây màn hình "Lương P3 theo nhóm chức danh" cho Admin. Tab "Nhóm chức
danh" cũ trong `thietlapp3.tsx` gọi `P2API.listJobGroups/createJobGroup` tới
`/p2/nhom-chuc-danh*` — route này đã bị xoá khỏi backend từ Phase 3, nên tab đó đã chết hoàn
toàn từ trước, không riêng gì gap này. Đã xoá tab, không thay bằng dữ liệu giả.
**Đề xuất**: bổ sung `GET/POST/DELETE /api/p3/nhom-chuc-danh` và trả `id_nhom_chuc_danh` trong
`GET /chuc-vu`.

## 4. Không có lịch sử duyệt/từ chối nhiều vòng
`gan_kpi_p3.phan_hoi_giam_doc` chỉ là 1 field text, bị ghi đè mỗi lần Giám đốc "Yêu cầu chỉnh
sửa" và xoá về null khi Duyệt. Không có bảng lịch sử riêng lộ qua API (có audit trail nội bộ
nhưng không expose qua `/api/p3/*`).
**Ảnh hưởng**: Frontend chỉ hiển thị được lý do từ chối **gần nhất**, không dựng được timeline
nhiều vòng chỉnh sửa (giống gap đã ghi nhận ở P2 với `khung_nang_luc`/kỳ đánh giá).
**Đề xuất**: expose audit trail hoặc thêm bảng lịch sử chuyên biệt qua API nếu cần timeline.

## 5. `src/services/api.p3.ts` có hàm gọi route đã không tồn tại
`lockDepartment = (id) => API.post(\`/p3/gan-kpi/${id}/chot-phong-ban\`)` — route
`chot-phong-ban` không có trong `p3Routes.ts`. Đây là tàn dư của mô hình trạng thái cũ
(`DEPARTMENT_LOCKED`) không còn được service gán. Đã xoá khỏi `api.p3.ts` và toàn bộ UI dùng
nó (`manager/p3danhgia.tsx` cũ) trong đợt refactor này.

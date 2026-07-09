# Backend Gap Report — P2 Đánh giá năng lực (Phase 3)

Ghi nhận trong quá trình refactor Frontend P2. Backend đang đóng băng (không sửa), các gap
dưới đây được né bằng cách tính toán/tổng hợp phía Frontend từ dữ liệu thật, hiển thị trạng
thái phù hợp — không hardcode, không mock.

## 1. Không có API liệt kê `danh_muc_tieu_chi`
Tiêu chí đánh giá chỉ tồn tại dưới dạng seed data, không có `GET` listing endpoint. Chỉ lộ ra
gián tiếp qua `chi_tiet` của `GET /khung-nang-luc` và `GET /evaluation-templates` (các tiêu
chí đã từng được dùng). Admin không thể tạo tiêu chí mới hay xem toàn bộ danh mục qua API.
**Ảnh hưởng**: form tạo Mẫu đánh giá / Khung năng lực chỉ gợi ý được các tiêu chí đã từng
dùng trước đó (tổng hợp từ 2 endpoint trên), có ghi chú rõ trên UI. Nếu danh mục trống (lần
đầu dùng hệ thống), form sẽ chặn tạo mới và yêu cầu bổ sung tiêu chí qua đường khác (trực tiếp
DB/seed).
**Đề xuất**: bổ sung `GET /api/danh-muc-tieu-chi`.

## 2. `createKy` không kiểm tra mapping khung năng lực
Chỉ `POST /evaluation-periods/:id/generate-employee-list` mới validate và ném
`KHUNG_NANG_LUC_MISSING` — tức là sau khi kỳ đã được tạo (trạng thái DRAFT). Yêu cầu nghiệp vụ
"kiểm tra trước, không cho tạo kỳ nếu thiếu" không được backend hỗ trợ tại thời điểm tạo.
**Ảnh hưởng**: Frontend (wizard tạo kỳ) tự tính toán mapping bằng cách đối chiếu nhân viên
đang hoạt động trong từng phòng ban (`GET /phong-ban/:id/nhan-vien`) với `GET /khung-nang-luc`
trước khi cho phép gọi `POST /evaluation-periods`.
**Đề xuất**: thêm endpoint kiểm tra completeness hoặc validate ngay trong `createKy`.

## 3. Không có field `ngày đóng nhân viên` / `ngày đóng trưởng phòng`
`ky_danh_gia_nang_luc` không có 2 field này trong schema. Deadline theo từng vai trò không thể
lưu/enforce ở backend.
**Ảnh hưởng**: Frontend không thu thập 2 field này (tránh giả lập dữ liệu vô nghĩa). Deadline
thực tế dựa vào thao tác Đóng kỳ (`/close`) thủ công của HR — áp dụng chung, không tách theo
vai trò.
**Đề xuất**: bổ sung 2 cột ngày trên `ky_danh_gia_nang_luc` nếu cần enforce theo đúng nghiệp vụ.

## 4. `GET /api/chuc-vu` và `/:id` không trả `luong_p2_toi_da`
`chucVuMapper.mapPosList` lọc bỏ field này dù có thật trong DB và ghi được qua
`POST /create-pos` / `PUT /update-pos/:id`.
**Ảnh hưởng**: màn hình Admin sửa "Mức P2 tối đa theo chức vụ" không đọc lại được giá trị hiện
tại từ danh sách — chỉ thấy giá trị vừa nhập ngay sau khi tự cập nhật.
**Đề xuất**: thêm `luong_p2_toi_da` vào `mapPosList`/`mapPosDetail`.

## 5. `GET /phong-ban/:id/nhan-vien` chỉ trả tên chức vụ, không có `id_chuc_vu`
`phongBanMapper.mapEmployeeListByDept` chỉ trả `chuc_vu` (tên).
**Ảnh hưởng**: Frontend phải tự đối chiếu tên chức vụ với `GET /chuc-vu` để suy ra
`id_chuc_vu` khi tính danh sách phòng ban+chức vụ cần khung năng lực trong wizard tạo kỳ.
**Đề xuất**: trả thêm `id_chuc_vu` trong response.

## 6. Toàn bộ `/p2/*` (client `src/services/api.p2.ts`) đã chết
Route `p2Routes` đã bị xoá khỏi backend (`index.ts` không còn mount), nhưng file FE vẫn còn
nhiều hàm gọi tới các path này. Hai hàm (`listCriteria`, `listPositions`) vẫn đang được 2 trang
mới (`TemplateCreatePage.tsx`, `PeriodFormModal.tsx`) sử dụng → lỗi 404 runtime. Đã xoá các
hàm gọi API P2 cũ khỏi `api.p2.ts` trong đợt refactor này; chỉ còn giữ lại 2 hàm
(`listManagerNotifications`, `listJobGroups`*) phục vụ tính năng khác (Dashboard quản lý,
Thiết lập P3) không thuộc phạm vi P2 — các hàm này **vẫn gọi route đã chết**, nằm ngoài phạm
vi Phase 3, cần xử lý riêng khi đụng tới các tính năng đó.

## 7. Các hàm cũ trong `api.danhgia.ts` gọi route đã xoá
`getNhom*/createNhom/updateNhom/deleteNhom`, `getTieuChi*/createTieuChi/updateTieuChi/deleteTieuChi`,
`getCauHinhHeSo*`, `getFormDanhGiaChucVu` gọi `/danh-gia/nhom`, `/danh-gia/tieu-chi`,
`/danh-gia/cau-hinh-he-so`, `/danh-gia/hr/form-danh-gia-chuc-vu` — không còn tồn tại trong
`danhgiaRoutes.ts` hiện tại. Đã xoá khỏi FE trong đợt refactor này cùng các trang phụ thuộc
(đều đã mồ côi route/menu từ trước).

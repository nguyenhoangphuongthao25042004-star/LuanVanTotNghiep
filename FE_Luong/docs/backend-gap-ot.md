# Backend Gap Report — OT / Làm thêm giờ (Phase 6)

Ghi nhận trong quá trình refactor Frontend OT. Backend đang đóng băng (không sửa). Đã đọc trực
tiếp `otService.ts`, `chamcongShared.ts`, `chamcongValidation.ts`, `cauhinhotService.ts`,
`cauhinhotValidation.ts`, `bangluongService.ts`, `schema.prisma` trước khi kết luận.

## 1. Không có trạng thái "Nháp" và "Đã tính lương" ở cấp đơn OT
`don_ot.trang_thai` chỉ có 3 giá trị thật sự được service gán: `PENDING` (khi tạo) →
`APPROVED`/`REJECTED` (khi Trưởng phòng/Giám đốc xử lý). Không có bước "lưu nháp" — mọi đơn
tạo ra đều `PENDING` ngay. Không có field/trạng thái "Đã tính lương" ở `don_ot` — Payroll
không đọc trực tiếp `don_ot`, mà đọc giờ OT đã tổng hợp từ `bang_cong_thang` (chỉ khả dụng sau
khi kỳ công được HR chốt `CLOSED` và bảng công `LOCKED`).
**Ảnh hưởng**: Tab "Theo dõi trạng thái" của nhân viên hiển thị đúng 3 trạng thái thật
(Chờ duyệt/Đã duyệt/Từ chối). Không tự thêm "Nháp"/"Đã tính lương" như 2 trạng thái riêng của
đơn — nếu cần biết giờ OT đã được tính vào lương hay chưa, phải suy ra từ trạng thái kỳ công
(`ky_cong.trang_thai`), không phải từ đơn OT.
**Đề xuất**: nếu nghiệp vụ thực sự cần theo dõi "OT nào đã vào lương kỳ nào", cần bổ sung liên
kết `id_ky_cong` → trạng thái kỳ công expose qua API đơn OT (thực ra `don_ot.id_ky_cong` đã có
sẵn, chỉ cần FE tự đối chiếu với `GET /cham-cong/ky-cong` — không cần đổi BE).

## 2. `don_ot.so_gio_thuc_te` là field chết, luôn = 0
Không có bất kỳ service nào (`createOt`, `resolveOt`, `updateDonOt`, hay bất kỳ hàm nào trong
`otService.ts`/`chamcongRepository.ts`) từng ghi giá trị khác 0 vào field này. "Giờ OT thực
tế" thật sự được đối chiếu tự động với log chấm công và lưu ở `ngay_cong.so_gio_ot_thuc_te` /
`bang_cong_thang.so_gio_ot_thuc_te` (khác bảng, khác cơ chế — theo ngày công, không theo từng
đơn OT).
**Ảnh hưởng**: đã bỏ cột "Giờ thực tế" từng hiển thị `so_gio_thuc_te` của `don_ot` ở trang HR
(`hr/ot.tsx`) vì luôn hiển thị 0, gây hiểu nhầm là dữ liệu thật.
**Đề xuất**: xoá field chết này khỏi schema, hoặc thật sự đối chiếu và ghi giá trị vào đó nếu
nghiệp vụ cần xem giờ thực tế theo từng đơn OT riêng lẻ.

## 3. `resolveOt` không kiểm tra lại trạng thái hiện tại trước khi xử lý
Cả route Trưởng phòng (`POST /truong-phong/don-ot/:id/xu-ly`) và Giám đốc
(`POST /ban-giam-doc/don-ot/:id/xu-ly`) dùng chung hàm `resolveOt` — hàm này không có guard
"chỉ xử lý khi đang PENDING". Một đơn đã `APPROVED`/`REJECTED` vẫn có thể bị gọi lại API xử lý
và ghi đè kết quả.
**Ảnh hưởng**: Frontend tự khoá nút Duyệt/Từ chối ngay khi `trang_thai !== "PENDING"` ở mọi
màn hình xử lý đơn (đã áp dụng nhất quán ở trang Trưởng phòng và Giám đốc).
**Đề xuất**: thêm guard trạng thái trong `resolveOt`, tương tự cách `evaluateGanKpi`
(module P3) đã làm đúng.

## 4. Dọn dẹp liên quan (đã xử lý trong đợt refactor này)
- `loai_ot` không phải trường do người dùng chọn — bị `classifyOtLoai` tự phân loại theo ngày
  đăng ký (`NGAY_THUONG`/`NGAY_NGHI`/`NGAY_LE`, gửi lên từ client sẽ bị bỏ qua). Đã bỏ Select
  "Loại OT" khỏi form đăng ký, thay bằng preview tự tính theo đúng quy tắc (cuối tuần/ngày
  thường) để nhân viên biết trước, không cho chọn sai kỳ vọng.
- `resolveOt` chấp nhận `trang_thai` bất kỳ giá trị nào khác `"APPROVED"/"RESOLVED"` sẽ bị coi
  là `REJECTED` — không có lỗi rõ ràng cho giá trị sai. Đã chuẩn hoá toàn bộ FE chỉ gửi đúng
  `"APPROVED"`/`"REJECTED"` (bỏ giá trị `"RESOLVED"` từng dùng ở trang Trưởng phòng).
- `src/services/api.baocaonhansu.ts` có hàm `getOTReport` gọi `GET /hr/ot` — route này không
  tồn tại ở backend và không có nơi nào trong FE gọi hàm này. Đã xoá.

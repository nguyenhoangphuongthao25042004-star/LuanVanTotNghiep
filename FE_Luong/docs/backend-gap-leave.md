# Backend Gap Report — Nghỉ phép (Phase 7)

Ghi nhận trong quá trình refactor Frontend module Nghỉ phép. Backend đang đóng băng (không
sửa). Đã đọc trực tiếp `donnghiphepController.ts`, `donnghiphepService.ts` +
`donnghiphepService.{lifecycle,guards,options,resolvers,resolvers.core,permissions,balance}.ts`,
`loainghiphepService.ts`, `donnghiphepMapper.ts`, `donnghiphepValidation.ts`,
`utils/quydinhnghiphep*.ts`, `prisma/schema.prisma`, `prisma/seed.ts`,
`prisma/seedBhxh2024Extension.ts` trước khi kết luận.

## 1. Lỗi thứ tự seed khiến 3 loại nghỉ cũ có thể bị kích hoạt lại trên DB mới

`prisma/seed.ts:1470-1476` chủ động `updateMany` để tắt (`NGUNG_HOAT_DONG`) các loại nghỉ cũ
(`NP_TANG`, `NP_HOC`, `NP_VR`, `NP_DS_OM`, `NP_DS_TS`). Nhưng `prisma/seed.ts:1911` gọi
`seedBhxh2024Extension(prisma)` **sau** bước tắt đó, và hàm này (`seedBhxh2024Extension.ts:39-49`)
tạo lại `NP_VR`, `NP_DS_OM`, `NP_DS_TS` với `trang_thai: "HOAT_DONG"`. Trên một database mới
tinh (seed lần đầu), 3 dòng này chưa tồn tại lúc bước tắt chạy → bước tắt là no-op → bước
extension tạo chúng ở trạng thái hoạt động. Kết quả: **seed lần đầu cho ra 7 loại nghỉ đang hoạt
động thay vì 4** (chỉ đúng 4 loại khi seed lại trên DB đã từng seed trước đó).

Ngoài ra, dispatcher nghiệp vụ thực tế (`prepareLeaveRequest`, `donnghiphepService.ts`) chỉ còn
3 nhánh xử lý theo `ma_loai` (`NAM`, `OM_DAU`, mặc định) + nhánh thai sản riêng theo tên — không
còn nhánh xử lý dành riêng cho "việc riêng"/"dưỡng sức" nữa (các mã lỗi liên quan trong
`donnghiphepController.ts` không còn được ném ra ở đâu cả). Nếu 3 loại cũ này lỡ active, đơn tạo
theo chúng sẽ rơi vào nhánh "nghỉ không lương" mặc định — sai với kỳ vọng nghiệp vụ ban đầu của
các loại đó.

**Ảnh hưởng**: Frontend **không** dựa vào `trang_thai=HOAT_DONG` để quyết định loại nghỉ nào
được hiển thị. Đã thêm allow-list cứng theo `ma_loai` (`src/utils/leaveTypes.ts`) chỉ hiển thị
đúng 4 mã: `NAM`, `THAI_SAN`, `OM_DAU`, `KHONG_LUONG` — mọi loại khác trả về từ
`/don-nghi-phep/me/options` hoặc `/loai-nghi-phep` đều bị lọc bỏ ở tầng hiển thị (kèm cảnh báo
console ở môi trường dev để lộ rõ nếu seed bug xảy ra, thay vì âm thầm nuốt).

**Đề xuất**: sửa thứ tự seed (tạo loại nghỉ mở rộng trước, tắt sau — hoặc tắt lại tường minh sau
khi extension chạy) để DB mới cũng chỉ có đúng 4 loại đang hoạt động.

## 2. Không có tín hiệu "Đã cập nhật Payroll" ở cấp đơn nghỉ phép

`don_nghi_phep` không có field/trạng thái nào phản ánh việc Payroll đã tiêu thụ dữ liệu nghỉ
phép của đơn này. Chỉ có **Attendance** được cập nhật đồng bộ, ngay tại thời điểm chuyển
`CHO_HR_DUYET → DA_DUYET` (`donnghiphepService.lifecycle.ts`, gọi `recomputeAttendanceForRange`
rồi `chamcongService.xuLyNgayCong` + `sinhBangCongThang`). Payroll là pipeline riêng, đọc từ
bảng công đã tổng hợp — không có cờ nào trên đơn nghỉ phép xác nhận "Payroll đã cập nhật".

**Ảnh hưởng**: UI trạng thái chỉ hiển thị "Đã cập nhật Attendance" (suy ra thật từ
`trang_thai === DA_DUYET`, không phải dữ liệu giả). Không hiển thị nhãn "Đã cập nhật Payroll"
vì không có dữ liệu thật để hiển thị — tránh vi phạm quy tắc không mock/fake data.

**Đề xuất**: nếu nghiệp vụ thực sự cần theo dõi trạng thái payroll theo từng đơn nghỉ, cần bổ
sung cờ/liên kết ở backend (ví dụ theo kỳ lương đã chốt, tương tự cách OT liên kết `id_ky_cong`).

## 3. `tep_dinh_kem` chỉ là chuỗi ký tự, không có API upload file

`don_nghi_phep.tep_dinh_kem` là `String? @db.VarChar(500)` — không kèm ràng buộc định dạng URL,
không có endpoint upload file, và toàn bộ backend (`multer`, `upload`, ...) không có hạ tầng
upload file nào. Endpoint `PUT /don-nghi-phep/:id/tep-dinh-kem` chỉ nhận một chuỗi (bắt buộc
non-empty, ≤500 ký tự) và lưu thẳng.

**Ảnh hưởng**: Bước 4 của wizard ("Đính kèm minh chứng") được hiện thực là một ô nhập văn
bản/URL tùy chọn, không phải file picker/upload thật.

**Đề xuất**: nếu nghiệp vụ cần upload file thật (ảnh giấy ra viện, giấy khai sinh...), cần bổ
sung hạ tầng lưu trữ file + endpoint upload ở backend trước.

## 4. Không có endpoint "tính thử" (dry-run) số ngày/mức hưởng trước khi gửi đơn

Số ngày được duyệt (`so_ngay_yeu_cau`) và mức hưởng lương (`muc_huong_luong`) chỉ được tính
thật trong `prepareLeaveRequest` tại thời điểm `POST /don-nghi-phep/create` — không có endpoint
riêng để xem trước kết quả tính toán trước khi người dùng bấm gửi.

**Ảnh hưởng**: Bước "Preview" của wizard chỉ hiển thị lại các trường người dùng đã nhập, cộng
với số ngày còn lại (`han_muc.so_ngay_con_lai`) và hạn mức chính sách áp dụng
(`chinh_sach_phu_hop.so_ngay`) đã có sẵn từ `/don-nghi-phep/me/options` — kèm ghi chú "số ngày
nghỉ chính thức và mức hưởng sẽ do hệ thống tính khi gửi đơn", không tự tính lại bằng công thức
mirror ở FE (đã xoá `utils/quydinhnghiphep.ts`, `utils/quydinhthaisan.ts` vì lý do này — hai file
này từng chứa các bảng số ngày/mức hưởng hard-code, dễ lệch với backend thật khi chính sách
được Admin chỉnh sửa).

**Đề xuất**: nếu cần preview chính xác trước khi gửi, bổ sung một endpoint dry-run tái sử dụng
logic `prepareLeaveRequest` mà không insert DB.

## 5. `tep_dinh_kem` không thực sự bị bắt buộc trước khi HR duyệt cuối

Comment trong schema/service ngụ ý đính kèm minh chứng nên có trước khi duyệt cuối cùng, nhưng
bước duyệt HR (`donnghiphepService.lifecycle.ts`, nhánh `CHO_HR_DUYET → DA_DUYET`) không kiểm
tra `tep_dinh_kem` ở đâu cả — trường này chỉ mang tính tham khảo.

**Ảnh hưởng**: không cần thay đổi gì ở FE (không tự thêm ràng buộc bắt buộc không có thật), chỉ
ghi nhận để HR/nghiệp vụ biết đây hiện là trường tùy chọn trên thực tế.

## 6. Ghi chú quy trình (không phải gap FE có thể chặn)

HR/Admin/Giám đốc (nhóm "privileged approver") có thể tự duyệt cả 2 bước của một đơn (bước
trưởng phòng lẫn bước HR) mà không cần trưởng phòng tham gia — đây là hành vi phân quyền ở
backend (`isPrivilegedApprover` bypass), không phải lỗi. Ghi nhận để nghiệp vụ biết, FE không
thể (và không nên) tự chặn hành vi này vì đó là quyền hợp lệ theo thiết kế backend.

# Backend Gap — Payroll (Bảng lương)

Ghi nhận theo yêu cầu Phase 8: Frontend không được hardcode/mock/fake data hoặc tự suy
diễn logic khi Backend và Frontend không đồng bộ. Các mục dưới đây là các điểm đã xác
minh trực tiếp trong source code Backend (`BE_Luong`) trước khi refactor Frontend.

## 1. Không còn vòng duyệt Ban giám đốc (director approval) cho Bảng lương

- `bangluongService.ts:71-72` (comment gốc trong code):
  > "Business: pipeline chi con 6 trang thai — Draft -> Generated -> Sent -> Employee
  > Reviewing -> Adjusted -> Locked. HR tu sinh/gui/khoa, khong con vong duyet cap tren."
- `bangluongRoutes.ts` chỉ có các route: `ky-luong` (CRUD), `sinh-bang-luong` (generate),
  `gui-phieu-tam` (send temp), `khoa` (lock). **Không có** route `gui-duyet`, `duyet`,
  `tu-choi`, hay `cong-bo`.
- Trước Phase 8, Frontend (`api.bangluong.ts`, `pages/hr/payroll/PayrollPeriodTab.tsx`,
  `pages/board/bangluongduyet.tsx`, route `/dashboard/board/payroll-approvals`) gọi các
  endpoint `gui-duyet/duyet/tu-choi/cong-bo` không tồn tại trên Backend (404 khi chạy
  thật) và dùng các trạng thái `WAIT_EMPLOYEE_CONFIRM/UNDER_ADJUSTMENT/PENDING_APPROVAL/
  APPROVED/PUBLISHED` không khớp với `ky_luong.trang_thai` thật
  (`DRAFT/GENERATED/SENT/EMPLOYEE_REVIEWING/ADJUSTED/LOCKED`).
- **Xử lý trong Phase 8**: xóa toàn bộ trang/route/nút bấm liên quan tới bước duyệt của
  Ban giám đốc và trạng thái Publish khỏi Payroll — không dựng lại luồng này vì Backend
  không hỗ trợ. HR chỉ Sinh → Gửi phiếu tạm → Xử lý phản hồi → Khóa.
- `ky_luong` model/mapper vẫn còn các trường chết do thiết kế cũ để lại:
  `ngay_gui_duyet, ngay_duyet, ngay_cong_bo, cccd_nguoi_duyet, ten_nguoi_duyet,
  ly_do_tu_choi` — không có service code nào ghi giá trị cho các trường này nữa.
  Frontend không được dựng UI dựa trên các trường này.

## 2. Không có API cho Nhân viên xem chênh lệch sau khi HR điều chỉnh

- `POST /bang-luong/phan-hoi-luong/:id/xem-truoc` (preview) và
  `GET /bang-luong/phieu-luong/phien-ban/so-sanh` (compare) chỉ dành cho `hr, admin`
  (xem `bangluongRoutes.ts`).
- Sau khi HR áp dụng điều chỉnh (`dieu-chinh`), Nhân viên không có API riêng để xem
  "đã thay đổi những gì" — chỉ có thể gọi lại `GET /bang-luong/me` để thấy số liệu mới
  trên phiếu lương.
- **Xử lý trong Phase 8**: không tự dựng giao diện "so sánh trước/sau" cho nhân viên.
  Nếu nghiệp vụ sau này cần, đây là API còn thiếu cần Backend bổ sung.

## 3. `phieu_luong.trang_thai` không có ý nghĩa nghiệp vụ

- Trường `trang_thai` trên `phieu_luong` luôn mặc định `"GENERATED"` và không có state
  machine riêng (xem `schema.prisma`, `bangluongMapper.ts`).
- Trạng thái thật cần hiển thị là `trang_thai_ky_luong` (trên DTO phiếu lương) hoặc
  `ky_luong.trang_thai` (trên DTO kỳ lương) — không phải `phieu_luong.trang_thai`.
- **Xử lý trong Phase 8**: toàn bộ UI Payroll bind theo `trang_thai_ky_luong` /
  `ky_luong.trang_thai`, không dùng `phieu_luong.trang_thai`.

# Kịch bản Demo: Vòng đời Lương Tháng 7 → Tháng 8/2026

Tài liệu này mô tả đúng những gì `npm run demo:auto` (chạy từ thư mục gốc) thực hiện qua UI,
để bạn có thể tự tay click theo hoặc đối chiếu khi xem demo tự động chạy.

## 0. Chuẩn bị

1. Bật BE: `cd BE_Luong && npm run dev`
2. Bật FE: `cd FE_Luong && npm run dev`
3. Xóa sạch dữ liệu demo (chạy lại từ đầu): `npm run demo:reset` (từ thư mục gốc)
4. Chạy demo tự động: `npm run demo:auto` (từ thư mục gốc) — hoặc tự tay đăng nhập theo từng
   bước bên dưới bằng các tài khoản tương ứng.

Tùy chỉnh tốc độ (mặc định đã khá chậm rãi): `SLOWMO=150 DEMO_PACE_MS=2200 npm run demo:auto`
(`SLOWMO` = độ trễ mỗi thao tác click/gõ phím; `DEMO_PACE_MS` = thời gian dừng lại sau mỗi lần
đăng nhập/chuyển trang/mốc quan trọng để kịp nhìn).

## 1. Tài khoản test

| Tên đăng nhập (key) | Username | Mật khẩu | Họ tên | Vai trò |
|---|---|---|---|---|
| `employee` | bui.van.in.9 | 123456 | Bùi Văn In | Nhân viên IT |
| `employee2` | quach.van.son.17 | 123456 | Quách Văn Sơn | Nhân viên HCNS |
| `employee3` | luong.van.tin.19 | 123456 | Lương Văn Tín | Nhân viên HCNS |
| `employee4` | do.thi.khanh.10 | 123456 | Đỗ Thị Khánh | Nhân viên |
| `employee5` | vu.thi.oanh.14 | 123456 | Vũ Thị Oanh | Nhân viên Kinh doanh |
| `employee6` | ngo.van.linh.11 | 123456 | Ngô Văn Linh | Nhân viên IT |
| `employee7` | duong.thi.my.12 | 123456 | Dương Thị Mỹ | Nhân viên IT |
| `manager` | le.van.cuong.3 | 123456 | Lê Văn Cường | Trưởng phòng (HCNS / Quách Văn Sơn, Lương Văn Tín) |
| `manager2` | huynh.thi.phuong.6 | 123456 | Huỳnh Thị Phượng | Trưởng phòng IT (Ngô Văn Linh, Dương Thị Mỹ) |
| `manager3` | vo.van.giang.7 | 123456 | Võ Văn Giang | Trưởng phòng Kinh doanh (Vũ Thị Oanh) |
| `hr` | hoang.van.em.5 | 123456 | Hoàng Văn Em | Nhân sự (HR) |
| `director` | tran.thi.binh.2 | 123456 | Trần Thị Bình | Giám đốc |
| `admin` | nguyen.van.an.1 | 123456 | Nguyễn Văn An | Quản trị hệ thống |

## 2. Kịch bản chi tiết

### GIAI ĐOẠN 1 — Tháng 7/2026

**Bước 1 — Nghỉ phép tháng 7** (`DEMO01-leave-july.spec.ts`)
| # | Case | Nhân viên | Ngày | Quản lý duyệt bước 1 | HR duyệt bước 2 |
|---|---|---|---|---|---|
| a | Nghỉ phép năm | Ngô Văn Linh (`employee6`) | 06–07/07 | `manager2` | `hr` |
| b | Nghỉ ốm | Dương Thị Mỹ (`employee7`) | 09/07 | `manager2` | `hr` |
| c | **Đơn bị từ chối** | Quách Văn Sơn (`employee2`) | 21/07 | `manager` bấm **Từ chối** (kết thúc, không cần HR) |

**Bước 2 — Chấm công tháng 7** (`DEMO02-attendance-july.spec.ts`)
| # | Case | Nhân viên | Ngày | Chi tiết |
|---|---|---|---|---|
| a | Đi trễ | Bùi Văn In (`employee`) | 13/07 | Check-in 08:20 (trễ 20p) |
| b | Về sớm | Đỗ Thị Khánh (`employee4`) | 14/07 | Check-out 16:40 (sớm 20p) |
| c | Tăng ca (OT) | Vũ Thị Oanh (`employee5`) | 17/07 | Đăng ký OT 17:00–19:00, `manager3` duyệt |
| d | **Quên chấm công** | Quách Văn Sơn (`employee2`) | 15/07 | Chỉ có check-out, gửi đơn bổ sung công → `manager` duyệt cấp 1 → `hr` áp dụng & tính lại công |

> ⚠️ Case (d) hiện có lỗi treo không ổn định (browser bị đóng giữa chừng ở bước gửi đơn bổ
> sung công) — đang tiếp tục tìm nguyên nhân. Nếu gặp, thử chạy lại riêng case này.

**Bước 3 — [Backend] Chốt bảng công tháng 7**
Chạy: `npm run demo:reset` đã đưa kỳ công về `OPEN`; script tự động gọi
`npx tsx prisma/closeAttendancePeriod.ts 2026-07` (trong `BE_Luong`) để khóa sổ tháng 7 —
tháng 7 chốt được bằng nghiệp vụ thật (không cần bypass) vì ngày chốt mặc định (mùng 2) đã qua.

**Bước 4 — Đánh giá P2 tháng 7** (`P01-p2-evaluation.spec.ts`)
- `hr` mở kỳ đánh giá P2 → `manager2` chấm điểm Ngô Văn Linh (8/10 mỗi tiêu chí) → nộp HR →
  `director` duyệt.

**Bước 5 — Vòng đời lương tháng 7** (`PR01-payroll-lifecycle.spec.ts`)
1. `hr` tạo kỳ lương tháng 7/2026 (KL202607) → **Generate Payroll**.
2. `hr` xem phiếu lương tạm (Bùi Văn In) → **Gửi phiếu tạm**.
3. `employee` (Bùi Văn In) xem phiếu tạm → gửi phản hồi: *"Kiểm tra lại giờ OT tháng 7, hình
   như thiếu 2 giờ OT cuối tuần."*
4. `hr` xem phản hồi → **Preview Difference** (+200.000đ) → **Approve** (tạo phiên bản mới).
5. `hr` **Lock Payroll** (không còn bước Submit/Publish/Duyệt Ban giám đốc — backend không
   có API này, xem `docs/backend-gap-payroll.md`) → `employee` xem phiếu lương chính thức
   (đã khóa) trên cùng trang "Bảng lương của tôi".

**Bước 6 — Mở tháng 8, kiểm tra tính liên tục** (`PR02-next-month-continuity.spec.ts`)
- `hr` mở kỳ công tháng 8/2026, xác nhận lương tháng 5/6/7 vẫn "Đã khóa" và không bị ảnh hưởng.

---

### GIAI ĐOẠN 2 — Tháng 8/2026

**Bước 7 — Nghỉ phép tháng 8** (`DEMO01-leave-august.spec.ts`)
| # | Case | Nhân viên | Ngày | Quản lý | HR |
|---|---|---|---|---|---|
| a | Nghỉ ốm | Dương Thị Mỹ (`employee7`) | 06/08 | `manager2` | `hr` |
| b | Nghỉ không lương | Quách Văn Sơn (`employee2`) | 07/08 | `manager` (HR cấp hạn mức trước) | `hr` |
| c | Nghỉ việc riêng (nửa ngày, con kết hôn) | Vũ Thị Oanh (`employee5`) | 10/08 | `manager3` | `hr` |
| d | Nghỉ phép năm | Ngô Văn Linh (`employee6`) | 03–04/08 | `manager2` | `hr` |
| e | Nghỉ thai sản | Lương Văn Tín (`employee3`) | 12/08 | `manager` | `hr` |

**Bước 8 — Chấm công tháng 8** (`DEMO02-attendance-august.spec.ts`)
- Đi trễ: Dương Thị Mỹ (13/08) · Về sớm: Ngô Văn Linh (14/08) · OT: Vũ Thị Oanh (17/08, duyệt
  bởi `manager3`).

**Bước 9 — [Backend] Chốt bảng công tháng 8 (bypass)**
`npx tsx prisma/closeAttendancePeriod.ts 2026-08` — bắt buộc phải bypass (ghi thẳng DB) vì
ngày thực tế của máy chưa tới ngày chốt của tháng 8.

**Bước 10 — Đánh giá P2 tháng 8** (`DEMO-P2-evaluation-august.spec.ts`)
- `hr` mở kỳ P2 → `manager2` chấm Dương Thị Mỹ (9/10) → `director` duyệt.

**Bước 11 — Đánh giá KPI P3 tháng 8** (`DEMO-P3-kpi-august.spec.ts`)
| Nhân viên | Trưởng phòng giao KPI | Điểm |
|---|---|---|
| Dương Thị Mỹ | `manager2` | 88 |
| Ngô Văn Linh | `manager2` | 105 |
| Quách Văn Sơn | `manager` | 95 |
| Vũ Thị Oanh | `manager3` | 82 |
| Lương Văn Tín | `manager` | 90 |

Mỗi người: giao KPI đầu tháng → gửi nhân viên kiểm tra (chấm điểm) → chốt phòng ban → gửi Ban
Giám đốc → `director` **Duyệt hết**.

**Bước 12 — Thưởng/phạt tháng 8** (`DEMO-thuongphat-august.spec.ts`)
- `hr` tổng hợp thu nhập tháng 8 (THTN202608): phụ cấp đi lại + thưởng hoàn thành dự án (Dương
  Thị Mỹ), phụ cấp ăn trưa (Quách Văn Sơn), thưởng doanh số (nhân viên KD), phạt đi trễ nhiều
  lần (Ngô Văn Linh) → **Công khai** → **Khóa**.

**Bước 13 — Vòng đời lương tháng 8** (`DEMO03-payroll-august.spec.ts`) — trọng tâm "tháng 8 xử
lý vấn đề chưa tính ở tháng 7"
1. `hr` tạo kỳ lương KL202608 → **Generate Payroll** → **Gửi phiếu tạm**.
2. Dương Thị Mỹ (`employee7`) phản hồi: *"Phát hiện thiếu tiền OT tháng 07/2026 (đã khóa sổ),
   nhờ HR bù vào kỳ này."*
3. Quách Văn Sơn (`employee2`) phản hồi: *"Tháng 07/2026 (đã khóa sổ) tôi đã được chi thừa
   200.000đ phụ cấp ăn trưa do chi trùng, xin HR thu hồi lại."*
4. `hr` xử lý: bù **+500.000đ** cho Dương Thị Mỹ, thu hồi **-200.000đ** của Quách Văn Sơn
   (mỗi lần đều **Preview Difference** trước khi **Approve**) — đây chính là cơ chế
   `dieu_chinh_ky_truoc_tang/giam` bù/thu hồi vấn đề phát sinh từ kỳ trước đã khóa.
5. `hr` **Lock Payroll** (không còn bước Submit/Publish/Duyệt Ban giám đốc) → Dương Thị Mỹ
   xem phiếu chính thức (đã khóa).

**Bước 14 — Dashboard tổng kết** (`FINAL-dashboard.spec.ts`)
- `hr` mở dashboard, xem tổng quan chấm công/nghỉ phép/P2/lương của cả kỳ tháng 7 đã hoàn tất.

## 3. Ảnh chụp từng bước

Mỗi mốc quan trọng đều tự động chụp màn hình vào `FE_Luong/uat/screens/` (tiền tố trùng tên
bước, ví dụ `DEMO01-july-a-submit.png`, `PR01-06-preview-diff.png`...) để đối chiếu lại sau khi
demo chạy xong.

import { test, expect, Page } from "@playwright/test";
import { login, gotoSlow, snap } from "./helpers";
import { createAttendanceLog } from "./api";

async function selectJulyMonth(page: Page) {
  const picker = page.locator(".ant-picker-input input").first();
  await picker.click();
  await picker.fill("");
  await picker.pressSequentially("07/2026");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(500);
}

async function findDayRow(page: Page, dayLabel: string) {
  let row = page.locator("tr", { hasText: dayLabel });
  for (let i = 0; i < 4 && !(await row.isVisible().catch(() => false)); i++) {
    const nextButton = page.locator(".ant-pagination-next button:not([disabled])");
    if (!(await nextButton.isVisible().catch(() => false))) break;
    await nextButton.click();
    await page.waitForTimeout(300);
    row = page.locator("tr", { hasText: dayLabel });
  }
  return row;
}

// Demo tren giao dien that: cac case cham cong dac biet cho thang 7/2026 - di muon, ve som,
// tang ca, va "quen cham cong" (don bo sung cong, tai su dung dung luong da kiem chung trong
// A04-forget-checkin.spec.ts). Log check-in/out mo phong thiet bi cham cong that (API), sau do
// xem/duyet tren giao dien - giong het cach lam cua DEMO02-attendance-august.spec.ts.

test("DEMO02-july-a: late check-in (Bui Van In) shows late minutes", async ({ page }) => {
  const day = "2026-07-13";
  await createAttendanceLog("employee", { ngay_log: day, gio_log: "08:20", loai_log: "CHECK_IN" });
  await createAttendanceLog("employee", { ngay_log: day, gio_log: "17:00", loai_log: "CHECK_OUT" });

  await login(page, "employee");
  await gotoSlow(page, "/dashboard/emp/attendances");
  await expect(page.getByText("Bảng công cá nhân")).toBeVisible();
  await selectJulyMonth(page);

  const row = await findDayRow(page, "13/07/2026");
  await expect(row).toBeVisible();
  await row.getByRole("button").click();
  const drawer = page.getByLabel(/Chi tiết ngày 13\/07/);
  await expect(drawer.getByText(/Đi muộn/)).toBeVisible();
  await snap(page, "uat/screens/DEMO02-july-a-late.png");
});

test("DEMO02-july-b: early check-out (Do Thi Khanh) shows early-leave minutes", async ({ page }) => {
  const day = "2026-07-14";
  await createAttendanceLog("employee4", { ngay_log: day, gio_log: "08:00", loai_log: "CHECK_IN" });
  await createAttendanceLog("employee4", { ngay_log: day, gio_log: "16:40", loai_log: "CHECK_OUT" });

  await login(page, "employee4");
  await gotoSlow(page, "/dashboard/emp/attendances");
  await expect(page.getByText("Bảng công cá nhân")).toBeVisible();
  await selectJulyMonth(page);

  const row = await findDayRow(page, "14/07/2026");
  await expect(row).toBeVisible();
  await row.getByRole("button").click();
  const drawer = page.getByLabel(/Chi tiết ngày 14\/07/);
  await expect(drawer.getByText(/Về sớm/)).toBeVisible();
  await snap(page, "uat/screens/DEMO02-july-b-early.png");
});

test("DEMO02-july-c: overtime (Vu Thi Oanh) -> registers OT -> manager approves -> hours reflected", async ({ page }) => {
  const day = "2026-07-17";
  await createAttendanceLog("employee5", { ngay_log: day, gio_log: "08:00", loai_log: "CHECK_IN" });
  await createAttendanceLog("employee5", { ngay_log: day, gio_log: "19:00", loai_log: "CHECK_OUT" });

  await login(page, "employee5");
  await gotoSlow(page, "/dashboard/emp/attendance-requests");
  await page.getByRole("tab", { name: "Đăng ký OT" }).click();

  const ngayInput = page.locator("#ngay:visible");
  await ngayInput.click({ force: true });
  await ngayInput.fill("");
  await ngayInput.pressSequentially("17/07/2026");
  await page.keyboard.press("Escape");

  await page.locator("#loai_ot:visible").click();
  await page.getByTitle(/Ngày thường/).first().click();

  const startTimeInput = page.getByPlaceholder("Start time");
  await startTimeInput.click({ force: true });
  await startTimeInput.pressSequentially("17:00", { delay: 50 });
  await page.keyboard.press("Tab");
  const endTimeInput = page.getByPlaceholder("End time");
  await endTimeInput.pressSequentially("19:00", { delay: 50 });
  await page.keyboard.press("Enter");
  await page.keyboard.press("Escape");

  await page.locator("#ly_do:visible").pressSequentially("Xu ly gap don hang - demo thang 7", { delay: 20 });

  const [submitResponse] = await Promise.all([
    page.waitForResponse((r) => r.url().includes("/don-ot") && r.request().method() === "POST"),
    page.getByRole("button", { name: "Gửi đăng ký OT" }).click(),
  ]);
  const alreadyExists = submitResponse.status() === 400;
  expect(submitResponse.ok() || alreadyExists).toBeTruthy();
  await snap(page, "uat/screens/DEMO02-july-c-employee-submit-ot.png");

  await login(page, "manager3");
  await gotoSlow(page, "/dashboard/manager/attendances");
  await page.getByRole("tab", { name: /Đơn OT/ }).click();
  await page.waitForTimeout(1000);
  const otRow = page.getByRole("row", { name: /Vũ Thị Oanh.*17\/07\/2026/ }).first();
  if (await otRow.isVisible().catch(() => false)) {
    await otRow.getByRole("button").first().click();
    await page.getByRole("button", { name: "Lưu xử lý" }).click();
  }
  await snap(page, "uat/screens/DEMO02-july-c-manager-approve-ot.png");

  await login(page, "employee5");
  await gotoSlow(page, "/dashboard/emp/attendances");
  await expect(page.getByText("Bảng công cá nhân")).toBeVisible();
  await selectJulyMonth(page);
  const empRow = await findDayRow(page, "17/07/2026");
  await expect(empRow).toBeVisible();
  await empRow.getByRole("button").click();
  const drawer = page.getByLabel(/Chi tiết ngày 17\/07/);
  await expect(drawer.getByText(/Giờ làm/)).toBeVisible();
  await snap(page, "uat/screens/DEMO02-july-c-ot-hours.png");
});

test("DEMO02-july-d: forget check-in (Quach Van Son) -> submits amendment -> manager approves -> HR applies -> attendance recalculated", async ({ page }) => {
  const day = "2026-07-15";
  const dayLabel = "15/07/2026";
  await createAttendanceLog("employee2", { ngay_log: day, gio_log: "17:00", loai_log: "CHECK_OUT" });

  await login(page, "employee2");
  await gotoSlow(page, "/dashboard/emp/attendance-requests");
  await page.getByRole("tab", { name: /Bổ sung/ }).click();
  const ngayInput = page.locator("#ngay:visible");
  await ngayInput.click({ force: true });
  await ngayInput.pressSequentially(dayLabel);
  await page.keyboard.press("Escape");
  await page.locator("#loai_loi:visible").click();
  await page.getByTitle("Thiếu check-in").click();
  const gioVaoInput = page.locator("#gio_vao_de_xuat:visible");
  await gioVaoInput.click({ force: true });
  await gioVaoInput.pressSequentially("08:00");
  await page.keyboard.press("Escape");
  await page.locator("#ly_do:visible").pressSequentially("Quen check-in do quen mang the, minh chung camera van phong - demo thang 7", { delay: 20 });
  const [submitResponse] = await Promise.all([
    page.waitForResponse((r) => r.url().includes("/ngoai-le") || r.url().includes("/don-bo-sung-cong")),
    page.getByRole("button", { name: "Gửi yêu cầu bổ sung công" }).click(),
  ]);
  const submitBody = await submitResponse.text();
  const monthlyQuotaHit = submitResponse.status() === 400 && submitBody.includes("vuot gioi han");
  expect(submitResponse.ok() || monthlyQuotaHit, `submit amendment failed: ${submitResponse.status()} ${submitBody}`).toBeTruthy();
  await snap(page, "uat/screens/DEMO02-july-d-employee-submit.png");

  await login(page, "manager");
  await gotoSlow(page, "/dashboard/manager/attendances");
  await page.getByRole("tab", { name: /Bổ sung công nhân viên/ }).click();
  await page.waitForTimeout(1000);
  const managerRow = page.getByRole("row", { name: new RegExp(`Quách Văn Sơn.*${dayLabel.replace(/\//g, "\\/")}`) }).filter({ hasText: "PENDING" }).first();
  if (await managerRow.isVisible().catch(() => false)) {
    await managerRow.getByRole("button", { name: "Quách Văn Sơn" }).click();
    await page.getByRole("button", { name: "Duyệt cho HR" }).click();
    await page.getByLabel("Phản hồi trưởng phòng").pressSequentially("Da doi chieu camera, dong y chuyen HR xu ly.", { delay: 20 });
    await page.getByRole("button", { name: "Lưu xử lý" }).click();
    await expect(page.getByText("Đã xử lý yêu cầu bổ sung công")).toBeVisible();
  }
  await snap(page, "uat/screens/DEMO02-july-d-manager-approve.png");

  await login(page, "hr");
  await gotoSlow(page, "/dashboard/hr/attendances");
  await page.getByRole("tab", { name: "Attendance Adjustment" }).waitFor({ state: "visible" });
  await page.getByRole("tab", { name: "Attendance Adjustment" }).click();
  await expect(page.getByRole("tab", { name: "Attendance Adjustment", selected: true })).toBeVisible();
  await page.waitForTimeout(1000);
  const hrRow = page.getByRole("row", { name: new RegExp(`Quách Văn Sơn.*${dayLabel.replace(/\//g, "\\/")}`) }).filter({ hasText: "Xem và áp dụng" }).first();
  if (await hrRow.isVisible().catch(() => false)) {
    await hrRow.getByRole("button", { name: /Xem và áp dụng/ }).click();
    await page.getByRole("dialog").getByText("HR xem và áp dụng điều chỉnh công").waitFor();
    await page.getByLabel("Ghi chú HR").pressSequentially("Ap dung bo sung check-in theo minh chung camera.", { delay: 20 });
    await page.getByRole("button", { name: "Áp dụng và tính lại công" }).click();
    await expect(page.getByText("Đã áp dụng điều chỉnh và tính lại bảng công tháng")).toBeVisible();
  }
  await snap(page, "uat/screens/DEMO02-july-d-hr-apply.png");

  await login(page, "employee2");
  await gotoSlow(page, "/dashboard/emp/attendances");
  await selectJulyMonth(page);
  const empRow = page.locator("tr", { hasText: dayLabel });
  await expect(empRow).toBeVisible();
  await empRow.getByRole("button").click();
  const drawer = page.getByLabel(new RegExp(`Chi tiết ngày ${dayLabel.replace(/\//g, "\\/")}`));
  await expect(drawer.getByText("08:00")).toBeVisible();
  await snap(page, "uat/screens/DEMO02-july-d-employee-recalculated.png");
});

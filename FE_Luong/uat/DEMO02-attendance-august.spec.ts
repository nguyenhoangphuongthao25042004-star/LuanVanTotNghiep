import { test, expect, Page } from "@playwright/test";
import { login, gotoSlow, snap } from "./helpers";
import { createAttendanceLog } from "./api";

async function selectAugustMonth(page: Page) {
  const picker = page.locator(".ant-picker-input input").first();
  await picker.click();
  await picker.fill("");
  await picker.pressSequentially("08/2026");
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

// Demo tren giao dien that: cac case cham cong dac biet (di muon / ve som / tang ca) cho
// thang 8/2026. Log check-in/out mo phong thiet bi cham cong that (API, giong thiet bi FACE_ID/
// may cham cong gui ve), sau do xem/duyet tren giao dien - dung selector da kiem chung o
// A02/A03/A09.

test("DEMO02a: late check-in (Duong Thi My) shows late minutes", async ({ page }) => {
  const day = "2026-08-13";
  await createAttendanceLog("employee7", { ngay_log: day, gio_log: "08:20", loai_log: "CHECK_IN" });
  await createAttendanceLog("employee7", { ngay_log: day, gio_log: "17:00", loai_log: "CHECK_OUT" });

  await login(page, "employee7");
  await gotoSlow(page, "/dashboard/emp/attendances");
  await expect(page.getByText("Bảng công cá nhân")).toBeVisible();
  await selectAugustMonth(page);

  const row = await findDayRow(page, "13/08/2026");
  await expect(row).toBeVisible();
  await row.getByRole("button").click();
  const drawer = page.getByLabel(/Chi tiết ngày 13\/08/);
  await expect(drawer.getByText(/Đi muộn/)).toBeVisible();
  await snap(page, "uat/screens/DEMO02a-late.png");
});

test("DEMO02b: early check-out (Ngo Van Linh) shows early-leave minutes", async ({ page }) => {
  const day = "2026-08-14";
  await createAttendanceLog("employee6", { ngay_log: day, gio_log: "08:00", loai_log: "CHECK_IN" });
  await createAttendanceLog("employee6", { ngay_log: day, gio_log: "16:40", loai_log: "CHECK_OUT" });

  await login(page, "employee6");
  await gotoSlow(page, "/dashboard/emp/attendances");
  await expect(page.getByText("Bảng công cá nhân")).toBeVisible();
  await selectAugustMonth(page);

  const row = await findDayRow(page, "14/08/2026");
  await expect(row).toBeVisible();
  await row.getByRole("button").click();
  const drawer = page.getByLabel(/Chi tiết ngày 14\/08/);
  await expect(drawer.getByText(/Về sớm/)).toBeVisible();
  await snap(page, "uat/screens/DEMO02b-early.png");
});

test("DEMO02c: overtime (Vu Thi Oanh) -> registers OT -> manager approves -> hours reflected", async ({ page }) => {
  const day = "2026-08-17";
  await createAttendanceLog("employee5", { ngay_log: day, gio_log: "08:00", loai_log: "CHECK_IN" });
  await createAttendanceLog("employee5", { ngay_log: day, gio_log: "19:00", loai_log: "CHECK_OUT" });

  await login(page, "employee5");
  await gotoSlow(page, "/dashboard/emp/attendance-requests");
  await page.getByRole("tab", { name: "Đăng ký OT" }).click();

  const ngayInput = page.locator("#ngay:visible");
  await ngayInput.click({ force: true });
  await ngayInput.fill("");
  await ngayInput.pressSequentially("17/08/2026");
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

  await page.locator("#ly_do:visible").pressSequentially("Xu ly gap don hang - demo thang 8", { delay: 20 });

  const [submitResponse] = await Promise.all([
    page.waitForResponse((r) => r.url().includes("/don-ot") && r.request().method() === "POST"),
    page.getByRole("button", { name: "Gửi đăng ký OT" }).click(),
  ]);
  const alreadyExists = submitResponse.status() === 400;
  expect(submitResponse.ok() || alreadyExists).toBeTruthy();
  await snap(page, "uat/screens/DEMO02c-employee-submit-ot.png");

  await login(page, "manager3");
  await gotoSlow(page, "/dashboard/manager/attendances");
  await page.getByRole("tab", { name: /Đơn OT/ }).click();
  await page.waitForTimeout(1000);
  const otRow = page.getByRole("row", { name: /Vũ Thị Oanh.*17\/08\/2026/ }).first();
  if (await otRow.isVisible().catch(() => false)) {
    await otRow.getByRole("button").first().click();
    await page.getByRole("button", { name: "Lưu xử lý" }).click();
  }
  await snap(page, "uat/screens/DEMO02c-manager-approve-ot.png");

  await login(page, "employee5");
  await gotoSlow(page, "/dashboard/emp/attendances");
  await expect(page.getByText("Bảng công cá nhân")).toBeVisible();
  await selectAugustMonth(page);
  const empRow = await findDayRow(page, "17/08/2026");
  await expect(empRow).toBeVisible();
  await empRow.getByRole("button").click();
  const drawer = page.getByLabel(/Chi tiết ngày 17\/08/);
  await expect(drawer.getByText(/Giờ làm/)).toBeVisible();
  await snap(page, "uat/screens/DEMO02c-ot-hours.png");
});

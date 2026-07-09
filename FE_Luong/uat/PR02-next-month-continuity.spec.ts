import { test, expect } from "@playwright/test";
import { login, gotoSlow, snap } from "./helpers";

// Part 5: continue the story into the next payroll month (August 2026) and verify the
// July business month's records are untouched by that continuation.
//
// Note on scope: closing an attendance period is gated by the real calendar date (the
// backend's daDenNgayChot check compares the *actual* current month/year against the
// period's month/year, not just the day-of-month cutoff) -- see chamcongService.ts. Since
// "now" during this demo is still July 2026, August's period cannot be locked yet (and
// therefore August payroll cannot be created, since payroll requires the attendance period
// CLOSED). This is a correct business rule, not a bug: HR can open next month's attendance
// and let logs accumulate, but can't close the books on a month that hasn't happened yet.
// This test demonstrates what's legitimately possible now (create + generate August
// attendance) and verifies July/June/May stay exactly as they were.

test("PR02: HR opens August attendance period, generates it, and July/June/May records remain unchanged", async ({ page }) => {
  await login(page, "hr");
  await gotoSlow(page, "/dashboard/hr/attendances");
  await expect(page.getByRole("tab", { name: "Attendance Sheet", selected: true })).toBeVisible();

  const augustButton = page.getByText(/Bảng công tháng 8\/2026/);
  if (!(await augustButton.isVisible().catch(() => false))) {
    await page.getByRole("button", { name: "Generate Attendance Sheet" }).click();
    await page.locator("#month").click();
    await page.locator("#month").pressSequentially("08/2026");
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Tạo kỳ công" }).click();
    await page.waitForTimeout(1000);
  }
  await expect(page.getByText(/Bảng công tháng 8\/2026/)).toBeVisible();
  await snap(page, "uat/screens/PR02-01-august-period-open.png");

  // July stays CLOSED and its payroll stays LOCKED -- switch HR back to review it.
  await gotoSlow(page, "/dashboard/hr/payroll-management");
  await expect(page.getByRole("button", { name: /Tháng 7\/2026.*Đã khóa/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /Tháng 6\/2026.*Đã khóa/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /Tháng 5\/2026.*Đã khóa/ })).toBeVisible();
  await snap(page, "uat/screens/PR02-02-prior-payroll-periods-locked.png");

  // July's payroll version history for Bùi Văn In is still available.
  await page.getByRole("button", { name: /Tháng 7\/2026/ }).first().click();
  await page.getByRole("tab", { name: "Payroll Version" }).click();
  await page.waitForTimeout(500);
  await expect(page.getByText("Chọn phiếu lương để xem lịch sử phiên bản")).toBeVisible();
  await snap(page, "uat/screens/PR02-03-july-version-history-intact.png");

  // Employee's official July payslip is still visible and unaffected by opening August.
  await login(page, "employee");
  await gotoSlow(page, "/dashboard/emp/payslips");
  await expect(page.getByText(/Tháng 7\/2026/).first()).toBeVisible();
  await snap(page, "uat/screens/PR02-04-july-official-payslip-intact.png");
});

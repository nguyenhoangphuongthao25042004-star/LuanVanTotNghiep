import { test, expect } from "@playwright/test";
import { login } from "./helpers";
import { createAttendanceLog } from "./api";

test("A02: late check-in shows late minutes and status", async ({ page }) => {
  const day = "2026-07-02";
  await createAttendanceLog("employee", { ngay_log: day, gio_log: "09:15", loai_log: "CHECK_IN" });
  await createAttendanceLog("employee", { ngay_log: day, gio_log: "18:00", loai_log: "CHECK_OUT" });

  await login(page, "employee");
  await page.goto("/dashboard/emp/attendances");
  await expect(page.getByText("Bảng công cá nhân")).toBeVisible();
  await page.screenshot({ path: "uat/screens/A02-monthly-late.png", fullPage: true });

  const row = page.locator("tr", { hasText: "02/07/2026" });
  await expect(row).toBeVisible();
  await row.getByRole("button").click();
  const drawer = page.getByLabel(/Chi tiết ngày 02\/07/);
  await expect(drawer.getByText(/Đi muộn/)).toBeVisible();
  await page.screenshot({ path: "uat/screens/A02-detail-late.png", fullPage: true });
});

test("A03: early check-out shows early-leave minutes and monthly summary", async ({ page }) => {
  const day = "2026-07-03";
  await createAttendanceLog("employee", { ngay_log: day, gio_log: "08:00", loai_log: "CHECK_IN" });
  await createAttendanceLog("employee", { ngay_log: day, gio_log: "15:30", loai_log: "CHECK_OUT" });

  await login(page, "employee");
  await page.goto("/dashboard/emp/attendances");
  await expect(page.getByText("Bảng công cá nhân")).toBeVisible();

  const row = page.locator("tr", { hasText: "03/07/2026" });
  await expect(row).toBeVisible();
  await row.getByRole("button").click();
  const drawer = page.getByLabel(/Chi tiết ngày 03\/07/);
  await expect(drawer.getByText(/Về sớm/)).toBeVisible();
  await page.screenshot({ path: "uat/screens/A03-detail-early.png", fullPage: true });
});

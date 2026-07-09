import { test, expect } from "@playwright/test";
import { login } from "./helpers";
import { createAttendanceLog } from "./api";
import dayjs from "dayjs";

test("A01: on-time check-in and check-out reflected in daily/monthly attendance", async ({ page }) => {
  const today = dayjs().format("YYYY-MM-DD");

  await createAttendanceLog("employee", { ngay_log: today, gio_log: "08:00", loai_log: "CHECK_IN" });
  await createAttendanceLog("employee", { ngay_log: today, gio_log: "17:00", loai_log: "CHECK_OUT" });

  await login(page, "employee");

  // Attendance Log (nhật ký hiện diện - raw logs)
  await page.goto("/dashboard/emp/my-attendance");
  await expect(page.getByText("Nhật ký hiện diện")).toBeVisible();
  await page.screenshot({ path: "uat/screens/A01-01-attendance-log.png", fullPage: true });
  await expect(page.getByText(dayjs().format("DD/MM/YYYY"))).toBeVisible();

  // Daily/Monthly Attendance (bảng công cá nhân)
  await page.goto("/dashboard/emp/attendances");
  await expect(page.getByText("Bảng công cá nhân")).toBeVisible();
  await page.screenshot({ path: "uat/screens/A01-02-monthly-attendance.png", fullPage: true });
});

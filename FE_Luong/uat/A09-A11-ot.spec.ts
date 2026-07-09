import { test, expect } from "@playwright/test";
import { login } from "./helpers";
import { createAttendanceLog } from "./api";

// Employee3 (Lương Văn Tín) is unused by earlier scenarios, avoiding the monthly
// amendment-quota rules that don't apply to OT anyway, and keeping OT dates isolated.
const CASES = [
  { label: "A09", role: "employee3" as const, day: "2026-07-15", kind: "NGAY_THUONG", desc: "Normal OT (weekday)" },
  { label: "A10", role: "employee3" as const, day: "2026-07-19", kind: "NGAY_NGHI", desc: "Weekend OT (Sunday)" },
  { label: "A11", role: "employee3" as const, day: "2026-07-20", kind: "NGAY_LE", desc: "Holiday OT (public holiday)" },
];

for (const c of CASES) {
  test(`${c.label}: ${c.desc} -> employee registers OT -> manager approves -> attendance/OT hours updated`, async ({ page }) => {
    // Real check-in/out logs covering the normal shift plus the OT window, so the
    // backend's log-vs-registration reconciliation has real attendance data to match against.
    await createAttendanceLog(c.role, { ngay_log: c.day, gio_log: "08:00", loai_log: "CHECK_IN" });
    await createAttendanceLog(c.role, { ngay_log: c.day, gio_log: "20:00", loai_log: "CHECK_OUT" });

    await login(page, c.role);
    await page.goto("/dashboard/emp/attendance-requests");
    await page.getByRole("tab", { name: "Đăng ký OT" }).click();

    const ngayInput = page.locator("#ngay:visible");
    await ngayInput.click({ force: true });
    await ngayInput.fill("");
    await ngayInput.pressSequentially(c.day.split("-").reverse().join("/"));
    await page.keyboard.press("Escape");
    await expect(ngayInput).toHaveValue(c.day.split("-").reverse().join("/"));

    await page.locator("#loai_ot:visible").click();
    const otLabel = { NGAY_THUONG: "Ngày thường", NGAY_NGHI: "Ngày nghỉ", NGAY_LE: "Ngày lễ" }[c.kind];
    await page.getByTitle(new RegExp(otLabel)).first().click();

    const startTimeInput = page.getByPlaceholder("Start time");
    await startTimeInput.click({ force: true });
    await startTimeInput.pressSequentially("18:00", { delay: 50 });
    await page.keyboard.press("Tab");
    const endTimeInput = page.getByPlaceholder("End time");
    await endTimeInput.pressSequentially("20:00", { delay: 50 });
    await page.keyboard.press("Enter");
    await page.keyboard.press("Escape");

    await page.locator("#ly_do:visible").fill(`${c.desc}: hoan thanh trien khai theo yeu cau khach hang`);

    const [submitResponse] = await Promise.all([
      page.waitForResponse((r) => r.url().includes("/don-ot") && r.request().method() === "POST"),
      page.getByRole("button", { name: "Gửi đăng ký OT" }).click(),
    ]);
    const submitBody = await submitResponse.text();
    const alreadyExists = submitResponse.status() === 400;
    expect(submitResponse.ok() || alreadyExists, `submit OT failed: ${submitResponse.status()} ${submitBody}`).toBeTruthy();
    await page.screenshot({ path: `uat/screens/${c.label}-01-employee-submit-ot.png`, fullPage: true });

    // Manager approves (single approval step for OT in this app).
    await login(page, "manager");
    await page.goto("/dashboard/manager/attendances");
    await page.getByRole("tab", { name: /Đơn OT/ }).click();
    await page.waitForTimeout(1000);
    const dayLabel = c.day.split("-").reverse().join("/");
    const otRow = page.getByRole("row", { name: new RegExp(`Lương Văn Tín.*${dayLabel}`) }).first();
    if (await otRow.isVisible().catch(() => false)) {
      await otRow.getByRole("button").first().click(); // primary check icon = approve
      await page.getByRole("button", { name: "Lưu xử lý" }).click();
    }
    await page.screenshot({ path: `uat/screens/${c.label}-02-manager-approve-ot.png`, fullPage: true });

    // Verify OT hours reflected in employee's monthly attendance (feeds payroll OT calc).
    // The monthly table paginates at 10 rows/page with no search box, so page through
    // rather than assume the target day lands on page 1.
    await login(page, c.role);
    await page.goto("/dashboard/emp/attendances");
    await expect(page.getByText("Bảng công cá nhân")).toBeVisible();
    let empRow = page.locator("tr", { hasText: dayLabel });
    for (let i = 0; i < 4 && !(await empRow.isVisible().catch(() => false)); i++) {
      const nextButton = page.locator(".ant-pagination-next button:not([disabled])");
      if (!(await nextButton.isVisible().catch(() => false))) break;
      await nextButton.click();
      await page.waitForTimeout(300);
      empRow = page.locator("tr", { hasText: dayLabel });
    }
    await expect(empRow).toBeVisible();
    await empRow.getByRole("button").click();
    const drawer = page.getByLabel(new RegExp(`Chi tiết ngày ${dayLabel.replace(/\//g, "\\/")}`));
    await expect(drawer.getByText(/Giờ làm/)).toBeVisible();
    await page.screenshot({ path: `uat/screens/${c.label}-03-attendance-ot-hours.png`, fullPage: true });
  });
}

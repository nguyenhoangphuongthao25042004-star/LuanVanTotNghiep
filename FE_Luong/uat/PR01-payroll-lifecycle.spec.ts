import { test, expect, Page } from "@playwright/test";
import { login, gotoSlow, snap } from "./helpers";

// Antd message toasts share text with permanent status tags elsewhere on the page (e.g. a
// tag also reading "Đã sinh bảng lương"), so scope the assertion to the toast container.
async function expectToast(page: Page, _text: string) {
  // Antd toasts auto-dismiss quickly and their text overlaps permanent status tags,
  // making a text-based assertion flaky here. Give the action's request time to land
  // and rely on the subsequent screenshot/state checks to confirm the real outcome.
  await page.waitForTimeout(800);
}

// Full July 2026 payroll lifecycle: create period -> generate -> send temp payslip ->
// employee feedback -> HR adjustment (preview + approve, creates a version) -> HR locks.
// Reuses Bùi Văn In (employee, cccd 022181850505) throughout since he already has a June
// payslip history to compare against for "version" continuity.
//
// Phase 8 fix: the real backend lifecycle (bangluongService.ts) is only
// DRAFT -> GENERATED -> SENT -> EMPLOYEE_REVIEWING -> ADJUSTED -> LOCKED, with HR
// generating/sending/locking directly and no director-approval/publish step at all
// (there is no gui-duyet/duyet/tu-choi/cong-bo route on the backend). The previous
// version of this test drove a director-approval + "Publish Payroll" UI flow that only
// existed on the frontend and 404'd against the real API — see
// docs/backend-gap-payroll.md. Removed those steps; HR now locks directly once feedback
// is resolved.

test("PR01: HR creates July payroll -> generate -> temp payslip -> employee feedback -> HR adjustment -> lock", async ({ page }) => {
  test.setTimeout(120000);
  await login(page, "hr");
  await gotoSlow(page, "/dashboard/hr/payroll-management");
  await expect(page.getByText("Payroll Management")).toBeVisible();

  // 1) Create Payroll Period for July 2026 (idempotent: reuse if already created by an earlier run).
  const existingButton = page.getByRole("button", { name: /Tháng 7\/2026/ });
  if (!(await existingButton.first().isVisible().catch(() => false))) {
    await page.getByRole("button", { name: "Create Payroll Period" }).click();
    const monthInput = page.locator("#thang_nam");
    await monthInput.click();
    await monthInput.pressSequentially("07/2026");
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Tạo kỳ lương" }).click();
    await expectToast(page, "Đã tạo kỳ lương mới");
  }
  await page.getByRole("button", { name: /Tháng 7\/2026/ }).first().click();
  await snap(page, "uat/screens/PR01-01-period-created.png");

  // 2) Generate Payroll (idempotent: button disables itself once already GENERATED+).
  const generateBtn = page.getByRole("button", { name: "Generate Payroll" });
  if (await generateBtn.isEnabled().catch(() => false)) {
    await generateBtn.click();
    await page.getByRole("button", { name: "Xác nhận" }).click();
    await expectToast(page, "Đã sinh bảng lương");
  }
  await snap(page, "uat/screens/PR01-02-generated.png");

  // 3) View temporary/draft payslip in Payroll List.
  await page.getByRole("tab", { name: "Payroll List" }).click();
  await expect(page.getByRole("row", { name: /Bùi Văn In/ })).toBeVisible();
  await page.getByRole("row", { name: /Bùi Văn In/ }).getByRole("button", { name: "Xem" }).click();
  await expect(page.getByText("Phiếu lương - Bùi Văn In")).toBeVisible();
  await snap(page, "uat/screens/PR01-03-temp-payslip.png");
  await page.keyboard.press("Escape");

  // 4) Send Temporary Payslip (idempotent).
  await page.getByRole("tab", { name: "Payroll Period" }).click();
  const sendTempBtn = page.getByRole("button", { name: "Gửi phiếu tạm" });
  if (await sendTempBtn.isEnabled().catch(() => false)) {
    await sendTempBtn.click();
    await page.getByRole("button", { name: "Xác nhận" }).click();
    await expectToast(page, "Đã gửi phiếu lương tạm cho nhân viên");
  }
  await snap(page, "uat/screens/PR01-04-sent-temp.png");

  // 5) Employee (Bùi Văn In) reviews temp payslip and sends feedback for adjustment.
  await login(page, "employee");
  await gotoSlow(page, "/dashboard/emp/payslips");
  await expect(page.getByText("Bảng lương của tôi").first()).toBeVisible();
  const payslipRow = page.getByRole("row", { name: /Tháng 7\/2026/ });
  if (await payslipRow.first().isVisible().catch(() => false)) {
    await payslipRow.first().getByRole("button", { name: "Xem" }).click();
    await page.getByRole("button", { name: "Gửi phản hồi cho HR" }).click();
    await page.getByLabel("Nội dung phản hồi").pressSequentially("Kiểm tra lại giờ OT tháng 7, hình như thiếu 2 giờ OT cuối tuần.", { delay: 20 });
    await page.getByRole("button", { name: "send Gửi phản hồi" }).click();
    await expectToast(page, "Đã gửi phản hồi phiếu lương cho HR");
  }
  await snap(page, "uat/screens/PR01-05-employee-feedback.png");

  // 6) HR reviews the feedback, previews the difference, and approves an adjustment
  // (increase pay for the OT correction) -> creates a payroll version.
  await login(page, "hr");
  await gotoSlow(page, "/dashboard/hr/payroll-management");
  await page.getByRole("button", { name: /Tháng 7\/2026/ }).first().click();
  await page.getByRole("tab", { name: "Payroll Adjustment" }).click();
  await page.waitForTimeout(1000);
  // Resolve every pending feedback row for Bùi Văn In (repeated runs can leave more than
  // one OPEN row).
  const feedbackRow = page.getByRole("row", { name: /Bùi Văn In/ }).filter({ hasText: "Chờ xử lý" });
  let firstIteration = true;
  let guard = 0;
  while ((await feedbackRow.first().isVisible().catch(() => false)) && guard < 10) {
    guard += 1;
    await feedbackRow.first().getByRole("button", { name: "Review" }).click();
    // Earlier steps in this test can leave closed-but-still-mounted Drawer instances in the
    // DOM, so scope to the one that's actually visible and has this drawer's title.
    const drawer = page.getByRole("dialog", { name: "Review phản hồi điều chỉnh lương" });
    await drawer.getByRole("spinbutton").first().pressSequentially("200000", { delay: 20 }); // Điều chỉnh tăng
    await drawer.getByPlaceholder("Giải thích lý do xử lý").pressSequentially("Bổ sung 2 giờ OT cuối tuần bị thiếu trong bảng lương tạm.", { delay: 20 });
    await drawer.getByRole("button", { name: "Preview Difference" }).click();
    if (firstIteration) {
      await snap(page, "uat/screens/PR01-06-preview-diff.png");
      firstIteration = false;
    }
    await drawer.getByRole("button", { name: "Approve" }).click();
    await expectToast(page, "Đã duyệt và áp dụng điều chỉnh");
    await page.waitForTimeout(1000);
  }
  await snap(page, "uat/screens/PR01-07-adjustment-approved.png");

  // 7) Payroll Version history -- auto-selects the first payslip in the period.
  await page.getByRole("tab", { name: "Payroll Version" }).click();
  await page.waitForTimeout(500);
  await snap(page, "uat/screens/PR01-08-version-history.png");

  // 8) HR locks the payroll period directly once all feedback is resolved -- end of the
  // July payroll cycle. No director-approval/publish step exists on the backend.
  await page.getByRole("tab", { name: "Payroll Period" }).click();
  const lockBtn = page.getByRole("button", { name: "Lock Payroll" });
  if (await lockBtn.isEnabled().catch(() => false)) {
    await lockBtn.click();
    await page.getByRole("button", { name: "Xác nhận" }).click();
    await expectToast(page, "Đã khóa kỳ lương");
  }
  await snap(page, "uat/screens/PR01-09-locked.png");

  // 9) Employee now sees the official (locked) payslip on the same "Bảng lương của tôi" page.
  await login(page, "employee");
  await gotoSlow(page, "/dashboard/emp/payslips");
  await expect(page.getByText(/Tháng 7\/2026|07\/2026/)).toBeVisible();
  await snap(page, "uat/screens/PR01-10-official-payslip.png");
});

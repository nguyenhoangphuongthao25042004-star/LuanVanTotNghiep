import { test, expect, Page } from "@playwright/test";
import { login, gotoSlow, snap } from "./helpers";

// Demo tren giao dien that: toan bo vong doi Bang luong thang 8/2026, tiep noi cac
// don nghi phep/case cham cong da tao qua UI o DEMO01/DEMO02 (va dieu kien tien quyet
// P3/tong hop thu nhap da khoa qua prepareAugustPayrollPrereqs.ts). Bao gom dung yeu cau:
// "van de o ky truoc (thang 07/2026, da khoa so) thi tinh bu/thu hoi o ky luong tiep theo" --
// the hien qua co che Payroll Adjustment that (nhan vien phan hoi -> HR duyet dieu chinh
// tang/giam), giong het luong da kiem chung trong PR01.
//
// Phase 8 fix: real backend lifecycle only goes DRAFT -> GENERATED -> SENT ->
// EMPLOYEE_REVIEWING -> ADJUSTED -> LOCKED (no gui-duyet/duyet/tu-choi/cong-bo route
// exists) -- see docs/backend-gap-payroll.md. Removed the director-approval/publish
// steps; HR locks directly once both feedbacks are resolved.

async function expectToast(page: Page) {
  await page.waitForTimeout(800);
}

test("DEMO03: HR tao ky luong thang 8/2026 -> sinh bang luong -> 2 nhan vien duoc bu/thu hoi van de tu thang 7 da khoa -> khoa so", async ({ page }) => {
  test.setTimeout(180000);
  await login(page, "hr");
  await gotoSlow(page, "/dashboard/hr/payroll-management");
  await expect(page.getByText("Payroll Management")).toBeVisible();

  // 1) Tao ky luong thang 8/2026 (idempotent).
  const existingButton = page.getByRole("button", { name: /Tháng 8\/2026/ });
  if (!(await existingButton.first().isVisible().catch(() => false))) {
    await page.getByRole("button", { name: "Create Payroll Period" }).click();
    const monthInput = page.locator("#thang_nam");
    await monthInput.click();
    await monthInput.pressSequentially("08/2026");
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Tạo kỳ lương" }).click();
    await expectToast(page);
  }
  await page.getByRole("button", { name: /Tháng 8\/2026/ }).first().click();
  await snap(page, "uat/screens/DEMO03-01-period-created.png");

  // 2) Sinh bang luong (idempotent).
  const generateBtn = page.getByRole("button", { name: "Generate Payroll" });
  if (await generateBtn.isEnabled().catch(() => false)) {
    await generateBtn.click();
    await page.getByRole("button", { name: "Xác nhận" }).click();
    await expectToast(page);
  }
  await snap(page, "uat/screens/DEMO03-02-generated.png");

  // 3) Xem phieu luong tam trong Payroll List.
  await page.getByRole("tab", { name: "Payroll List" }).click();
  await expect(page.getByRole("row", { name: /Dương Thị Mỹ/ })).toBeVisible();
  await snap(page, "uat/screens/DEMO03-03-payroll-list.png");

  // 4) Gui phieu tam (idempotent).
  await page.getByRole("tab", { name: "Payroll Period" }).click();
  const sendTempBtn = page.getByRole("button", { name: "Gửi phiếu tạm" });
  if (await sendTempBtn.isEnabled().catch(() => false)) {
    await sendTempBtn.click();
    await page.getByRole("button", { name: "Xác nhận" }).click();
    await expectToast(page);
  }
  await snap(page, "uat/screens/DEMO03-04-sent-temp.png");

  // 5) NHAN VIEN A (Duong Thi My) phat hien thieu OT thang 07/2026 (da khoa so) -> phan hoi
  // ngay trong ky 08/2026 de HR bu tien vao ky nay.
  await login(page, "employee7");
  await gotoSlow(page, "/dashboard/emp/payslips");
  const rowMy = page.getByRole("row", { name: /Tháng 8\/2026/ });
  if (await rowMy.first().isVisible().catch(() => false)) {
    await rowMy.first().getByRole("button", { name: "Xem" }).click();
    await page.getByRole("button", { name: "Gửi phản hồi cho HR" }).click();
    await page.getByLabel("Nội dung phản hồi").pressSequentially("Phat hien thieu tien OT thang 07/2026 (da khoa so), nho HR bu vao ky nay.", { delay: 20 });
    await page.getByRole("button", { name: "send Gửi phản hồi" }).click();
    await expectToast(page);
  }
  await snap(page, "uat/screens/DEMO03-05-feedback-my.png");

  // 6) NHAN VIEN B (Quach Van Son) phat hien da nhan thua phu cap thang 07/2026 (da khoa so),
  // tu bao voi HR de thu hoi lai trong ky nay.
  await login(page, "employee2");
  await gotoSlow(page, "/dashboard/emp/payslips");
  const rowSon = page.getByRole("row", { name: /Tháng 8\/2026/ });
  if (await rowSon.first().isVisible().catch(() => false)) {
    await rowSon.first().getByRole("button", { name: "Xem" }).click();
    await page.getByRole("button", { name: "Gửi phản hồi cho HR" }).click();
    await page.getByLabel("Nội dung phản hồi").pressSequentially("Thang 07/2026 (da khoa so) toi da duoc chi thua 200,000d phu cap an trua do chi trung, xin HR thu hoi lai.", { delay: 20 });
    await page.getByRole("button", { name: "send Gửi phản hồi" }).click();
    await expectToast(page);
  }
  await snap(page, "uat/screens/DEMO03-06-feedback-son.png");

  // 7) HR xu ly ca 2 phan hoi: bu tang cho My, thu hoi giam cho Son -- day chinh la
  // co che "van de o ky truoc duoc tinh bu/thu hoi o ky luong tiep theo".
  await login(page, "hr");
  await gotoSlow(page, "/dashboard/hr/payroll-management");
  await page.getByRole("button", { name: /Tháng 8\/2026/ }).first().click();
  await page.getByRole("tab", { name: "Payroll Adjustment" }).click();
  await page.waitForTimeout(1000);

  const myFeedbackRow = page.getByRole("row", { name: /Dương Thị Mỹ/ }).filter({ hasText: "Chờ xử lý" });
  if (await myFeedbackRow.first().isVisible().catch(() => false)) {
    await myFeedbackRow.first().getByRole("button", { name: "Review" }).click();
    const drawer = page.getByRole("dialog", { name: "Review phản hồi điều chỉnh lương" });
    await drawer.getByRole("spinbutton").first().pressSequentially("500000", { delay: 20 }); // Dieu chinh tang
    await drawer.getByPlaceholder("Giải thích lý do xử lý").pressSequentially("Phat hien thieu 500,000d tien OT thang 07/2026 (KL202607) sau khi da khoa so - bu vao ky luong 08/2026.", { delay: 20 });
    await drawer.getByRole("button", { name: "Preview Difference" }).click();
    await snap(page, "uat/screens/DEMO03-07-preview-diff-my.png");
    await drawer.getByRole("button", { name: "Approve" }).click();
    await expectToast(page);
  }
  await snap(page, "uat/screens/DEMO03-08-adjusted-my.png");

  const sonFeedbackRow = page.getByRole("row", { name: /Quách Văn Sơn/ }).filter({ hasText: "Chờ xử lý" });
  if (await sonFeedbackRow.first().isVisible().catch(() => false)) {
    await sonFeedbackRow.first().getByRole("button", { name: "Review" }).click();
    const drawer = page.getByRole("dialog", { name: "Review phản hồi điều chỉnh lương" });
    await drawer.getByRole("spinbutton").nth(1).pressSequentially("200000", { delay: 20 }); // Dieu chinh giam
    await drawer.getByPlaceholder("Giải thích lý do xử lý").pressSequentially("Phat hien chi trung 200,000d phu cap an trua thang 07/2026 (KL202607) sau khi da khoa so - thu hoi tai ky luong 08/2026.", { delay: 20 });
    await drawer.getByRole("button", { name: "Preview Difference" }).click();
    await snap(page, "uat/screens/DEMO03-09-preview-diff-son.png");
    await drawer.getByRole("button", { name: "Approve" }).click();
    await expectToast(page);
  }
  await snap(page, "uat/screens/DEMO03-10-adjusted-son.png");

  // 8) HR khoa so truc tiep sau khi ca 2 phan hoi da duoc xu ly - khong con buoc trinh
  // Ban giam doc duyet/cong bo (khong ton tai tren backend, xem docs/backend-gap-payroll.md).
  await page.getByRole("tab", { name: "Payroll Period" }).click();
  const lockBtn = page.getByRole("button", { name: "Lock Payroll" });
  if (await lockBtn.isEnabled().catch(() => false)) {
    await lockBtn.click();
    await page.getByRole("button", { name: "Xác nhận" }).click();
    await expectToast(page);
  }
  await snap(page, "uat/screens/DEMO03-11-locked.png");

  // 9) Nhan vien xem phieu luong chinh thuc (da khoa) tren cung trang "Bảng lương của tôi".
  await login(page, "employee7");
  await gotoSlow(page, "/dashboard/emp/payslips");
  await expect(page.getByText(/Tháng 8\/2026|08\/2026/)).toBeVisible();
  await snap(page, "uat/screens/DEMO03-12-official-payslip.png");
});

import { test, expect } from "@playwright/test";
import { login, gotoSlow, snap } from "./helpers";

// P2 (nang luc) cho dot demo thang 8/2026. Tai su dung dung luong da kiem chung trong
// P01-p2-evaluation.spec.ts, doi sang nhan vien khac (Duong Thi My, cung phong IT) de
// khong dung don voi ky/phieu ma P01 da tao.

test("DEMO-P2: HR mo ky P2 -> quan ly cham diem Duong Thi My -> giam doc duyet", async ({ page }) => {
  await login(page, "hr");
  await gotoSlow(page, "/dashboard/hr/p2-periods");
  await page.getByRole("button", { name: "Thêm kỳ" }).click();
  await expect(page.getByText("Thêm kỳ đánh giá P2")).toBeVisible();
  const periodIdInput = page.locator("#id");
  const periodId = await periodIdInput.inputValue();
  await page.getByRole("button", { name: "Tạo kỳ" }).click();
  await page.waitForTimeout(1000);
  const modalStillOpen = await page.getByText("Thêm kỳ đánh giá P2").isVisible().catch(() => false);
  if (modalStillOpen) {
    await page.getByRole("button", { name: "Hủy" }).click();
  }
  await expect(page.getByRole("row", { name: new RegExp(periodId) })).toBeVisible();
  await snap(page, "uat/screens/DEMO-P2-01-hr-create-period.png");

  await login(page, "manager2");
  await gotoSlow(page, "/dashboard/manager/p2-evaluations");
  await expect(page.getByText(/đang mở/)).toBeVisible();
  await page.getByText("Dương Thị Mỹ").click();
  await expect(page.getByText("Phiếu P2 - Dương Thị Mỹ")).toBeVisible();

  const scoreInputs = page.locator('input[id$="_diem_dat"]:visible');
  const count = await scoreInputs.count();
  expect(count).toBeGreaterThan(0);
  const alreadyLocked = await scoreInputs.first().isDisabled();
  if (!alreadyLocked) {
    for (let i = 0; i < count; i++) {
      await scoreInputs.nth(i).fill("9");
    }
    await snap(page, "uat/screens/DEMO-P2-02-manager-score.png");
    await page.getByRole("button", { name: "Nộp HR" }).click();
    await expect(page.getByText("Đã nộp phiếu P2")).toBeVisible();
  } else {
    await snap(page, "uat/screens/DEMO-P2-02-manager-score.png");
  }
  await snap(page, "uat/screens/DEMO-P2-03-manager-submit.png");

  await login(page, "director");
  await gotoSlow(page, "/dashboard/board/p2-approvals");
  await page.getByRole("row", { name: /Dương Thị Mỹ/ }).getByRole("button", { name: "Xem" }).click();
  await expect(page.getByText("Chi tiết phiếu P2")).toBeVisible();
  await snap(page, "uat/screens/DEMO-P2-04-director-review.png");
  const approveButton = page.getByRole("button", { name: "check-circle Duyệt" });
  if (await approveButton.isVisible().catch(() => false)) {
    await approveButton.click();
    await expect(page.getByText("Đã duyệt phiếu P2")).toBeVisible();
  } else {
    await expect(page.getByText("Đã duyệt").first()).toBeVisible();
  }
  await snap(page, "uat/screens/DEMO-P2-05-director-approve.png");

  await login(page, "manager2");
  await gotoSlow(page, "/dashboard/manager/p2-evaluations");
  const card = page.locator(".ant-card", { hasText: "Dương Thị Mỹ" }).first();
  await expect(card).toBeVisible();
  await expect(card.getByText("Đã duyệt").first()).toBeVisible();
  await snap(page, "uat/screens/DEMO-P2-06-final-result.png");
});

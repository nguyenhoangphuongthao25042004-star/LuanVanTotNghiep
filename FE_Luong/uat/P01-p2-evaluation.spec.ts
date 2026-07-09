import { test, expect } from "@playwright/test";
import { login, gotoSlow, snap } from "./helpers";

// P2 competency evaluation lifecycle for the July 2026 business month.
// IT department: manager Huỳnh Thị Phượng evaluates employee Ngô Văn Linh,
// then Director Trần Thị Bình approves. Reuses existing IT criteria config
// (P2IT01-05) seeded against chuc_vu "IT" -- no new config needed.
//
// Finding (not fixed -- documented, see Business Demonstration Summary):
// the P2 module has no self-evaluation step, no "generate employee list/
// forms" step, and no HR "calculate score / publish / reopen" step -- the
// weighted score is computed live from the manager's inputs and finalized
// the moment Director/HR clicks "Duyệt" (Approve). This test exercises the
// real, current lifecycle rather than the fuller one implied by the brief.

test("P01: HR opens P2 period -> manager scores employee -> director approves -> result visible", async ({ page }) => {
  await login(page, "hr");
  await gotoSlow(page, "/dashboard/hr/p2-periods");
  await page.getByRole("button", { name: "Thêm kỳ" }).click();
  await expect(page.getByText("Thêm kỳ đánh giá P2")).toBeVisible();
  const periodIdInput = page.locator("#id");
  const periodId = await periodIdInput.inputValue();
  await page.getByRole("button", { name: "Tạo kỳ" }).click();
  // Idempotent: if this period id was already created by an earlier run today,
  // the backend rejects the duplicate id and the modal stays open -- that's fine,
  // the period already exists and is what we want to reuse.
  await page.waitForTimeout(1000);
  const modalStillOpen = await page.getByText("Thêm kỳ đánh giá P2").isVisible().catch(() => false);
  if (modalStillOpen) {
    await page.getByRole("button", { name: "Hủy" }).click();
  }
  await expect(page.getByRole("row", { name: new RegExp(periodId) })).toBeVisible();
  await snap(page, "uat/screens/P01-01-hr-create-period.png");

  await login(page, "manager2");
  await gotoSlow(page, "/dashboard/manager/p2-evaluations");
  await expect(page.getByText(/đang mở/)).toBeVisible();
  await page.getByText("Ngô Văn Linh").click();
  await expect(page.getByText("Phiếu P2 - Ngô Văn Linh")).toBeVisible();

  const scoreInputs = page.locator('input[id$="_diem_dat"]:visible');
  const count = await scoreInputs.count();
  expect(count).toBeGreaterThan(0);
  const alreadyLocked = await scoreInputs.first().isDisabled();
  if (!alreadyLocked) {
    for (let i = 0; i < count; i++) {
      await scoreInputs.nth(i).fill("8");
    }
    await snap(page, "uat/screens/P01-02-manager-score.png");
    await page.getByRole("button", { name: "Nộp HR" }).click();
    await expect(page.getByText("Đã nộp phiếu P2")).toBeVisible();
  } else {
    // Already submitted by an earlier run today -- reuse that evidence (score 8/10 each).
    await snap(page, "uat/screens/P01-02-manager-score.png");
  }
  await snap(page, "uat/screens/P01-03-manager-submit.png");

  await login(page, "director");
  await gotoSlow(page, "/dashboard/board/p2-approvals");
  await page.getByRole("row", { name: /Ngô Văn Linh/ }).getByRole("button", { name: "Xem" }).click();
  await expect(page.getByText("Chi tiết phiếu P2")).toBeVisible();
  await snap(page, "uat/screens/P01-04-director-review.png");
  const approveButton = page.getByRole("button", { name: "check-circle Duyệt" });
  if (await approveButton.isVisible().catch(() => false)) {
    await approveButton.click();
    await expect(page.getByText("Đã duyệt phiếu P2")).toBeVisible();
  } else {
    // Already approved by an earlier run today.
    await expect(page.getByText("Đã duyệt").first()).toBeVisible();
  }
  await snap(page, "uat/screens/P01-05-director-approve.png");

  await login(page, "manager2");
  await gotoSlow(page, "/dashboard/manager/p2-evaluations");
  const linhCard = page.locator(".ant-card", { hasText: "Ngô Văn Linh" }).first();
  await expect(linhCard).toBeVisible();
  await expect(linhCard.getByText("Đã duyệt")).toBeVisible();
  await snap(page, "uat/screens/P01-06-final-result.png");

  console.log(`P2 period created: ${periodId}`);
});

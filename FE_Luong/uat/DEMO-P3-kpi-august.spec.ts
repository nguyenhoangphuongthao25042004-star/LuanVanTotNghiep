import { test, expect, Page } from "@playwright/test";
import { login, gotoSlow, snap } from "./helpers";
import { Role } from "./accounts";

// KPI P3 thang 8/2026 qua dung giao dien that: truong phong giao KPI dau thang cho
// nhan vien -> gui nhan vien kiem tra (cham diem, cong khai) -> chot phong ban ->
// gui Ban Giam doc -> Ban Giam doc duyet.

async function setAugustFilter(page: Page) {
  const thangInput = page.locator(".ant-input-number-input").nth(1);
  await thangInput.click({ force: true });
  await thangInput.fill("8");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(800);
}

async function assignAndApproveKpi(page: Page, managerRole: Role, employeeName: string, diem: number) {
  await login(page, managerRole);
  await gotoSlow(page, "/dashboard/manager/p3-evaluations");
  await setAugustFilter(page);

  const card = page.locator(".ant-card", { hasText: employeeName }).last();
  await expect(card).toBeVisible();
  const createOrView = card.getByRole("button", { name: /Tạo KPI|Điều chỉnh|Xem KPI/ });
  const alreadyHasForm = (await createOrView.textContent())?.includes("Xem KPI");
  await createOrView.click();

  if (!alreadyHasForm) {
    await expect(page.getByText("Tạo KPI đầu tháng")).toBeVisible();
    await page.getByRole("button", { name: "Thêm tiêu chí" }).click();
    await page.getByLabel("Tên tiêu chí KPI").fill("Hoàn thành công việc đúng hạn");
    await page.getByLabel("Trọng số").fill("100");
    await page.getByLabel("Target").fill("100");
    await page.getByRole("button", { name: "Lưu KPI" }).click();
    await expect(page.getByText("Đã lưu KPI đầu tháng")).toBeVisible();
  }
  await snap(page, `uat/screens/DEMO-P3-01-assigned-${employeeName.replace(/\s/g, "-")}.png`);

  // Gui nhan vien kiem tra (cham diem + cong khai).
  await gotoSlow(page, "/dashboard/manager/p3-evaluations");
  await setAugustFilter(page);
  const evalButton = page.getByRole("row", { name: new RegExp(employeeName) }).getByRole("button", { name: "Gửi nhân viên kiểm tra" });
  if (await evalButton.isEnabled().catch(() => false)) {
    await evalButton.click();
    const dialog = page.locator(".ant-modal:visible").last();
    const scoreInputs = dialog.locator('input[id$="_diem_dat"]:visible');
    const scoreCount = await scoreInputs.count();
    for (let i = 0; i < scoreCount; i++) {
      await scoreInputs.nth(i).fill(String(diem));
    }
    await dialog.getByRole("button", { name: "Gửi nhân viên kiểm tra" }).click();
    await expect(page.getByText("Đã gửi kết quả KPI cho nhân viên xem và phản hồi")).toBeVisible();
  }
  await snap(page, `uat/screens/DEMO-P3-02-scored-${employeeName.replace(/\s/g, "-")}.png`);

  // Chot phong ban.
  const lockButton = page.getByRole("row", { name: new RegExp(employeeName) }).getByRole("button", { name: "Chốt phòng" });
  if (await lockButton.isEnabled().catch(() => false)) {
    await lockButton.click();
    await expect(page.getByText("Đã chốt KPI phòng ban")).toBeVisible();
  }
  await snap(page, `uat/screens/DEMO-P3-03-department-locked-${employeeName.replace(/\s/g, "-")}.png`);

  // Gui Ban Giam doc.
  const submitButton = page.getByRole("row", { name: new RegExp(employeeName) }).getByRole("button", { name: "Gửi BGD" });
  if (await submitButton.isEnabled().catch(() => false)) {
    await submitButton.click();
    await expect(page.getByText("Đã gửi KPI đã chốt phòng ban cho Ban Giám đốc")).toBeVisible();
  }
  await snap(page, `uat/screens/DEMO-P3-04-submitted-${employeeName.replace(/\s/g, "-")}.png`);
}

test("DEMO-P3a: KPI P3 - Duong Thi My (IT)", async ({ page }) => {
  await assignAndApproveKpi(page, "manager2", "Dương Thị Mỹ", 88);
});

test("DEMO-P3b: KPI P3 - Ngo Van Linh (IT)", async ({ page }) => {
  await assignAndApproveKpi(page, "manager2", "Ngô Văn Linh", 105);
});

test("DEMO-P3c: KPI P3 - Quach Van Son (HCNS)", async ({ page }) => {
  await assignAndApproveKpi(page, "manager", "Quách Văn Sơn", 95);
});

test("DEMO-P3d: KPI P3 - Vu Thi Oanh (KD)", async ({ page }) => {
  await assignAndApproveKpi(page, "manager3", "Vũ Thị Oanh", 82);
});

test("DEMO-P3e: KPI P3 - Luong Van Tin (HCNS)", async ({ page }) => {
  await assignAndApproveKpi(page, "manager", "Lương Văn Tín", 90);
});

test("DEMO-P3f: Ban Giam doc duyet het KPI P3 dang cho", async ({ page }) => {
  await login(page, "director");
  await gotoSlow(page, "/dashboard/board/p3-approvals");
  await setAugustFilter(page);
  const approveAllButton = page.getByRole("button", { name: /Duyệt hết/ });
  if (await approveAllButton.isEnabled().catch(() => false)) {
    await approveAllButton.click();
    await page.getByRole("button", { name: "Duyệt hết", exact: true }).click();
    await page.waitForTimeout(1500);
  }
  await snap(page, "uat/screens/DEMO-P3-05-board-approved-all.png");
});

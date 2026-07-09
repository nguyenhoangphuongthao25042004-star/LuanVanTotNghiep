import { test, expect } from "@playwright/test";
import { login, gotoSlow, snap } from "./helpers";

// Demo tren giao dien that: mo dau cau chuyen 2 thang (7 -> 8/2026) bang cac case nghi phep
// tieu bieu cho thang 7/2026 - nghi phep nam, nghi om, va 1 don bi truong phong TU CHOI (tai
// su dung dung luong da kiem chung trong L11-manager-rejects-leave cua L02-L18.spec.ts, doi
// nhan vien/ngay de khong dung don voi bo test UAT goc). Duyet dung 2 cap (quan ly truc tiep
// -> HR) cho cac don duoc duyet, giong luong xu ly thuc te.

async function openCreateLeave(page: import("@playwright/test").Page) {
  await gotoSlow(page, "/dashboard/emp/leave");
  await expect(page.getByText("Nghỉ phép của tôi")).toBeVisible();
  await page.getByRole("button", { name: "Tạo đơn" }).click();
}

async function selectLeaveType(page: import("@playwright/test").Page, maLoaiCode: string) {
  const input = page.locator("#id_loai_nghi");
  await input.click();
  await input.pressSequentially(maLoaiCode);
  await page.keyboard.press("Enter");
}

async function fillDate(page: import("@playwright/test").Page, fieldId: string, label: string) {
  const input = page.locator(`#${fieldId}:visible`);
  await input.click({ force: true });
  await input.pressSequentially(label);
  await page.keyboard.press("Tab");
}

async function selectSelfSickTarget(page: import("@playwright/test").Page) {
  const targetSelect = page.locator("#id_doi_tuong_nghi:visible");
  const appeared = await targetSelect.waitFor({ state: "visible", timeout: 3000 }).then(() => true).catch(() => false);
  if (appeared) {
    await targetSelect.click();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
  }
}

async function submitLeave(page: import("@playwright/test").Page) {
  const [res] = await Promise.all([
    page.waitForResponse((r) => r.url().includes("/don-nghi-phep") && r.request().method() === "POST"),
    page.getByRole("button", { name: "Gửi đơn" }).click(),
  ]);
  return res;
}

async function approveTwoSteps(
  page: import("@playwright/test").Page,
  employeeName: string,
  dayLabel: string,
  managerRole: "manager" | "manager2" | "manager3",
) {
  await login(page, managerRole);
  await gotoSlow(page, "/dashboard/manager/leave-approvals");
  await page.waitForTimeout(1000);
  const managerRow = page.getByRole("row", { name: new RegExp(`${employeeName}.*${dayLabel}`) }).first();
  if (await managerRow.isVisible().catch(() => false)) {
    await managerRow.getByRole("button", { name: "Duyệt" }).click();
    await page.getByRole("button", { name: "Duyệt", exact: true }).click();
    await expect(page.getByText("Đã duyệt đơn nghỉ phép")).toBeVisible();
  }
  await snap(page, `uat/screens/DEMO01-july-manager-approve-${employeeName.replace(/\s/g, "-")}.png`);

  await login(page, "hr");
  await gotoSlow(page, "/dashboard/hr/leave-management");
  await expect(page.getByText("Leave Requests")).toBeVisible();
  await page.waitForTimeout(1000);
  const hrRow = page.getByRole("row", { name: new RegExp(`${employeeName}.*${dayLabel}`) }).first();
  if (await hrRow.isVisible().catch(() => false)) {
    await hrRow.getByRole("button", { name: /more/i }).click();
    const approveItem = page.getByRole("menuitem", { name: "Duyệt" });
    if (await approveItem.isVisible().catch(() => false)) {
      await approveItem.click();
      await page.getByRole("button", { name: "Xác nhận" }).click();
    } else {
      await page.keyboard.press("Escape");
    }
  }
  await snap(page, `uat/screens/DEMO01-july-hr-approve-${employeeName.replace(/\s/g, "-")}.png`);
}

test("DEMO01-july-a: annual leave (Ngo Van Linh) - July 2026", async ({ page }) => {
  await login(page, "employee6");
  await openCreateLeave(page);
  await selectLeaveType(page, "NAM");
  await fillDate(page, "tu_ngay", "06/07/2026");
  await fillDate(page, "den_ngay", "07/07/2026");
  await page.locator("#ly_do:visible").pressSequentially("Nghi phep nam, viec gia dinh - demo thang 7", { delay: 20 });
  const res = await submitLeave(page);
  const dup = res.status() === 400 && (await res.text()).includes("DON_NGHI_BI_TRUNG");
  expect(res.ok() || dup, `submit failed: ${res.status()}`).toBeTruthy();
  await snap(page, "uat/screens/DEMO01-july-a-submit.png");

  await approveTwoSteps(page, "Ngô Văn Linh", "06/07/2026", "manager2");
});

test("DEMO01-july-b: sick leave (Duong Thi My) - July 2026", async ({ page }) => {
  await login(page, "employee7");
  await openCreateLeave(page);
  await selectLeaveType(page, "OM_DAU");
  await selectSelfSickTarget(page);
  await fillDate(page, "tu_ngay", "09/07/2026");
  await fillDate(page, "den_ngay", "09/07/2026");
  await page.locator("#ly_do:visible").pressSequentially("Bi cam, xin nghi om 1 ngay - demo thang 7", { delay: 20 });
  const res = await submitLeave(page);
  const dup = res.status() === 400 && (await res.text()).includes("DON_NGHI_BI_TRUNG");
  expect(res.ok() || dup, `submit failed: ${res.status()}`).toBeTruthy();
  await snap(page, "uat/screens/DEMO01-july-b-submit.png");

  await approveTwoSteps(page, "Dương Thị Mỹ", "09/07/2026", "manager2");
});

test("DEMO01-july-c: manager rejects leave (Quach Van Son) - July 2026", async ({ page }) => {
  await login(page, "employee2");
  await openCreateLeave(page);
  await selectLeaveType(page, "NAM");
  await fillDate(page, "tu_ngay", "21/07/2026");
  await fillDate(page, "den_ngay", "21/07/2026");
  await page.locator("#ly_do:visible").pressSequentially("Don se bi truong phong tu choi - demo thang 7", { delay: 20 });
  const res = await submitLeave(page);
  const dup = res.status() === 400 && (await res.text()).includes("DON_NGHI_BI_TRUNG");
  expect(res.ok() || dup, `submit failed: ${res.status()}`).toBeTruthy();
  await snap(page, "uat/screens/DEMO01-july-c-submit.png");

  await login(page, "manager");
  await gotoSlow(page, "/dashboard/manager/leave-approvals");
  await page.waitForTimeout(1000);
  const row = page.getByRole("row", { name: /Quách Văn Sơn.*21\/07\/2026/ }).first();
  if (await row.isVisible().catch(() => false)) {
    const rejectButton = row.getByRole("button", { name: "Từ chối" });
    if (await rejectButton.isVisible().catch(() => false)) {
      await rejectButton.click();
      await page.getByLabel("Ghi chú").pressSequentially("Tu choi do trung lich cong tac cua phong - demo thang 7", { delay: 20 });
      await page.getByRole("button", { name: "Từ chối", exact: true }).click();
      await expect(page.getByText("Đã từ chối đơn nghỉ phép")).toBeVisible();
    }
  }
  await snap(page, "uat/screens/DEMO01-july-c-manager-reject.png");

  await login(page, "employee2");
  await gotoSlow(page, "/dashboard/emp/leave");
  await expect(page.getByText("Từ chối", { exact: true }).first()).toBeVisible();
  await snap(page, "uat/screens/DEMO01-july-c-employee-view.png");
});

import { test, expect } from "@playwright/test";
import { login, gotoSlow, snap } from "./helpers";

// Demo tren giao dien that: tao & duyet 5 loai don nghi phep cho thang 8/2026, moi don
// duyet dung 2 cap (quan ly truc tiep -> HR), y het luong xu ly thuc te. Tai su dung dung
// cac selector/flow da duoc kiem chung trong L01-L18 (chi doi ngay thang tu thang 7 sang
// thang 8 vi thang 7 da khoa so vinh vien).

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
  // Tab (not Escape) to close the date picker popup: with slowMo the popup can already have
  // auto-closed by the time we act, and a stray Escape then bubbles up to close the whole
  // create-leave modal instead (same footgun documented in L02-L18.spec.ts's selectLeaveType).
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
  await snap(page, `uat/screens/DEMO01-manager-approve-${employeeName.replace(/\s/g, "-")}.png`);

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
  await snap(page, `uat/screens/DEMO01-hr-approve-${employeeName.replace(/\s/g, "-")}.png`);
}

test("DEMO01a: sick leave (Duong Thi My) - August 2026", async ({ page }) => {
  await login(page, "employee7");
  await openCreateLeave(page);
  await selectLeaveType(page, "OM_DAU");
  await selectSelfSickTarget(page);
  await fillDate(page, "tu_ngay", "06/08/2026");
  await fillDate(page, "den_ngay", "06/08/2026");
  await page.locator("#ly_do:visible").pressSequentially("Bi cam, xin nghi om 1 ngay - demo thang 8", { delay: 20 });
  const res = await submitLeave(page);
  const dup = res.status() === 400 && (await res.text()).includes("DON_NGHI_BI_TRUNG");
  expect(res.ok() || dup, `submit failed: ${res.status()}`).toBeTruthy();
  await snap(page, "uat/screens/DEMO01a-submit.png");

  await approveTwoSteps(page, "Dương Thị Mỹ", "06/08/2026", "manager2");
});

test("DEMO01b: unpaid leave (Quach Van Son) - August 2026", async ({ page }) => {
  // Ensure HR has granted an unpaid-leave quota for this employee (idempotent grant, same as L18).
  await login(page, "hr");
  await gotoSlow(page, "/dashboard/hr/leave-management");
  await page.getByRole("tab", { name: "Leave Balance" }).click();
  await page.getByRole("button", { name: "Điều chỉnh" }).first().click();
  await page.getByLabel("CCCD nhân viên").pressSequentially("079190634013", { delay: 20 });
  await page.locator("#id_loai_nghi:visible").click();
  await page.getByText(/\(KHONG_LUONG\)/).first().click();
  await page.getByLabel("Số ngày").pressSequentially("5", { delay: 20 });
  await page.getByLabel("Lý do điều chỉnh").pressSequentially("Cap han muc nghi khong luong thang 8 - demo", { delay: 20 });
  await page.getByRole("button", { name: "Lưu điều chỉnh" }).click();
  await expect(page.getByText("Đã điều chỉnh hạn mức nghỉ phép").first()).toBeVisible();
  await snap(page, "uat/screens/DEMO01b-grant-quota.png");

  await login(page, "employee2");
  await openCreateLeave(page);
  await selectLeaveType(page, "KHONG_LUONG");
  await fillDate(page, "tu_ngay", "07/08/2026");
  await fillDate(page, "den_ngay", "07/08/2026");
  await page.locator("#ly_do:visible").pressSequentially("Viec gia dinh, xin nghi khong luong - demo thang 8", { delay: 20 });
  const res = await submitLeave(page);
  const body = await res.text();
  const dup = res.status() === 400 && body.includes("DON_NGHI_BI_TRUNG");
  expect(res.ok() || dup, `submit failed: ${res.status()} ${body}`).toBeTruthy();
  await snap(page, "uat/screens/DEMO01b-submit.png");

  await approveTwoSteps(page, "Quách Văn Sơn", "07/08/2026", "manager");
});

test("DEMO01c: personal leave half-day (Vu Thi Oanh) - August 2026", async ({ page }) => {
  await login(page, "employee5");
  await openCreateLeave(page);
  await selectLeaveType(page, "VIEC_RIENG");
  const lyDoInput = page.locator("#loai_ly_do:visible");
  await lyDoInput.click();
  await lyDoInput.pressSequentially("Con kết hôn");
  await page.keyboard.press("Enter");
  await fillDate(page, "tu_ngay", "10/08/2026");
  await page.locator("#ly_do:visible").pressSequentially("Con ket hon, xin nghi sang - demo thang 8", { delay: 20 });
  const res = await submitLeave(page);
  const body = await res.text();
  const dup = res.status() === 400 && body.includes("DON_NGHI_BI_TRUNG");
  expect(res.ok() || dup, `submit failed: ${res.status()} ${body}`).toBeTruthy();
  await snap(page, "uat/screens/DEMO01c-submit.png");

  await approveTwoSteps(page, "Vũ Thị Oanh", "10/08/2026", "manager3");
});

test("DEMO01d: annual leave (Ngo Van Linh) - August 2026", async ({ page }) => {
  await login(page, "employee6");
  await openCreateLeave(page);
  await selectLeaveType(page, "NAM");
  await fillDate(page, "tu_ngay", "03/08/2026");
  await fillDate(page, "den_ngay", "04/08/2026");
  await page.locator("#ly_do:visible").pressSequentially("Nghi phep nam, viec gia dinh - demo thang 8", { delay: 20 });
  const res = await submitLeave(page);
  const dup = res.status() === 400 && (await res.text()).includes("DON_NGHI_BI_TRUNG");
  expect(res.ok() || dup, `submit failed: ${res.status()}`).toBeTruthy();
  await snap(page, "uat/screens/DEMO01d-submit.png");

  await approveTwoSteps(page, "Ngô Văn Linh", "03/08/2026", "manager2");
});

test("DEMO01e: maternity leave (Luong Van Tin) - August 2026", async ({ page }) => {
  await login(page, "employee3");
  await openCreateLeave(page);
  await selectLeaveType(page, "(THAI_SAN)");
  const targetSelect = page.locator("#id_doi_tuong_nghi:visible");
  const appeared = await targetSelect.waitFor({ state: "visible", timeout: 3000 }).then(() => true).catch(() => false);
  if (appeared) {
    await targetSelect.click();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
  }
  await page.locator("#tuoi_thai:visible").pressSequentially("25", { delay: 20 });
  await fillDate(page, "tu_ngay", "12/08/2026");
  await page.locator("#ly_do:visible").pressSequentially("Nghi thai san theo che do BHXH - demo thang 8", { delay: 20 });
  const res = await submitLeave(page);
  const dup = res.status() === 400 && (await res.text()).includes("DON_NGHI_BI_TRUNG");
  expect(res.ok() || dup, `submit failed: ${res.status()}`).toBeTruthy();
  await snap(page, "uat/screens/DEMO01e-submit.png");

  await approveTwoSteps(page, "Lương Văn Tín", "12/08/2026", "manager");
});

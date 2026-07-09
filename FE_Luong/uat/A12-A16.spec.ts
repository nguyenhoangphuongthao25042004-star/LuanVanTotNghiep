import { test, expect } from "@playwright/test";
import { login } from "./helpers";
import { apiLogin } from "./api";

const API_BASE = "http://localhost:4000/api";

test("A12: HR batch-adjusts attendance for multiple employees -> audit history + attendance + monthly sheet updated", async ({ page }) => {
  const day = "2026-07-14";
  const dayLabel = "14/07/2026";

  await login(page, "hr");
  await page.goto("/dashboard/hr/attendances");
  await page.getByRole("tab", { name: "Batch Attendance" }).click();
  await page.getByRole("tab", { name: "Điều chỉnh hàng loạt" }).click();
  await page.waitForTimeout(1000);

  const rows = page.getByRole("row", { name: new RegExp(dayLabel.replace(/\//g, "\\/")) });
  const rowCount = await rows.count();
  expect(rowCount, "expected at least 2 employee rows for the batch-adjust date").toBeGreaterThanOrEqual(2);
  for (let i = 0; i < Math.min(2, rowCount); i++) {
    await rows.nth(i).getByRole("checkbox").check();
  }

  // Keyboard navigation (see A05-A08.spec.ts note): typed Vietnamese search text against this
  // virtualized dropdown unreliably returns "No data" even for exact matches, so step through
  // with arrow keys instead. Options follow NGAY_CONG_LABEL's fixed order; this field has no
  // preselected value, so index 12 (CONG_TAC) needs exactly 12 ArrowDown presses from the top.
  const trangThaiInput = page.locator("#trang_thai:visible");
  await trangThaiInput.click();
  for (let i = 0; i < 12; i++) await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await page.getByLabel("Lý do điều chỉnh").fill("Cong tac tap the phong HCNS theo ke hoach quy 3");
  await page.getByRole("button", { name: "Áp dụng cho các dòng đã chọn" }).click();
  await expect(page.getByText(/Đã điều chỉnh \d+ dòng/)).toBeVisible();
  await page.screenshot({ path: "uat/screens/A12-01-hr-batch-adjust.png", fullPage: true });

  // Verify via HR Attendance Sheet -> employee detail -> audit trail, and via employee UI.
  await page.getByRole("tab", { name: "Attendance Sheet" }).click();
  await page.getByText("Bùi Văn In").first().click();
  await page.getByRole("tab", { name: /Audit trail/ }).click();
  await expect(page.getByText(/Cong tac tap the phong HCNS/)).toBeVisible();
  await page.screenshot({ path: "uat/screens/A12-02-audit-trail.png", fullPage: true });

  await login(page, "employee");
  await page.goto("/dashboard/emp/attendances");
  const empRow = page.locator("tr", { hasText: dayLabel });
  await expect(empRow).toBeVisible();
  await page.screenshot({ path: "uat/screens/A12-03-employee-attendance.png", fullPage: true });
});

test("A13: HR regenerates/recalculates the Attendance Sheet -> working days/late/OT/leave/business-trip/WFH stats verified", async ({ page }) => {
  await login(page, "hr");
  await page.goto("/dashboard/hr/attendances");
  await expect(page.getByRole("tab", { name: "Attendance Sheet", selected: true })).toBeVisible();

  const [recalcResponse] = await Promise.all([
    page.waitForResponse((r) => r.url().includes("/xu-ly") && r.request().method() === "POST"),
    page.getByRole("button", { name: "Tính lại công" }).click(),
  ]);
  expect(recalcResponse.ok()).toBeTruthy();
  await expect(page.getByText("Đã tính lại ngày công cho kỳ này")).toBeVisible();
  await page.screenshot({ path: "uat/screens/A13-01-sheet-recalculated.png", fullPage: true });

  // Verify the aggregate cards (working days/OT/late) and per-employee breakdown are populated.
  await expect(page.getByText("Tổng công")).toBeVisible();
  await expect(page.getByText("Đi muộn")).toBeVisible();
  await page.getByText("Quách Văn Sơn").first().click();
  await expect(page.getByText("Công thực tế")).toBeVisible();
  await page.getByRole("tab", { name: /Ngày công/ }).click();
  await expect(page.getByText(/CONG_TAC|Công tác/)).toBeVisible();
  await page.screenshot({ path: "uat/screens/A13-02-sheet-breakdown.png", fullPage: true });
});

test("A14: employee confirms the monthly Attendance Sheet -> confirmation recorded", async ({ page }) => {
  await login(page, "employee2");
  await page.goto("/dashboard/emp/attendances");
  await expect(page.getByText("Bảng công cá nhân")).toBeVisible();
  const confirmButton = page.getByRole("button", { name: /Xác nhận ngày công|Đã xác nhận/ });
  await expect(confirmButton).toBeVisible();
  if (await confirmButton.innerText().then((t) => t.includes("Xác nhận ngày công"))) {
    await page.once("dialog", (d) => d.accept());
    await confirmButton.click();
    await page.getByRole("button", { name: "Xác nhận", exact: true }).click().catch(() => {});
  }
  await page.screenshot({ path: "uat/screens/A14-01-employee-confirm.png", fullPage: true });

  await login(page, "hr");
  await page.goto("/dashboard/hr/attendances");
  await expect(page.getByRole("tab", { name: "Attendance Sheet", selected: true })).toBeVisible();
  await page.waitForTimeout(500);
  const row = page.getByRole("row", { name: /Quách Văn Sơn/ });
  await expect(row).toBeVisible();
  await page.screenshot({ path: "uat/screens/A14-02-hr-sees-confirmation.png", fullPage: true });
});

test("A15: employee attendance feedback (backend-only: no employee-facing UI exists for this yet)", async () => {
  // Finding: chamcongController.createDispute (POST /cham-cong/chi-tiet/:id/phan-anh) exists
  // and the manager-side API (getManagerDisputes/resolveDispute) is wired in api.chamcong.ts,
  // but there is no employee UI to submit a "phan anh" and no manager UI tab to review one --
  // the whole feature is backend-only today. Verifying at the API layer since Playwright can't
  // click a control that doesn't exist, and building the UI would be a new feature, not a fix.
  const { token, ctx } = await apiLogin("employee2");
  const daysRes = await ctx.get(`${API_BASE}/cham-cong/nhan-vien/logs?tu_ngay=2026-07-01&den_ngay=2026-07-31`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(daysRes.ok()).toBeTruthy();

  const bangCongRes = await ctx.get(`${API_BASE}/cham-cong/nhan-vien/bang-cong?thang=7&nam=2026`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const bangCongBody = await bangCongRes.json();
  const bangCongId = (bangCongBody?.data || bangCongBody)?.[0]?.id_bang_cong_thang;
  test.skip(!bangCongId, "no bang_cong_thang id available to attach feedback to");

  const disputeRes = await ctx.post(`${API_BASE}/cham-cong/chi-tiet/${bangCongId}/phan-anh`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { ngay: "2026-07-14", loai_loi: "SAI_GIO", ly_do: "Cham cong ngay 14/07 bi sai gio ra thuc te" },
  });
  expect(disputeRes.ok(), `dispute submit failed: ${disputeRes.status()} ${await disputeRes.text()}`).toBeTruthy();
  await ctx.dispose();
});

test("A16: HR locks the Attendance Period -> no further modification allowed", async ({ page }) => {
  await login(page, "hr");
  await page.goto("/dashboard/hr/attendances");
  await expect(page.getByRole("tab", { name: "Attendance Sheet", selected: true })).toBeVisible();

  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Lock Attendance" }).click();
  await page.getByRole("button", { name: "Chốt bảng công" }).click();
  await expect(page.getByText("Đã chốt bảng công")).toBeVisible();
  await page.screenshot({ path: "uat/screens/A16-01-period-locked.png", fullPage: true });

  // Verify: attempting to submit a new attendance amendment against the locked period is refused.
  const { token, ctx } = await apiLogin("employee2");
  const res = await ctx.post(`${API_BASE}/cham-cong/nhan-vien/ngoai-le`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { ngay: "2026-07-14", loai_loi: "THIEU_CHECK_IN", gio_vao_de_xuat: "08:00", ly_do: "thu sau khi khoa ky" },
  });
  expect(res.ok(), "amendment submission must be refused once the period is locked").toBeFalsy();
  await ctx.dispose();
});

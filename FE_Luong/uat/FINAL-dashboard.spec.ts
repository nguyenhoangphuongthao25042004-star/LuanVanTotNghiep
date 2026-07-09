import { test } from "@playwright/test";
import { login, snap } from "./helpers";

// Final milestone: open the HR dashboard after the July 2026 business month closes out,
// showing attendance, leave, P2, and payroll all reflected together.
test("FINAL: HR dashboard reflects the completed July 2026 business month", async ({ page }) => {
  await login(page, "hr");
  await page.goto("/dashboard/hr");
  await page.waitForTimeout(1500);
  await snap(page, "uat/screens/FINAL-01-hr-dashboard.png");
});

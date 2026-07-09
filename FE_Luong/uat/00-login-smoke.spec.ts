import { test } from "@playwright/test";
import { login, snap } from "./helpers";
import { ACCOUNTS, Role } from "./accounts";

for (const role of Object.keys(ACCOUNTS) as Role[]) {
  test(`login smoke: ${role}`, async ({ page }) => {
    await login(page, role);
    await snap(page, `uat/screens/00-login-${role}.png`);
  });
}

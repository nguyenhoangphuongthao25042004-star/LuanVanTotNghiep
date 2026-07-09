import { Page, expect } from "@playwright/test";
import { ACCOUNTS, Role } from "./accounts";

// Slow, human-paced navigation: wait for the SPA to actually finish loading (network idle)
// and hold a beat so a person watching the demo sees the rendered screen, instead of the
// next action firing the instant the URL changes while the page is still blank/loading.
const PACE_MS = Number(process.env.DEMO_PACE_MS || 2200);

export async function settle(page: Page, ms: number = PACE_MS) {
  // "networkidle" is unreliable against the Vite dev server: its HMR websocket stays open
  // continuously, so the page can look like it never goes network-idle, causing flaky hangs/
  // internal errors under repeated rapid navigation. "load" is a one-shot, deterministic signal
  // -- the explicit timeout below is what actually gives the human-watching pause anyway.
  await page.waitForLoadState("load").catch(() => {});
  await page.waitForTimeout(ms);
}

export async function gotoSlow(page: Page, url: string) {
  await page.goto(url);
  await settle(page);
}

// Every meaningful demo milestone takes a screenshot right after it happens -- that's the
// natural point to hold the screen for a human watching, instead of the next action firing
// the instant the assertion above it resolves. Centralizing the pause here (rather than
// scattering waitForTimeout calls after every click) covers the whole demo from one place.
export async function snap(page: Page, path: string, opts: { fullPage?: boolean } = {}) {
  await page.screenshot({ path, fullPage: opts.fullPage ?? true });
  await page.waitForTimeout(PACE_MS);
}

export async function login(page: Page, role: Role) {
  const acc = ACCOUNTS[role];
  await page.goto("/login");
  await page.evaluate(() => localStorage.clear());
  await page.goto("/login");
  await settle(page);
  await page.getByPlaceholder("Enter your username").fill(acc.username);
  await page.getByPlaceholder(/password/i).fill(acc.password);
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).not.toHaveURL(/login/, { timeout: 10000 });
  // The dashboard shell mounts and fires its own data requests right after redirect -- give it
  // time to fully render before the test's next action, so login never lands on a blank screen.
  await settle(page);
}

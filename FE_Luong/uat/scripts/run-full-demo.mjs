// Chay toan bo demo 2 thang (thang 7 -> thang 8/2026) qua UI that, theo dung thu tu ke chuyen:
// nghi phep/cham cong thang 7 (di tre, ve som, OT, quen cham cong, cac loai nghi phep, don bi
// tu choi) -> khoa cong thang 7 -> danh gia P2 thang 7 -> vong doi luong thang 7 (co phan hoi)
// -> mo thang 8 (continuity) -> nghi phep/cham cong thang 8 -> khoa cong thang 8 (bypass, vi
// chua toi ngay chot that) -> P2/P3/thuong-phat thang 8 -> vong doi luong thang 8 (bu/thu hoi
// van de tu thang 7 da khoa) -> dashboard tong ket.
//
// Chay: npm run demo:auto  (trong FE_Luong)
// Tuy chon: SLOWMO=500 npm run demo:auto  de doi toc do thao tac tren giao dien.

import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FE_ROOT = path.resolve(__dirname, "..", "..");
const BE_ROOT = path.resolve(FE_ROOT, "..", "BE_Luong");

// Human-paced defaults, deliberately decoupled:
// - SLOWMO wraps EVERY low-level browser command Playwright issues -- including each
//   individual keystroke inside pressSequentially(). At 1200ms this made typing a single
//   sentence take a minute and feel mechanically uniform ("cung", not human) rather than a
//   confident, quick action. Keep it small: just enough that clicks/typing are visibly
//   deliberate, not a robot metronome.
// - DEMO_PACE_MS (used by helpers.ts's login()/gotoSlow()/snap()) is the real "let the viewer
//   look at this" pause, applied only at meaningful milestones (after login, after navigating,
//   after each screenshot) -- this is what actually reads as a human pausing to narrate.
const SLOWMO = process.env.SLOWMO || "150";
const DEMO_PACE_MS = process.env.DEMO_PACE_MS || "2200";
const env = { ...process.env, SLOWMO, DEMO_PACE_MS };

const runPlaywright = (label, files) => {
  console.log(`\n=== [UI] ${label} (${files.join(", ")}) ===`);
  const result = spawnSync(
    "npx",
    ["playwright", "test", ...files, "--headed"],
    { cwd: FE_ROOT, env, stdio: "inherit", shell: true },
  );
  if (result.status !== 0) {
    console.error(`\nDEMO DUNG LAI: buoc "${label}" that bai (exit code ${result.status}).`);
    process.exit(result.status ?? 1);
  }
};

const runBackend = (label, idKyCong) => {
  console.log(`\n=== [BACKEND] ${label} (${idKyCong}) ===`);
  const result = spawnSync(
    "npx",
    ["tsx", "prisma/closeAttendancePeriod.ts", idKyCong],
    { cwd: BE_ROOT, env: process.env, stdio: "inherit", shell: true },
  );
  if (result.status !== 0) {
    console.error(`\nDEMO DUNG LAI: buoc backend "${label}" that bai (exit code ${result.status}).`);
    process.exit(result.status ?? 1);
  }
};

// --- Thang 7/2026 ---
runPlaywright("Nghi phep thang 7 (nam, om, tu choi)", ["uat/DEMO01-leave-july.spec.ts"]);
runPlaywright("Cham cong thang 7 (tre, som, OT, quen cham cong)", ["uat/DEMO02-attendance-july.spec.ts"]);
runBackend("Chot bang cong thang 7", "2026-07");
runPlaywright("Danh gia P2 thang 7", ["uat/P01-p2-evaluation.spec.ts"]);
runPlaywright("Vong doi luong thang 7 (co phan hoi nhan vien)", ["uat/PR01-payroll-lifecycle.spec.ts"]);
runPlaywright("Mo thang 8, xac nhan thang 5/6/7 van khoa", ["uat/PR02-next-month-continuity.spec.ts"]);

// --- Thang 8/2026 ---
runPlaywright("Nghi phep thang 8", ["uat/DEMO01-leave-august.spec.ts"]);
runPlaywright("Cham cong thang 8", ["uat/DEMO02-attendance-august.spec.ts"]);
runBackend("Chot bang cong thang 8 (bypass, chua toi ngay chot that)", "2026-08");
runPlaywright("Danh gia P2 thang 8", ["uat/DEMO-P2-evaluation-august.spec.ts"]);
runPlaywright("Danh gia KPI P3 thang 8", ["uat/DEMO-P3-kpi-august.spec.ts"]);
runPlaywright("Tong hop thuong/phat thang 8", ["uat/DEMO-thuongphat-august.spec.ts"]);
runPlaywright(
  "Vong doi luong thang 8 (bu/thu hoi van de phat sinh tu thang 7 da khoa)",
  ["uat/DEMO03-payroll-august.spec.ts"],
);

runPlaywright("Dashboard tong ket", ["uat/FINAL-dashboard.spec.ts"]);

console.log("\n=== DEMO HOAN TAT: toan bo vong doi thang 7 -> thang 8/2026 da chay xong qua UI. ===");

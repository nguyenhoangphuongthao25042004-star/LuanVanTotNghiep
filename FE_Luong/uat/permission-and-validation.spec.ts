import { test, expect } from "@playwright/test";
import { apiLogin } from "./api";
import { login } from "./helpers";

const API_BASE = "http://localhost:4000/api";

test("Permission: employee cannot access HR-only attendance endpoints", async () => {
  const { token, ctx } = await apiLogin("employee2");
  const res = await ctx.get(`${API_BASE}/cham-cong/logs`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(res.status(), "employee must be forbidden from HR-only endpoint").toBe(403);
  await ctx.dispose();
});

test("Permission: employee's token is rejected by the manager-only department attendance API", async () => {
  // Finding: the FE route /dashboard/manager/attendances has no role guard, so an employee
  // account can navigate there and see the (empty) page shell. This is non-blocking because
  // the backend API underneath still enforces the role check below, so no manager data ever
  // reaches an employee's browser -- but the missing FE guard is a real UX/defense-in-depth gap.
  const { token, ctx } = await apiLogin("employee2");
  const res = await ctx.get(`${API_BASE}/cham-cong/truong-phong/chi-tiet?thang=7&nam=2026`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(res.status(), "employee must be forbidden from manager-only department data").toBe(403);
  await ctx.dispose();
});

test("Validation: rejecting a non-pending leave request is refused (invalid workflow)", async () => {
  const { token, ctx } = await apiLogin("manager");
  // Any already-decided id from earlier scenarios; approving/rejecting twice must fail validation.
  const listRes = await ctx.get(`${API_BASE}/don-nghi-phep/quan-ly?trang_thai=DA_DUYET`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const body = await listRes.json();
  const approved = (body?.data || [])[0];
  test.skip(!approved, "no already-approved leave request available to re-decide");
  const res = await ctx.post(`${API_BASE}/don-nghi-phep/reject/${approved.id_don_nghi}`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { ghi_chu_duyet: "thu tu choi don da duyet" },
  });
  expect(res.ok(), "rejecting an already-approved leave request must be refused").toBeFalsy();
  await ctx.dispose();
});

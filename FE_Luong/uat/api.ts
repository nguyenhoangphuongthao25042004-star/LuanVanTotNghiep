import { APIRequestContext, request as pwRequest } from "@playwright/test";
import { ACCOUNTS, Role } from "./accounts";

const API_BASE = "http://localhost:4000/api";

export async function apiLogin(role: Role): Promise<{ token: string; ctx: APIRequestContext }> {
  const acc = ACCOUNTS[role];
  const ctx = await pwRequest.newContext();
  const res = await ctx.post(`${API_BASE}/auth/login`, {
    data: { ten_tai_khoan: acc.username, mat_khau: acc.password },
  });
  if (!res.ok()) throw new Error(`Login failed for ${role}: ${res.status()} ${await res.text()}`);
  const { token } = await res.json();
  return { token, ctx };
}

export async function createAttendanceLog(
  role: Role,
  params: { ngay_log: string; gio_log: string; loai_log: "CHECK_IN" | "CHECK_OUT" },
) {
  const { token, ctx } = await apiLogin(role);
  const res = await ctx.post(`${API_BASE}/cham-cong/nhan-vien/logs`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { ...params, nguon_cham_cong: "WEB" },
  });
  const body = await res.json().catch(() => ({}));
  await ctx.dispose();
  if (!res.ok()) throw new Error(`createLog failed: ${res.status()} ${JSON.stringify(body)}`);
  return body;
}

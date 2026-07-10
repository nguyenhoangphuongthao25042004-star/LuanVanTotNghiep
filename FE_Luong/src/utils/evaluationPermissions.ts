import { getRoleKey } from "./vaitro";
import type { PhieuDetailResponse } from "../types/evaluation";

// Mirrors the backend's isPrivilegedRole/isDepartmentManager split (danhGiaNangLucService.ts):
// privileged = admin/hr/giam doc/director/board (giam doc/director collapse into "board"
// via getRoleKey); "trưởng phòng" is never privileged, only ownership-scoped as a manager.
export const isPrivilegedRoleKey = (roleKey: string) =>
  roleKey === "hr" || roleKey === "admin" || roleKey === "board";

export const isManagerRoleKey = (roleKey: string) => roleKey === "manager";

export interface EvaluationRoleFlags {
  roleKey: string;
  isPrivileged: boolean;
  isManagerRole: boolean;
  isOwner: boolean;
  isAssignedManager: boolean;
}

export function getEvaluationRoleFlags(
  user: { role?: string; cccd?: string } | null,
  form?: Pick<PhieuDetailResponse, "cccd_nv" | "cccd_manager">,
): EvaluationRoleFlags {
  const roleKey = getRoleKey(user?.role);
  return {
    roleKey,
    isPrivileged: isPrivilegedRoleKey(roleKey),
    isManagerRole: isManagerRoleKey(roleKey),
    isOwner: Boolean(form && user?.cccd && user.cccd === form.cccd_nv),
    isAssignedManager: Boolean(form && user?.cccd && user.cccd === form.cccd_manager),
  };
}

// Evaluation Forms/Feedback list pages are mounted at role-prefixed routes
// (mirrors the existing app convention already used by e.g. board/p2duyet.tsx
// being reused at both /dashboard/board and /dashboard/hr).
export function getEvaluationBasePath(roleKey: string) {
  if (roleKey === "manager") return "/dashboard/manager";
  if (roleKey === "emp") return "/dashboard/emp";
  if (roleKey === "board") return "/dashboard/board";
  return "/dashboard/hr";
}

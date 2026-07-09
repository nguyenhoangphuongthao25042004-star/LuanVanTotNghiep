import { donnghiphepRepository } from "../../repositories/nghi_phep_repo/donnghiphepRepository";
import { normalizeRole, isDepartmentManager } from "../../utils/vaiTro";

const PRIVILEGED_ROLES = ["hr", "admin", "giam doc", "director", "board"];

/** HR/Admin/Giam doc/Board — khong bi gioi han theo phong ban. */
export const isPrivilegedApprover = (user: any = {}) =>
  PRIVILEGED_ROLES.some((role) => normalizeRole(user.role).includes(role));

export const isManagerApprover = (user: any = {}) =>
  isDepartmentManager(user) && !isPrivilegedApprover(user);

/** Phong ban hien tai cua truong phong dang goi API — dung de scope danh sach/duyet. */
export const resolveManagerDepartment = async (user: any = {}) => {
  const employee = await donnghiphepRepository.findEmployeeWithDepartment(user.cccd);
  const idPb = employee?.quyet_dinh_nhan_su?.[0]?.id_pban_moi;
  if (!idPb) throw new Error("MANAGER_DEPARTMENT_NOT_FOUND");
  return idPb;
};

const getRequesterDepartment = (don: any) =>
  don?.nhan_vien?.quyet_dinh_nhan_su?.[0]?.id_pban_moi;

/** Chan truong phong xem/duyet don ngoai phong ban minh; HR/Admin/Giam doc khong bi gioi han. */
export const assertManagementScope = async (don: any, user: any = {}) => {
  if (isPrivilegedApprover(user)) return;
  if (!isManagerApprover(user)) throw new Error("SCOPE_DENIED");
  const idPb = await resolveManagerDepartment(user);
  if (getRequesterDepartment(don) !== idPb) throw new Error("SCOPE_DENIED");
};

/** Bo sung id_pb vao filter khi nguoi goi la truong phong (khong anh huong HR/Admin). */
export const scopeListFiltersForUser = async (filters: any = {}, user: any = {}) => {
  if (isManagerApprover(user)) {
    const idPb = await resolveManagerDepartment(user);
    return { ...filters, id_pb: idPb };
  }
  return filters;
};

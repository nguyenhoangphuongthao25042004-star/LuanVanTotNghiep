const normalizeText = (value?: string) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/\s+/g, " ");

export const getRoleKey = (role?: string) => {
  const value = normalizeText(role);

  if (["hr", "admin"].includes(value)) return value;
  if (["nhan vien", "employee", "emp"].includes(value)) return "emp";
  if (["truong phong", "manager"].includes(value)) return "manager";
  if (["giam doc", "director", "board"].includes(value)) return "board";
  if (["ke toan", "account", "accountant"].includes(value)) return "account";

  return value;
};

export const getDashboardPathByRole = (role?: string) => {
  const roleKey = getRoleKey(role);

  if (roleKey === "hr") return "/dashboard/hr";
  if (roleKey === "admin") return "/dashboard/admin";
  if (roleKey === "emp") return "/dashboard/emp";
  if (roleKey === "manager") return "/dashboard/manager";
  if (roleKey === "account") return "/dashboard/account";
  if (roleKey === "board") return "/dashboard/board";

  return "/dashboard/board";
};

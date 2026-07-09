/**
 * Public surface cho leave-request resolvers. Business chỉ giữ 4 loại nghỉ:
 * Nghỉ phép năm, Nghỉ không lương, Nghỉ thai sản, Nghỉ ốm.
 * Body resolvers: resolvePhepNamBody, resolveOmDauBody → donnghiphepService.resolvers.core.ts
 *
 * File này re-export + chứa dispatcher helper `resolveLoaiNghiMatch`.
 */
import { isLoaiNghiPhepNam, isLoaiNghiOmDau } from "../../utils/quydinhnghiphep";

export { resolvePhepNamBody, resolveOmDauBody } from "./donnghiphepService.resolvers.core";

/** Dispatcher helper — quyết định route từ ma_loai */
export function resolveLoaiNghiMatch(maLoai: string | undefined) {
  if (isLoaiNghiPhepNam(maLoai)) return "NAM";
  if (isLoaiNghiOmDau(maLoai)) return "OM_DAU";
  return "DEFAULT";
}

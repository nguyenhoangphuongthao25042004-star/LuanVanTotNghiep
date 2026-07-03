/**
 * Public surface cho leave-request resolvers.
 * Body resolvers được tách:
 *   - resolvePhepNamBody, resolveViecRiengBody, resolveOmDauBody
 *                                  → donnghiphepService.resolvers.core.ts
 *   - resolveDuongSucOmBody, resolveDuongSucThaiSanBody
 *                                  → donnghiphepService.resolvers.recovery.ts
 *
 * File này re-export + chứa dispatcher helper `resolveLoaiNghiMatch`.
 */
import {
  isLoaiNghiPhepNam,
  isLoaiNghiViecRieng,
  isLoaiNghiOmDau,
  isLoaiNghiDuongSucOm,
  isLoaiNghiDuongSucTs,
} from "../../utils/quydinhnghiphep";

export { resolvePhepNamBody, resolveViecRiengBody, resolveOmDauBody } from "./donnghiphepService.resolvers.core";
export { resolveDuongSucOmBody, resolveDuongSucThaiSanBody } from "./donnghiphepService.resolvers.recovery";

/** Dispatcher helper — quyết định route từ ma_loai */
export function resolveLoaiNghiMatch(maLoai: string | undefined) {
  if (isLoaiNghiPhepNam(maLoai)) return "NAM";
  if (isLoaiNghiViecRieng(maLoai)) return "VIEC_RIENG";
  if (isLoaiNghiOmDau(maLoai)) return "OM_DAU";
  if (isLoaiNghiDuongSucOm(maLoai)) return "DUONG_SUC_SAU_OM";
  if (isLoaiNghiDuongSucTs(maLoai)) return "DUONG_SUC_SAU_THAI_SAN";
  return "DEFAULT";
}

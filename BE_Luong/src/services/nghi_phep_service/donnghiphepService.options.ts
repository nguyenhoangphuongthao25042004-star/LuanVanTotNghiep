import dayjs from "dayjs";
import { donnghiphepRepository } from "../../repositories/nghi_phep_repo/donnghiphepRepository";
import { nhanVienRepository } from "../../repositories/nhanvienRepository";
import { isMaternityLeave } from "./donnghiphepService.guards";
import { resolveLoaiNghiMatch } from "./donnghiphepService.resolvers";
import {
  resolveAnnualLeaveBase,
  resolveSickLeaveBase,
} from "../../utils/quydinhnghiphep";

/**
 * Lấy options loại nghỉ phép cho NV — mở rộng với:
 *   - chinh_sach_phu_hop (tier matching employee)
 *   - ds_ly_do (cho dropdown VR/DS_OM/DS_TS/CON_OM)
 *   - om_da_nghi_trong_nam (cho cross-check DS_OM)
 *   - kham_thai_da_dung (cho KHAM_THAI)
 */
export const getLeaveOptionsForEmployee = async (user: any = {}, filters: any = {}) => {
  if (!user.cccd) throw new Error("UNAUTHENTICATED");

  const nam = filters.nam ? Number(filters.nam) : dayjs().year();
  const employee = await nhanVienRepository.findById(user.cccd);
  if (!employee) throw new Error("NHAN_VIEN_NOT_FOUND");
  const isMale = employee.gioi_tinh === true;
  const rawOptions = (
    await donnghiphepRepository.getLeaveOptionsForEmployee(user.cccd, nam)
  ).filter((item: any) => !isMaternityLeave(item) || !isMale);

  const annualTier = resolveAnnualLeaveBase(employee);
  const sickTier = resolveSickLeaveBase(employee);
  const sickDays = await donnghiphepRepository.countApprovedSickDaysByEmployeeInYear(
    user.cccd,
    nam,
  );
  const khamThaiDaDung = await donnghiphepRepository.countApprovedKhamThaiByEmployee(
    user.cccd,
    nam,
  );

  return rawOptions.map((item: any) => {
    const hanMuc = item.han_muc_nghi_phep_nv?.[0] || null;
    const chinhSach = item.chinh_sach_nghi_phep?.[0] || null;
    const isThaiSan = isMaternityLeave(item);
    const loaiRoute = resolveLoaiNghiMatch(item.ma_loai);

    let chinhSachPhuHop: any = null;
    if (loaiRoute === "NAM" && chinhSach) {
      chinhSachPhuHop = {
        id_chinh_sach: chinhSach.id_chinh_sach,
        so_ngay: annualTier.baseDays,
        nhom_dieu_kien: annualTier.nhomDieuKien,
      };
    } else if (loaiRoute === "OM_DAU" && chinhSach) {
      chinhSachPhuHop = {
        id_chinh_sach: chinhSach.id_chinh_sach,
        so_ngay: sickTier.baseDays,
        nhom_dieu_kien: sickTier.nhomDieuKien,
      };
    }

    return {
      id_loai_nghi: item.id_loai_nghi,
      gioi_tinh_nhan_vien: employee.gioi_tinh,
      ten_loai: item.ten_loai,
      ma_loai: item.ma_loai,
      huong_luong: item.huong_luong,
      mo_ta: item.mo_ta,
      nam,
      loai_route: loaiRoute,
      kham_thai_da_dung: isThaiSan ? khamThaiDaDung : 0,
      kham_thai_toi_da: isThaiSan ? 5 : 0,
      om_da_nghi_trong_nam: loaiRoute === "DUONG_SUC_SAU_OM" ? sickDays : 0,
      om_can_thiet_de_duong_suc: 30,
      han_muc: hanMuc
        ? {
            id_han_muc: hanMuc.id_han_muc,
            so_ngay_duoc_nghi: Number(hanMuc.so_ngay_duoc_nghi),
            so_ngay_da_nghi: Number(hanMuc.so_ngay_da_nghi),
            so_ngay_con_lai: Number(hanMuc.so_ngay_con_lai),
          }
        : null,
      chinh_sach_mac_dinh: chinhSach
        ? {
            id_chinh_sach: chinhSach.id_chinh_sach,
            so_ngay: Number(chinhSach.so_ngay),
            ngay_ap_dung: chinhSach.ngay_ap_dung,
            ngay_ket_thuc: chinhSach.ngay_ket_thuc,
            dieu_kien: chinhSach.dieu_kien || null,
          }
        : null,
      chinh_sach_phu_hop: chinhSachPhuHop,
      doi_tuong_nghi_phep: (item.doi_tuong_nghi_phep || []).map(
        (doiTuong: any) => {
          const policy = doiTuong.chinh_sach_nghi_phep?.[0] || null;
          return {
            id_doi_tuong_nghi: doiTuong.id_doi_tuong_nghi,
            ma_doi_tuong: doiTuong.ma_doi_tuong,
            ten_doi_tuong: doiTuong.ten_doi_tuong,
            mo_ta: doiTuong.mo_ta,
            chinh_sach: policy
              ? {
                  id_chinh_sach: policy.id_chinh_sach,
                  so_ngay: Number(policy.so_ngay),
                  ngay_ap_dung: policy.ngay_ap_dung,
                  ngay_ket_thuc: policy.ngay_ket_thuc,
                  dieu_kien: policy.dieu_kien || null,
                }
              : null,
          };
        },
      ),
    };
  });
};

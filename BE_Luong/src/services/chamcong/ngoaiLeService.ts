import { chamcongRepository } from "../../repositories/chamcongRepository";
import { chamcongValidation } from "../../validations/chamcongValidation";
import { assertKyCongOpen, getManagerDepartment, getNhanSu, idKyCong, isHrLikeApprover, isManagerLike, maTuTang, normalizeDateFilters } from "./chamcongShared";

export const createNgoaiLe = async (body: any, user: any) => {
  chamcongValidation.validateNgoaiLe(body);
  const ngay = new Date(body.ngay);
  const id_ky_cong = idKyCong(ngay.getMonth() + 1, ngay.getFullYear());
  await assertKyCongOpen(id_ky_cong);
  const current = await chamcongRepository.getDonBoSungCong({ id_ky_cong, cccd_nv: user.cccd });
  if (current.length >= 3) throw new Error("VUOT_GIOI_HAN_BO_SUNG_CONG");
  const employee = await chamcongRepository.getNhanVienWithAccount(user.cccd);
  if (!employee) throw new Error("NHAN_VIEN_NOT_FOUND");
  const idPb = getNhanSu(employee)?.id_pban_moi;
  const departmentCandidates = idPb
    ? await chamcongRepository.findApproverCandidates({ id_pb: idPb, excludeCccd: user.cccd })
    : [];
  const manager = departmentCandidates.find((item: any) => isManagerLike(item));
  const created = await chamcongRepository.createNgoaiLeWithReset({
    donBoSungCongData: {
      id_don_bo_sung_cong: maTuTang("BSC", await chamcongRepository.getMaxDonBoSungCongSeq()),
      id_ky_cong,
      cccd_nv: user.cccd,
      ngay,
      loai_loi: body.loai_loi || body.loai,
      gio_de_xuat: body.gio_de_xuat || body.gio_bo_sung,
      gio_vao_de_xuat: body.gio_vao_de_xuat,
      gio_ra_de_xuat: body.gio_ra_de_xuat,
      gia_tri_ngay_cong_de_xuat: body.gia_tri_ngay_cong_de_xuat,
      so_gio_ot_de_xuat: body.so_gio_ot_de_xuat,
      trang_thai_de_xuat: body.trang_thai_de_xuat,
      tep_dinh_kem: body.tep_dinh_kem,
      ly_do: String(body.ly_do || body.noi_dung).trim(),
      trang_thai: "PENDING",
      cap_duyet: "TRUONG_PHONG",
      cccd_nguoi_duyet: manager?.cccd || null,
    },
    bangCongFilter: { id_ky_cong, cccd_nv: user.cccd },
    bangCongResetData: {
      xac_nhan_nhan_vien: "CO_YEU_CAU_BO_SUNG",
      ngay_xac_nhan_nhan_vien: null,
      xac_nhan_truong_phong: "CHO_TRUONG_PHONG_XAC_NHAN",
      cccd_truong_phong_xac_nhan: null,
      ngay_xac_nhan_truong_phong: null,
    },
  });
  return created;
};

export const resolveNgoaiLe = async (id: string, body: any, user: any) => {
  chamcongValidation.validateXuLyNgoaiLe(body);
  const current = (await chamcongRepository.getDonBoSungCong({})).find(
    (item: any) => item.id_don_bo_sung_cong === id,
  );
  if (!current) throw new Error("DON_BO_SUNG_CONG_NOT_FOUND");
  await assertKyCongOpen(current.id_ky_cong);
  const resolvedByHr = isHrLikeApprover(user);
  const don = await chamcongRepository.updateDonBoSungCong(id, {
    trang_thai: body.trang_thai === "RESOLVED" ? "APPROVED" : "REJECTED",
    phan_hoi: body.phan_hoi,
    cccd_nguoi_duyet: user.cccd,
    ngay_duyet: new Date(),
    // Cot phan_hoi_hr/cccd_hr_xu_ly/ngay_hr_xu_ly da co san trong schema nhung truoc day chua duoc gan —
    // chi dien khi chinh HR/Admin/Giam doc la nguoi xu ly, khong doi hanh vi cua truong phong duyet don thuong.
    ...(resolvedByHr
      ? {
          phan_hoi_hr: body.phan_hoi_hr || body.phan_hoi || null,
          cccd_hr_xu_ly: user.cccd,
          ngay_hr_xu_ly: new Date(),
        }
      : {}),
  });
  if (don.trang_thai === "REJECTED") {
    await chamcongRepository.updateBangCongThangMany(
      { id_ky_cong: don.id_ky_cong, cccd_nv: don.cccd_nv },
      { xac_nhan_nhan_vien: "CHO_XAC_NHAN", ngay_xac_nhan_nhan_vien: null },
    );
  }
  return don;
};

export const getHrDonBoSungCong = async (filters: any = {}) => chamcongRepository.getDonBoSungCong(normalizeDateFilters(filters));

export const getMyNgoaiLe = async (user: any, filters: any = {}) =>
  chamcongRepository.getDonBoSungCong({
    ...normalizeDateFilters(filters),
    cccd_nv: user.cccd,
  });

export const getManagerNgoaiLe = async (user: any, filters: any = {}) => {
  const idPb = await getManagerDepartment(user);
  const departmentRows = await chamcongRepository.getBangCongThang({
    id_ky_cong: filters.id_ky_cong,
    id_pb: idPb,
  });
  const employeeIds = departmentRows.map((item: any) => item.cccd_nv);
  if (!employeeIds.length) return [];
  return chamcongRepository.getDonBoSungCong({
    ...normalizeDateFilters(filters),
    cccd_nv_in: employeeIds,
  });
};

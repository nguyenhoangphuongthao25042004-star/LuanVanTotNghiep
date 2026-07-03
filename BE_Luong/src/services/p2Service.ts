import { p2Mapper } from "../mapper/p2Mapper";
import { p2Repository } from "../repositories/p2Repository";
import { p2Validation } from "../validations/p2Validation";

const roundDecimal = (value: number, digits = 2) => Number(value.toFixed(digits));

const roundMoney = (value: number) => Number(value.toFixed(2));

const generateSequenceId = async (prefix: string, counter: number) =>
  `${prefix}${String(counter + 1).padStart(4, "0")}`.slice(0, 10);

const todayDateOnly = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};

const isQuyetDinhLuongDangHieuLuc = (qdLuong: any, today: Date) => {
  if (!qdLuong || qdLuong.trang_thai !== "HIEU_LUC") return false;
  const ngayApDung = qdLuong.ngay_ap_dung ? new Date(qdLuong.ngay_ap_dung) : null;
  const ngayKetThuc = qdLuong.ngay_ket_thuc ? new Date(qdLuong.ngay_ket_thuc) : null;

  return (
    (!ngayApDung || ngayApDung <= today) &&
    (!ngayKetThuc || ngayKetThuc >= today)
  );
};

const getLuongP1Snapshot = (employee: any, idChucVu?: string, fallback = 0) => {
  const today = todayDateOnly();
  const quyetDinhLuong = employee.quyet_dinh_luong || [];
  const qdLuong =
    quyetDinhLuong.find(
      (item: any) =>
        item.id_chuc_vu === idChucVu &&
        isQuyetDinhLuongDangHieuLuc(item, today),
    ) ||
    quyetDinhLuong.find((item: any) =>
      isQuyetDinhLuongDangHieuLuc(item, today),
    ) ||
    quyetDinhLuong.find((item: any) => item.id_chuc_vu === idChucVu) ||
    quyetDinhLuong[0];

  return Number(qdLuong?.bang_luong_chuc_vu?.luong ?? fallback);
};

const getCurrentChucVuId = (employee: any) =>
  employee?.quyet_dinh_nhan_su?.[0]?.chuc_vu?.id_chuc_vu ||
  employee?.quyet_dinh_nhan_su?.[0]?.id_chuc_vu_moi;

const normalizeRole = (value: any) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .trim()
    .toLowerCase();

const isDepartmentManager = (user: any = {}) =>
  normalizeRole(user.role).includes("truong phong");

const getCurrentDepartmentId = (employee: any) =>
  employee?.nhan_vien?.id_pb ||
  employee?.id_pb ||
  employee?.quyet_dinh_nhan_su?.[0]?.id_pban_moi ||
  employee?.quyet_dinh_nhan_su?.[0]?.phong_ban?.id_pb;

const assertManagerOwnsEmployee = (employee: any, manager: any, user: any = {}) => {
  if (!isDepartmentManager(user)) return;
  if (!user.cccd || manager?.cccd !== user.cccd) throw new Error("P2_MANAGER_SCOPE_DENIED");
  const employeeDepartment = getCurrentDepartmentId(employee);
  const managerDepartment = getCurrentDepartmentId(manager);
  if (!employeeDepartment || !managerDepartment || employeeDepartment !== managerDepartment) {
    throw new Error("P2_MANAGER_SCOPE_DENIED");
  }
};

const withLuongP1HienTai = (phieu: any) => ({
  ...phieu,
  luong_p1_snapshot: getLuongP1Snapshot(
    phieu.nhan_vien,
    getCurrentChucVuId(phieu.nhan_vien),
    Number(phieu.luong_p1_snapshot || 0),
  ),
});

const toPhieuDetailResponse = (phieu: any) =>
  p2Mapper.toPhieuDetailResponse(withLuongP1HienTai(phieu));

const toPhieuListResponse = (phieu: any) =>
  p2Mapper.toPhieuListResponse(withLuongP1HienTai(phieu));

const syncKyDanhGiaTrangThai = async () => {
  await p2Repository.syncKyDanhGiaTrangThai(todayDateOnly());
};

const assertUniqueName = async (
  getter: (name: string, excludeId?: string) => Promise<any>,
  name: string,
  excludeId?: string,
) => {
  const exists = await getter(name, excludeId);
  if (exists) throw new Error("DUPLICATE_NAME");
};

const assertKyDangDienRa = async (idKyDanhGia: string) => {
  await syncKyDanhGiaTrangThai();
  const ky = await p2Repository.getKyDanhGiaById(idKyDanhGia);
  if (!ky || ky.trang_thai === "DA_XOA") throw new Error("KY_DANH_GIA_NOT_FOUND");
  if (ky.trang_thai !== "DANG_DIEN_RA") throw new Error("KY_DANH_GIA_NOT_ACTIVE");
  return ky;
};

const getAllKyDanhGia = async (filters: any = {}) => {
  await syncKyDanhGiaTrangThai();
  const data = await p2Repository.getAllKyDanhGia(filters);
  return data.map(p2Mapper.toKyDanhGiaResponse);
};

const getKyDanhGiaDetail = async (id: string) => {
  await syncKyDanhGiaTrangThai();
  const data = await p2Repository.getKyDanhGiaById(id);
  if (!data || data.trang_thai === "DA_XOA") throw new Error("NOT_FOUND");
  return p2Mapper.toKyDanhGiaResponse(data);
};

const createKyDanhGia = async (body: any, user: any = {}) => {
  const { ngayBatDau, ngayKetThuc } = p2Validation.validateKyDanhGia(
    body,
    true,
  );
  const exists = await p2Repository.getKyDanhGiaById(body.id);
  if (exists) throw new Error("DUPLICATE_ID");

  const today = todayDateOnly();
  const trangThai =
    ngayKetThuc < today
      ? "HOAN_THANH"
      : ngayBatDau <= today
        ? "DANG_DIEN_RA"
        : "SAP_DIEN_RA";

  const data = await p2Repository.createKyDanhGia({
    id: body.id,
    ten_ky: body.ten_ky,
    ngay_bat_dau: ngayBatDau,
    ngay_ket_thuc: ngayKetThuc,
    mo_ta: body.mo_ta,
    trang_thai: trangThai,
    cccd_nguoi_tao: user.cccd,
  });

  return p2Mapper.toKyDanhGiaResponse(data);
};

const softDeleteKyDanhGia = async (id: string) => {
  await syncKyDanhGiaTrangThai();
  const ky = await p2Repository.getKyDanhGiaById(id);
  if (!ky || ky.trang_thai === "DA_XOA") throw new Error("NOT_FOUND");
  if (todayDateOnly() >= ky.ngay_bat_dau) {
    throw new Error("KY_DANH_GIA_DELETE_LOCKED");
  }

  const data = await p2Repository.softDeleteKyDanhGia(id);
  return p2Mapper.toKyDanhGiaResponse(data);
};

const getThongBaoDanhGiaChoTruongPhong = async () => {
  await syncKyDanhGiaTrangThai();
  const data = await p2Repository.getActiveKyDanhGia(todayDateOnly());
  return data.map(p2Mapper.toThongBaoKyDanhGiaResponse);
};

const getConfirmFlag = (body: any) =>
  body.force === true || body.xac_nhan_chuyen === true;

const uniqueIds = (ids: any[] = []) =>
  Array.from(new Set(ids.map((id) => String(id))));

const checkChucVuGroupConflicts = async (
  targetGroupId: string,
  chucVuIds: string[] = [],
  confirmed = false,
) => {
  if (chucVuIds.length === 0) return null;

  const chucVu = await p2Repository.getChucVuByIds(chucVuIds);
  if (chucVu.length !== chucVuIds.length) throw new Error("CHUC_VU_NOT_FOUND");

  const conflicts = chucVu
    .filter(
      (item: any) =>
        item.id_nhom_chuc_danh &&
        item.id_nhom_chuc_danh !== targetGroupId,
    )
    .map((item: any) => ({
      id_chuc_vu: item.id_chuc_vu,
      ten_chuc_vu: item.ten_chuc_vu,
      id_nhom_cu: item.id_nhom_chuc_danh,
      ten_nhom_cu: item.nhom_chuc_danh?.ten_nhom,
      id_nhom_moi: targetGroupId,
    }));

  if (conflicts.length > 0 && !confirmed) {
    return {
      requires_confirmation: true,
      message:
        "Một số chức vụ đang thuộc nhóm khác. Gửi lại request với force=true hoặc xac_nhan_chuyen=true để chuyển sang nhóm mới.",
      conflicts,
    };
  }

  return null;
};

const getAllNhomChucDanh = async () => {
  const data = await p2Repository.getAllNhomChucDanh();
  return data.map(p2Mapper.toNhomChucDanhResponse);
};

const getNhomChucDanhDetail = async (id: string) => {
  const data = await p2Repository.getNhomChucDanhById(id);
  if (!data) throw new Error("NOT_FOUND");
  return p2Mapper.toNhomChucDanhResponse(data);
};

const createNhomChucDanh = async (body: any) => {
  p2Validation.validateNhomChucDanh(body, true);
  const exists = await p2Repository.getNhomChucDanhById(
    body.id_nhom_chuc_danh,
  );
  if (exists) throw new Error("DUPLICATE_ID");
  await assertUniqueName(p2Repository.getNhomChucDanhByName, body.ten_nhom);

  const chucVuIds = uniqueIds(body.chuc_vu);
  const conflict = await checkChucVuGroupConflicts(
    body.id_nhom_chuc_danh,
    chucVuIds,
    getConfirmFlag(body),
  );
  if (conflict) return conflict;

  const result = await p2Repository.createNhomChucDanhWithChucVu(
    {
      id_nhom_chuc_danh: body.id_nhom_chuc_danh,
      ten_nhom: body.ten_nhom,
      mo_ta: body.mo_ta,
    },
    chucVuIds,
  );
  return p2Mapper.toNhomChucDanhResponse(result);
};

const updateNhomChucDanh = async (id: string, body: any) => {
  p2Validation.validateNhomChucDanh(body);
  const exists = await p2Repository.getNhomChucDanhById(id);
  if (!exists) throw new Error("NOT_FOUND");
  await assertUniqueName(p2Repository.getNhomChucDanhByName, body.ten_nhom, id);

  const chucVuIds =
    body.chuc_vu !== undefined ? uniqueIds(body.chuc_vu) : undefined;
  const conflict = await checkChucVuGroupConflicts(
    id,
    chucVuIds || [],
    getConfirmFlag(body),
  );
  if (conflict) return conflict;

  const result = await p2Repository.updateNhomChucDanh(
    id,
    {
      ten_nhom: body.ten_nhom,
      mo_ta: body.mo_ta,
    },
    chucVuIds,
  );
  return p2Mapper.toNhomChucDanhResponse(result);
};

const deleteNhomChucDanh = async (id: string) => {
  const exists = await p2Repository.getNhomChucDanhById(id);
  if (!exists) throw new Error("NOT_FOUND");
  if ((exists._count?.chuc_vu || 0) > 0) throw new Error("NOT_DELETE");
  return p2Repository.deleteNhomChucDanh(id);
};

const getAllNhomDanhGiaP2 = async () => {
  const data = await p2Repository.getAllNhomDanhGiaP2();
  return data.map(p2Mapper.toNhomDanhGiaP2Response);
};

const getNhomDanhGiaP2Detail = async (id: string) => {
  const data = await p2Repository.getNhomDanhGiaP2ById(id);
  if (!data) throw new Error("NOT_FOUND");
  return p2Mapper.toNhomDanhGiaP2Response(data);
};

const createNhomDanhGiaP2 = async (body: any) => {
  p2Validation.validateNhomDanhGiaP2(body, true);
  const exists = await p2Repository.getNhomDanhGiaP2ById(body.id);
  if (exists) throw new Error("DUPLICATE_ID");
  await assertUniqueName(p2Repository.getNhomDanhGiaP2ByName, body.ten_nhom);

  const result = await p2Repository.createNhomDanhGiaP2({
    id: body.id,
    ten_nhom: body.ten_nhom,
    mo_ta: body.mo_ta,
    ...(body.trong_so !== undefined && body.trong_so !== null
      ? { trong_so: Number(body.trong_so) }
      : {}),
  });
  return p2Mapper.toNhomDanhGiaP2Response(result);
};

const updateNhomDanhGiaP2 = async (id: string, body: any) => {
  p2Validation.validateNhomDanhGiaP2(body);
  const exists = await p2Repository.getNhomDanhGiaP2ById(id);
  if (!exists) throw new Error("NOT_FOUND");
  await assertUniqueName(p2Repository.getNhomDanhGiaP2ByName, body.ten_nhom, id);

  const result = await p2Repository.updateNhomDanhGiaP2(id, {
    ten_nhom: body.ten_nhom,
    mo_ta: body.mo_ta,
    trong_so:
      body.trong_so === undefined || body.trong_so === null
        ? null
        : Number(body.trong_so),
  });
  return p2Mapper.toNhomDanhGiaP2Response(result);
};

const deleteNhomDanhGiaP2 = async (id: string) => {
  const exists = await p2Repository.getNhomDanhGiaP2ById(id);
  if (!exists) throw new Error("NOT_FOUND");
  if ((exists._count?.danh_muc_tieu_chi || 0) > 0) throw new Error("NOT_DELETE");
  return p2Repository.deleteNhomDanhGiaP2(id);
};

const getAllDanhMucTieuChi = async () => {
  const data = await p2Repository.getAllDanhMucTieuChi();
  return data.map(p2Mapper.toDanhMucTieuChiResponse);
};

const getDanhMucTieuChiDetail = async (id: string) => {
  const data = await p2Repository.getDanhMucTieuChiById(id);
  if (!data) throw new Error("NOT_FOUND");
  return p2Mapper.toDanhMucTieuChiResponse(data);
};

const createDanhMucTieuChi = async (body: any) => {
  p2Validation.validateDanhMucTieuChi(body, true);
  const exists = await p2Repository.getDanhMucTieuChiById(body.id);
  if (exists) throw new Error("DUPLICATE_ID");
  await assertUniqueName(
    p2Repository.getDanhMucTieuChiByName,
    body.ten_tieu_chi,
  );
  if (body.id_nhom_danh_gia_p2) {
    const nhom = await p2Repository.getNhomDanhGiaP2ById(
      body.id_nhom_danh_gia_p2,
    );
    if (!nhom) throw new Error("NHOM_DANH_GIA_P2_NOT_FOUND");
  }

  const result = await p2Repository.createDanhMucTieuChi({
    id: body.id,
    id_nhom_danh_gia_p2: body.id_nhom_danh_gia_p2,
    ten_tieu_chi: body.ten_tieu_chi,
    mo_ta: body.mo_ta,
  });
  return p2Mapper.toDanhMucTieuChiResponse(result);
};

const updateDanhMucTieuChi = async (id: string, body: any) => {
  p2Validation.validateDanhMucTieuChi(body);
  const exists = await p2Repository.getDanhMucTieuChiById(id);
  if (!exists) throw new Error("NOT_FOUND");
  await assertUniqueName(
    p2Repository.getDanhMucTieuChiByName,
    body.ten_tieu_chi,
    id,
  );
  if (body.id_nhom_danh_gia_p2) {
    const nhom = await p2Repository.getNhomDanhGiaP2ById(
      body.id_nhom_danh_gia_p2,
    );
    if (!nhom) throw new Error("NHOM_DANH_GIA_P2_NOT_FOUND");
  }

  const result = await p2Repository.updateDanhMucTieuChi(id, {
    id_nhom_danh_gia_p2: body.id_nhom_danh_gia_p2,
    ten_tieu_chi: body.ten_tieu_chi,
    mo_ta: body.mo_ta,
  });
  return p2Mapper.toDanhMucTieuChiResponse(result);
};

const deleteDanhMucTieuChi = async (id: string) => {
  const exists = await p2Repository.getDanhMucTieuChiById(id);
  if (!exists) throw new Error("NOT_FOUND");
  if (
    (exists._count?.cau_hinh_tieu_chi_chuc_vu || 0) > 0 ||
    (exists._count?.cau_hinh_tieu_chi_nhom_chuc_danh || 0) > 0 ||
    (exists._count?.chi_tiet_danh_gia_p2 || 0) > 0
  ) {
    throw new Error("NOT_DELETE");
  }
  return p2Repository.deleteDanhMucTieuChi(id);
};

const updateChucVuP2 = async (id: string, body: any) => {
  p2Validation.validateUpdateChucVuP2(body);
  const chucVu = await p2Repository.getChucVuById(id);
  if (!chucVu) throw new Error("CHUC_VU_NOT_FOUND");
  if (body.id_nhom_chuc_danh) {
    const nhom = await p2Repository.getNhomChucDanhById(
      body.id_nhom_chuc_danh,
    );
    if (!nhom) throw new Error("NHOM_CHUC_DANH_NOT_FOUND");
  }

  const result = await p2Repository.updateChucVuP2(id, {
    ...(body.id_nhom_chuc_danh !== undefined
      ? { id_nhom_chuc_danh: body.id_nhom_chuc_danh }
      : {}),
    ...(body.luong_p2_toi_da !== undefined
      ? { luong_p2_toi_da: Number(body.luong_p2_toi_da) }
      : {}),
    ...(body.mo_ta !== undefined ? { mo_ta: body.mo_ta } : {}),
  });

  return {
    id_chuc_vu: result.id_chuc_vu,
    ten_chuc_vu: result.ten_chuc_vu,
    id_nhom_chuc_danh: result.id_nhom_chuc_danh,
    ten_nhom_chuc_danh: result.nhom_chuc_danh?.ten_nhom,
    luong_p2_toi_da: Number(result.luong_p2_toi_da),
    mo_ta: result.mo_ta,
    cau_hinh_tieu_chi: result.cau_hinh_tieu_chi_chuc_vu.map(
      p2Mapper.toCauHinhTieuChiResponse,
    ),
  };
};

const getCauHinhTieuChiByChucVu = async (idChucVu: string) => {
  const chucVu = await p2Repository.getChucVuById(idChucVu);
  if (!chucVu) throw new Error("CHUC_VU_NOT_FOUND");
  const data = await p2Repository.getCauHinhTieuChiByChucVu(idChucVu);
  return {
    id_chuc_vu: chucVu.id_chuc_vu,
    ten_chuc_vu: chucVu.ten_chuc_vu,
    luong_p2_toi_da: Number(chucVu.luong_p2_toi_da),
    tong_trong_so: roundDecimal(
      data.reduce((sum: number, item: any) => sum + Number(item.trong_so), 0),
    ),
    tieu_chi: data.map(p2Mapper.toCauHinhTieuChiResponse),
  };
};

const getCauHinhTieuChiByNhomChucDanh = async (idNhomChucDanh: string) => {
  const nhom = await p2Repository.getNhomChucDanhForP2(idNhomChucDanh);
  if (!nhom) throw new Error("NHOM_CHUC_DANH_NOT_FOUND");
  const data = await p2Repository.getCauHinhTieuChiByNhomChucDanh(
    idNhomChucDanh,
  );
  return {
    id_nhom_chuc_danh: nhom.id_nhom_chuc_danh,
    ten_nhom_chuc_danh: nhom.ten_nhom,
    tong_trong_so: roundDecimal(
      data.reduce((sum: number, item: any) => sum + Number(item.trong_so), 0),
    ),
    tieu_chi: data.map(p2Mapper.toCauHinhTieuChiNhomResponse),
  };
};

const replaceCauHinhTieuChiByNhomChucDanh = async (
  idNhomChucDanh: string,
  body: any,
) => {
  p2Validation.validateCauHinhTieuChi(body);
  const nhom = await p2Repository.getNhomChucDanhForP2(idNhomChucDanh);
  if (!nhom) throw new Error("NHOM_CHUC_DANH_NOT_FOUND");

  for (const item of body.tieu_chi) {
    const tieuChi = await p2Repository.getDanhMucTieuChiById(item.id_tieu_chi);
    if (!tieuChi) throw new Error("TIEU_CHI_NOT_FOUND");
  }

  const configs = body.tieu_chi.map((item: any, index: number) => ({
    id: `P2G${idNhomChucDanh}${String(index + 1).padStart(3, "0")}`.slice(
      0,
      20,
    ),
    id_nhom_chuc_danh: idNhomChucDanh,
    id_tieu_chi: item.id_tieu_chi,
    trong_so: Number(item.trong_so),
  }));

  const data = await p2Repository.replaceCauHinhTieuChiByNhomChucDanh(
    idNhomChucDanh,
    configs,
  );
  return data.map(p2Mapper.toCauHinhTieuChiNhomResponse);
};

const replaceCauHinhTieuChiByChucVu = async (idChucVu: string, body: any) => {
  p2Validation.validateCauHinhTieuChi(body);
  const chucVu = await p2Repository.getChucVuById(idChucVu);
  if (!chucVu) throw new Error("CHUC_VU_NOT_FOUND");

  for (const item of body.tieu_chi) {
    const tieuChi = await p2Repository.getDanhMucTieuChiById(item.id_tieu_chi);
    if (!tieuChi) throw new Error("TIEU_CHI_NOT_FOUND");
  }

  const configs = body.tieu_chi.map((item: any, index: number) => ({
    id: `P2${idChucVu}${String(index + 1).padStart(2, "0")}`.slice(0, 10),
    id_chuc_vu: idChucVu,
    id_tieu_chi: item.id_tieu_chi,
    trong_so: Number(item.trong_so),
  }));

  const data = await p2Repository.replaceCauHinhTieuChiByChucVu(
    idChucVu,
    configs,
  );
  return data.map(p2Mapper.toCauHinhTieuChiResponse);
};

const buildFormDanhGia = async (cccdNv: string) => {
  const employee = await p2Repository.getNhanVienForP2(cccdNv);
  if (!employee) throw new Error("NHAN_VIEN_NOT_FOUND");

  const qdNhanSu = employee.quyet_dinh_nhan_su?.[0];
  const chucVu = qdNhanSu?.chuc_vu;
  if (!chucVu) throw new Error("CHUC_VU_NOT_FOUND");
  if (!chucVu.id_nhom_chuc_danh) throw new Error("NHOM_CHUC_DANH_NOT_FOUND");

  const nhomChucDanh = await p2Repository.getNhomChucDanhForP2(
    chucVu.id_nhom_chuc_danh,
  );
  if (!nhomChucDanh) throw new Error("NHOM_CHUC_DANH_NOT_FOUND");

  let cauHinh: any[] = nhomChucDanh.cau_hinh_tieu_chi_nhom_chuc_danh || [];
  if (cauHinh.length === 0 && chucVu.cau_hinh_tieu_chi_chuc_vu?.length) {
    cauHinh = chucVu.cau_hinh_tieu_chi_chuc_vu.map((item: any) => ({
      id: item.id,
      id_nhom_chuc_danh: chucVu.id_nhom_chuc_danh,
      nhom_chuc_danh: chucVu.nhom_chuc_danh,
      id_tieu_chi: item.id_tieu_chi,
      tieu_chi: item.tieu_chi,
      trong_so: item.trong_so,
      created_at: item.created_at,
      updated_at: item.updated_at,
    }));
  }
  if (cauHinh.length === 0) throw new Error("NO_P2_CONFIG");

  const luongP1 = getLuongP1Snapshot(employee, chucVu.id_chuc_vu);

  return {
    nhan_vien: {
      cccd: employee.cccd,
      ho_ten: employee.ho_ten,
      id_pb: qdNhanSu?.id_pban_moi || qdNhanSu?.phong_ban?.id_pb,
      phong_ban: qdNhanSu?.phong_ban?.ten_pb,
    },
    chuc_vu: {
      id_chuc_vu: chucVu.id_chuc_vu,
      ten_chuc_vu: chucVu.ten_chuc_vu,
      nhom_chuc_danh: chucVu.nhom_chuc_danh?.ten_nhom,
    },
    nhom_chuc_danh: {
      id_nhom_chuc_danh: nhomChucDanh.id_nhom_chuc_danh,
      ten_nhom: nhomChucDanh.ten_nhom,
      mo_ta: nhomChucDanh.mo_ta,
    },
    cau_hinh_tieu_chi: cauHinh,
    luong_p1_snapshot: luongP1,
    luong_p2_toi_da_snapshot: Number(chucVu.luong_p2_toi_da || 0),
  };
};

const getFormDanhGia = async (cccdNv: string, user: any = {}) => {
  const form = await buildFormDanhGia(cccdNv);
  if (isDepartmentManager(user)) {
    const manager = await p2Repository.getNhanVienForP2(user.cccd);
    if (!manager) throw new Error("MANAGER_NOT_FOUND");
    assertManagerOwnsEmployee(form, manager, user);
  }
  return p2Mapper.toFormDanhGiaResponse(form);
};

const calculatePhieu = (form: any, scores: any[]) => {
  const diemToiDaMacDinh = Number(form.diem_toi_da || 10);
  const scoreMap = new Map(
    scores.map((item: any) => [
      item.id_tieu_chi,
      {
        diemDat: Number(item.diem_dat),
        diemToiDa: Number(item.diem_toi_da ?? diemToiDaMacDinh),
      },
    ]),
  );

  const missing = form.cau_hinh_tieu_chi.filter(
    (item: any) => !scoreMap.has(item.id_tieu_chi),
  );
  if (missing.length > 0 || scoreMap.size !== form.cau_hinh_tieu_chi.length) {
    throw new Error("SCORE_INCOMPLETE");
  }

  const tongDiemNangLuc = roundDecimal(
    form.cau_hinh_tieu_chi.reduce((sum: number, item: any) => {
      const score = scoreMap.get(item.id_tieu_chi) as any;
      const diemDat = Number(score.diemDat);
      return sum + diemDat * (Number(item.trong_so) / 100);
    }, 0),
  );
  const tyLeNangLuc = roundDecimal(
    form.cau_hinh_tieu_chi.reduce((sum: number, item: any) => {
      const score = scoreMap.get(item.id_tieu_chi) as any;
      return (
        sum +
        (Number(score.diemDat) / Number(score.diemToiDa)) *
          (Number(item.trong_so) / 100)
      );
    }, 0),
  );
  const luongP2ThucNhan = roundMoney(
    Number(form.luong_p2_toi_da_snapshot) * tyLeNangLuc,
  );

  return {
    tongDiemNangLuc,
    tyLeNangLuc,
    luongP2ThucNhan,
    details: form.cau_hinh_tieu_chi.map((item: any) => ({
      id_tieu_chi: item.id_tieu_chi,
      ten_tieu_chi_snapshot: item.tieu_chi.ten_tieu_chi,
      trong_so_snapshot: Number(item.trong_so),
      diem_toi_da_snapshot: Number(
        (scoreMap.get(item.id_tieu_chi) as any).diemToiDa,
      ),
      diem_dat: Number((scoreMap.get(item.id_tieu_chi) as any).diemDat),
    })),
  };
};

const createPhieuDanhGia = async (body: any, user: any = {}) => {
  p2Validation.validateCreatePhieu(body);
  await assertKyDangDienRa(body.ky_danh_gia);
  const managerCccd = body.cccd_manager || user.cccd;
  if (!managerCccd) throw new Error("MANAGER_REQUIRED");

  const [form, manager, exists] = await Promise.all([
    buildFormDanhGia(body.cccd_nv),
    p2Repository.getNhanVienForP2(managerCccd),
    p2Repository.getPhieuByEmployeePeriod(body.cccd_nv, body.ky_danh_gia),
  ]);
  if (!manager) throw new Error("MANAGER_NOT_FOUND");
  if (exists) throw new Error("DUPLICATE_PHIEU");
  assertManagerOwnsEmployee(form, manager, user);

  const result = calculatePhieu(
    { ...form, diem_toi_da: Number(body.diem_toi_da ?? 10) },
    body.diem,
  );
  const count = await p2Repository.countPhieu();
  const idPhieu = await generateSequenceId("P2_", count);
  const trangThai = body.trang_thai === "SUBMITTED" ? "SUBMITTED" : "DRAFT";

  const created = await p2Repository.createPhieuWithDetails(
    {
      id: idPhieu,
      cccd_nv: body.cccd_nv,
      cccd_manager: managerCccd,
      ky_danh_gia: body.ky_danh_gia,
      tong_diem_nang_luc: result.tongDiemNangLuc,
      ty_le_nang_luc: result.tyLeNangLuc,
      luong_p1_snapshot: form.luong_p1_snapshot,
      luong_p2_toi_da_snapshot: form.luong_p2_toi_da_snapshot,
      luong_p2_thuc_nhan: result.luongP2ThucNhan,
      trang_thai: trangThai,
    },
    result.details.map((detail: any, index: number) => ({
      id: `C${idPhieu.replace("_", "")}${String(index + 1).padStart(2, "0")}`,
      id_phieu: idPhieu,
      ...detail,
    })),
  );

  return toPhieuDetailResponse(created);
};

const updatePhieuDanhGia = async (id: string, body: any, user: any = {}) => {
  p2Validation.validateCreatePhieu(body);
  const exists = await p2Repository.getPhieuById(id);
  if (!exists) throw new Error("NOT_FOUND");
  await assertKyDangDienRa(body.ky_danh_gia);
  if (!["DRAFT", "REJECTED"].includes(exists.trang_thai)) {
    throw new Error("PHIEU_LOCKED");
  }

  const form = await buildFormDanhGia(body.cccd_nv);
  const managerCccd = body.cccd_manager || exists.cccd_manager || user.cccd;
  const manager = await p2Repository.getNhanVienForP2(managerCccd);
  if (!manager) throw new Error("MANAGER_NOT_FOUND");
  assertManagerOwnsEmployee(form, manager, user);
  const result = calculatePhieu(
    { ...form, diem_toi_da: Number(body.diem_toi_da ?? 10) },
    body.diem,
  );

  const updated = await p2Repository.updatePhieuWithDetails(
    id,
    {
      cccd_nv: body.cccd_nv,
      cccd_manager: managerCccd,
      ky_danh_gia: body.ky_danh_gia,
      tong_diem_nang_luc: result.tongDiemNangLuc,
      ty_le_nang_luc: result.tyLeNangLuc,
      luong_p1_snapshot: form.luong_p1_snapshot,
      luong_p2_toi_da_snapshot: form.luong_p2_toi_da_snapshot,
      luong_p2_thuc_nhan: result.luongP2ThucNhan,
      trang_thai: "DRAFT",
    },
    result.details.map((detail: any, index: number) => ({
      id: `C${id.replace("_", "")}${String(index + 1).padStart(2, "0")}`,
      id_phieu: id,
      ...detail,
    })),
  );

  return toPhieuDetailResponse(updated);
};

const getAllPhieu = async (filters: any = {}, user: any = {}) => {
  await syncKyDanhGiaTrangThai();
  const scopedFilters = isDepartmentManager(user)
    ? { ...filters, cccd_manager: user.cccd }
    : filters;
  const data = await p2Repository.getAllPhieu(scopedFilters);
  return data.map(toPhieuListResponse);
};

const getPhieuDetail = async (id: string, user: any = {}) => {
  await syncKyDanhGiaTrangThai();
  const data = await p2Repository.getPhieuById(id);
  if (!data) throw new Error("NOT_FOUND");
  if (isDepartmentManager(user) && data.cccd_manager !== user.cccd) {
    throw new Error("P2_MANAGER_SCOPE_DENIED");
  }
  return toPhieuDetailResponse(data);
};

const submitPhieu = async (id: string, user: any = {}) => {
  const exists = await p2Repository.getPhieuById(id);
  if (!exists) throw new Error("NOT_FOUND");
  if (isDepartmentManager(user) && exists.cccd_manager !== user.cccd) {
    throw new Error("P2_MANAGER_SCOPE_DENIED");
  }
  await assertKyDangDienRa(exists.ky_danh_gia);
  if (exists.trang_thai === "SUBMITTED" || exists.trang_thai === "APPROVED") {
    return toPhieuDetailResponse(exists);
  }
  if (!["DRAFT", "REJECTED"].includes(exists.trang_thai)) {
    throw new Error("INVALID_STATUS");
  }
  const result = await p2Repository.updateTrangThaiPhieu(id, "SUBMITTED");
  return toPhieuDetailResponse(result);
};

const approvePhieu = async (id: string) => {
  const exists = await p2Repository.getPhieuById(id);
  if (!exists) throw new Error("NOT_FOUND");
  if (exists.trang_thai !== "SUBMITTED") throw new Error("INVALID_STATUS");
  const result = await p2Repository.updateTrangThaiPhieu(id, "APPROVED");
  return toPhieuDetailResponse(result);
};

const rejectPhieu = async (id: string) => {
  const exists = await p2Repository.getPhieuById(id);
  if (!exists) throw new Error("NOT_FOUND");
  if (exists.trang_thai !== "SUBMITTED") throw new Error("INVALID_STATUS");
  const result = await p2Repository.updateTrangThaiPhieu(id, "REJECTED");
  return toPhieuDetailResponse(result);
};

export const p2Service = {
  getAllKyDanhGia,
  getKyDanhGiaDetail,
  createKyDanhGia,
  softDeleteKyDanhGia,
  getThongBaoDanhGiaChoTruongPhong,
  getAllNhomChucDanh,
  getNhomChucDanhDetail,
  createNhomChucDanh,
  updateNhomChucDanh,
  deleteNhomChucDanh,
  getAllNhomDanhGiaP2,
  getNhomDanhGiaP2Detail,
  createNhomDanhGiaP2,
  updateNhomDanhGiaP2,
  deleteNhomDanhGiaP2,
  getAllDanhMucTieuChi,
  getDanhMucTieuChiDetail,
  createDanhMucTieuChi,
  updateDanhMucTieuChi,
  deleteDanhMucTieuChi,
  updateChucVuP2,
  getCauHinhTieuChiByChucVu,
  getCauHinhTieuChiByNhomChucDanh,
  replaceCauHinhTieuChiByNhomChucDanh,
  replaceCauHinhTieuChiByChucVu,
  getFormDanhGia,
  createPhieuDanhGia,
  updatePhieuDanhGia,
  getAllPhieu,
  getPhieuDetail,
  submitPhieu,
  approvePhieu,
  rejectPhieu,
};

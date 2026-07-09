import { randomBytes } from "crypto";
import { danhGiaNangLucMapper } from "../mapper/danhGiaNangLucMapper";
import { danhGiaNangLucRepository } from "../repositories/danhGiaNangLucRepository";
import { danhGiaNangLucValidation } from "../validations/danhGiaNangLucValidation";
import { canonicalRole, isDepartmentManager, VAI_TRO } from "../utils/vaiTro";
import { getLuongP1Snapshot as getLuongP1SnapshotAt } from "../utils/p1Snapshot";
import { auditTrailService } from "./auditTrailService";

const roundDecimal = (value: number, digits = 2) => Number(value.toFixed(digits));
const roundMoney = (value: number) => Number(value.toFixed(2));

const randomId = (prefix: string, maxLen: number) => {
  const needBytes = Math.max(2, Math.ceil((maxLen - prefix.length) / 2));
  const hex = randomBytes(needBytes).toString("hex").toUpperCase();
  return `${prefix}${hex}`.slice(0, maxLen);
};

const uniqueIds = (ids: any[] = []) =>
  Array.from(new Set(ids.map((id) => String(id))));

const todayDateOnly = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};

const getLuongP1Snapshot = (employee: any, idChucVu?: string, fallback = 0) =>
  getLuongP1SnapshotAt(employee, todayDateOnly(), idChucVu, fallback);

const privilegedRoles = [VAI_TRO.ADMIN, VAI_TRO.HR, VAI_TRO.GIAM_DOC];
const isPrivilegedRole = (user: any = {}) =>
  privilegedRoles.includes(canonicalRole(user.role) as any);

// --- Khung nang luc (Competency Framework: phong ban x chuc vu) ---

const getAllKhung = async (filters: any = {}) => {
  const data = await danhGiaNangLucRepository.getAllKhung(filters);
  return data.map(danhGiaNangLucMapper.toKhungResponse);
};

const getKhungDetail = async (id: string) => {
  const data = await danhGiaNangLucRepository.getKhungById(id);
  if (!data) throw new Error("NOT_FOUND");
  return danhGiaNangLucMapper.toKhungResponse(data);
};

const createKhung = async (body: any) => {
  danhGiaNangLucValidation.validateKhungNangLuc(body);
  await assertScopeExists([body.id_pb], [body.id_chuc_vu]);

  const exists = await danhGiaNangLucRepository.getKhungByPbChucVu(body.id_pb, body.id_chuc_vu);
  if (exists) throw new Error("KHUNG_ALREADY_EXISTS");

  const id = randomId("KNLC", 15);
  const data = {
    id,
    id_pb: body.id_pb,
    id_chuc_vu: body.id_chuc_vu,
    trang_thai: "hoat_dong",
  };
  const chiTiet = body.tieu_chi.map((item: any) => ({
    id: randomId("CTK", 20),
    id_khung: id,
    id_tieu_chi: item.id_tieu_chi,
    trong_so: Number(item.trong_so),
  }));

  const result = await danhGiaNangLucRepository.createKhungWithChiTiet(data, chiTiet);
  return danhGiaNangLucMapper.toKhungResponse(result);
};

const updateKhung = async (id: string, body: any) => {
  const exists = await danhGiaNangLucRepository.getKhungById(id);
  if (!exists) throw new Error("NOT_FOUND");

  const chiTietUpdate = body.tieu_chi !== undefined;
  if (chiTietUpdate) {
    danhGiaNangLucValidation.validateKhungNangLuc({
      id_pb: exists.id_pb,
      id_chuc_vu: exists.id_chuc_vu,
      tieu_chi: body.tieu_chi,
    });
  }

  const data: any = {};
  if (body.trang_thai !== undefined) data.trang_thai = body.trang_thai;

  const chiTiet = chiTietUpdate
    ? body.tieu_chi.map((item: any) => ({
        id: randomId("CTK", 20),
        id_khung: id,
        id_tieu_chi: item.id_tieu_chi,
        trong_so: Number(item.trong_so),
      }))
    : undefined;

  const result = await danhGiaNangLucRepository.updateKhungWithChiTiet(id, data, chiTiet);
  return danhGiaNangLucMapper.toKhungResponse(result);
};

const deleteKhung = async (id: string) => {
  const exists = await danhGiaNangLucRepository.getKhungById(id);
  if (!exists) throw new Error("NOT_FOUND");
  await danhGiaNangLucRepository.deleteKhung(id);
};

// --- Danh muc tieu chi (Criteria catalog) ---

const getAllTieuChi = async () => {
  return danhGiaNangLucRepository.getAllTieuChi();
};

const createTieuChi = async (body: any) => {
  danhGiaNangLucValidation.validateTieuChi(body, true);
  const exists = await danhGiaNangLucRepository.getTieuChiById(body.id);
  if (exists) throw new Error("DUPLICATE_ID");
  const nameExists = await danhGiaNangLucRepository.getTieuChiByName(body.ten_tieu_chi);
  if (nameExists) throw new Error("DUPLICATE_NAME");
  return danhGiaNangLucRepository.createTieuChi({
    id: body.id,
    ten_tieu_chi: body.ten_tieu_chi,
    mo_ta: body.mo_ta,
  });
};

const updateTieuChi = async (id: string, body: any) => {
  danhGiaNangLucValidation.validateTieuChi(body);
  const exists = await danhGiaNangLucRepository.getTieuChiById(id);
  if (!exists) throw new Error("NOT_FOUND");
  const nameExists = await danhGiaNangLucRepository.getTieuChiByName(body.ten_tieu_chi, id);
  if (nameExists) throw new Error("DUPLICATE_NAME");
  return danhGiaNangLucRepository.updateTieuChi(id, {
    ten_tieu_chi: body.ten_tieu_chi,
    mo_ta: body.mo_ta,
  });
};

const deleteTieuChi = async (id: string) => {
  const exists = await danhGiaNangLucRepository.getTieuChiById(id);
  if (!exists) throw new Error("NOT_FOUND");
  const usage = await danhGiaNangLucRepository.countTieuChiUsage(id);
  if (usage > 0) throw new Error("NOT_DELETE");
  return danhGiaNangLucRepository.deleteTieuChi(id);
};

// --- Ky danh gia (Evaluation Period) ---

const getAllKy = async (filters: any = {}) => {
  const data = await danhGiaNangLucRepository.getAllKy(filters);
  return data.map(danhGiaNangLucMapper.toKyResponse);
};

const getKyDetail = async (id: string) => {
  const data = await danhGiaNangLucRepository.getKyById(id);
  if (!data) throw new Error("NOT_FOUND");
  return danhGiaNangLucMapper.toKyResponse(data);
};

const assertScopeExists = async (phongBanIds: string[], chucVuIds: string[]) => {
  if (phongBanIds.length > 0) {
    const found = await danhGiaNangLucRepository.getPhongBanByIds(phongBanIds);
    if (found.length !== phongBanIds.length) throw new Error("PHONG_BAN_NOT_FOUND");
  }
  if (chucVuIds.length > 0) {
    const found = await danhGiaNangLucRepository.getChucVuByIds(chucVuIds);
    if (found.length !== chucVuIds.length) throw new Error("CHUC_VU_NOT_FOUND");
  }
};

const createKy = async (body: any, user: any = {}) => {
  const { ngayBatDau, ngayKetThuc } = danhGiaNangLucValidation.validateKyDanhGia(body);
  const maKyExists = await danhGiaNangLucRepository.getKyByMaKy(body.ma_ky);
  if (maKyExists) throw new Error("DUPLICATE_MA_KY");

  // Business: HR chi chon PHONG BAN, khong chon tung chuc vu — he thong tu lay
  // toan bo chuc vu trong pham vi phong ban (xem findEmployeesInScope), va tu
  // dong lay khung nang luc theo tung cap phong ban x chuc vu (xem generateForms).
  const phongBanIds = uniqueIds(body.id_phong_ban);
  if (phongBanIds.length === 0) throw new Error("PHONG_BAN_REQUIRED");
  await assertScopeExists(phongBanIds, []);

  const data = {
    id: randomId("KNL", 20),
    ma_ky: body.ma_ky,
    ten_ky: body.ten_ky,
    loai_ky: body.loai_ky,
    ngay_bat_dau: ngayBatDau,
    ngay_ket_thuc: ngayKetThuc,
    yeu_cau_nhan_xet_quan_ly: Boolean(body.yeu_cau_nhan_xet_quan_ly),
    loai_hop_dong: body.loai_hop_dong || null,
    cccd_nguoi_tao: user.cccd,
  };

  const result = await danhGiaNangLucRepository.createKyWithScope(data, phongBanIds, []);
  await auditTrailService.write({
    user,
    hanh_dong: "CREATE_KY_DANH_GIA_NANG_LUC",
    doi_tuong: "ky_danh_gia_nang_luc",
    id_doi_tuong: data.id,
    du_lieu_moi: result,
  });
  return danhGiaNangLucMapper.toKyResponse(result);
};

const assertKyDraft = (ky: any) => {
  if (!ky) throw new Error("NOT_FOUND");
  if (ky.trang_thai !== "DRAFT") throw new Error("KY_NOT_DRAFT");
};

const toDateOnlyString = (date: Date) => date.toISOString().slice(0, 10);

const updateKy = async (id: string, body: any) => {
  const exists = await danhGiaNangLucRepository.getKyById(id);
  assertKyDraft(exists);

  const { ngayBatDau, ngayKetThuc } = danhGiaNangLucValidation.validateKyDanhGia({
    ma_ky: body.ma_ky ?? exists!.ma_ky,
    ten_ky: body.ten_ky ?? exists!.ten_ky,
    loai_ky: body.loai_ky ?? exists!.loai_ky,
    ngay_bat_dau: body.ngay_bat_dau ?? toDateOnlyString(exists!.ngay_bat_dau),
    ngay_ket_thuc: body.ngay_ket_thuc ?? toDateOnlyString(exists!.ngay_ket_thuc),
    id_phong_ban: body.id_phong_ban,
    id_chuc_vu: body.id_chuc_vu,
  });

  if (body.ma_ky && body.ma_ky !== exists!.ma_ky) {
    const dup = await danhGiaNangLucRepository.getKyByMaKy(body.ma_ky, id);
    if (dup) throw new Error("DUPLICATE_MA_KY");
  }

  // Business: HR chi chon PHONG BAN, khong chon tung chuc vu.
  const phongBanIds =
    body.id_phong_ban !== undefined ? uniqueIds(body.id_phong_ban) : undefined;
  if (phongBanIds !== undefined) {
    if (phongBanIds.length === 0) throw new Error("PHONG_BAN_REQUIRED");
    await assertScopeExists(phongBanIds, []);
  }

  const result = await danhGiaNangLucRepository.updateKyWithScope(
    id,
    {
      ma_ky: body.ma_ky ?? exists!.ma_ky,
      ten_ky: body.ten_ky ?? exists!.ten_ky,
      loai_ky: body.loai_ky ?? exists!.loai_ky,
      ngay_bat_dau: ngayBatDau,
      ngay_ket_thuc: ngayKetThuc,
      yeu_cau_nhan_xet_quan_ly:
        body.yeu_cau_nhan_xet_quan_ly !== undefined
          ? Boolean(body.yeu_cau_nhan_xet_quan_ly)
          : exists!.yeu_cau_nhan_xet_quan_ly,
      loai_hop_dong:
        body.loai_hop_dong !== undefined ? body.loai_hop_dong || null : exists!.loai_hop_dong,
    },
    phongBanIds,
    phongBanIds !== undefined ? [] : undefined,
  );
  return danhGiaNangLucMapper.toKyResponse(result);
};

const deleteKy = async (id: string) => {
  const exists = await danhGiaNangLucRepository.getKyById(id);
  assertKyDraft(exists);
  await danhGiaNangLucRepository.deleteKy(id);
};

const findManagerForDepartment = async (idPb: string, excludeCccd?: string) => {
  if (!idPb) return null;
  const candidates = await danhGiaNangLucRepository.findManagersInDepartment(idPb);
  const manager = candidates.find(
    (item: any) =>
      item.cccd !== excludeCccd &&
      canonicalRole(item.tai_khoan?.vai_tro?.ten_vai_tro) === VAI_TRO.TRUONG_PHONG,
  );
  return manager?.cccd || null;
};

const generateEmployeeList = async (idKy: string) => {
  const ky = await danhGiaNangLucRepository.getKyById(idKy);
  if (!ky) throw new Error("NOT_FOUND");
  if (ky.trang_thai !== "DRAFT") throw new Error("KY_INVALID_TRANSITION");

  const phongBanIds = ky.pham_vi_phong_ban.map((row: any) => row.id_pb);
  const chucVuIds = ky.pham_vi_chuc_vu.map((row: any) => row.id_chuc_vu);
  const employees = await danhGiaNangLucRepository.findEmployeesInScope(
    phongBanIds,
    chucVuIds,
    ky.loai_hop_dong,
  );

  // Business: neu co chuc vu trong pham vi phong ban chua co khung nang luc
  // thi bao loi, khong cho tao danh sach nhan vien.
  const pairsInScope = new Map<string, { id_pb: string; id_chuc_vu: string; ten_chuc_vu: string }>();
  for (const employee of employees) {
    const qd = employee.quyet_dinh_nhan_su?.[0];
    const idPb = qd?.id_pban_moi;
    const idChucVu = qd?.id_chuc_vu_moi;
    if (idPb && idChucVu) {
      pairsInScope.set(`${idPb}:${idChucVu}`, {
        id_pb: idPb,
        id_chuc_vu: idChucVu,
        ten_chuc_vu: qd?.chuc_vu?.ten_chuc_vu || idChucVu,
      });
    }
  }
  const distinctPairs = Array.from(pairsInScope.values());
  if (distinctPairs.length > 0) {
    const existingKhung = await danhGiaNangLucRepository.getKhungByPairs(distinctPairs);
    const existingKeys = new Set(existingKhung.map((k: any) => `${k.id_pb}:${k.id_chuc_vu}`));
    const missing = distinctPairs.filter((p) => !existingKeys.has(`${p.id_pb}:${p.id_chuc_vu}`));
    if (missing.length > 0) {
      const error: any = new Error("KHUNG_NANG_LUC_MISSING");
      error.missing = missing;
      throw error;
    }
  }

  const rows = [];
  for (const employee of employees) {
    const qd = employee.quyet_dinh_nhan_su?.[0];
    const idPb = qd?.id_pban_moi || null;
    const managerCccd = idPb ? await findManagerForDepartment(idPb, employee.cccd) : null;
    rows.push({
      id: randomId("DS", 25),
      id_ky: idKy,
      cccd_nv: employee.cccd,
      id_pb_snapshot: idPb,
      id_chuc_vu_snapshot: qd?.id_chuc_vu_moi || null,
      chuc_danh_snapshot: qd?.chuc_vu?.ten_chuc_vu || null,
      cccd_manager_snapshot: managerCccd,
      trang_thai: managerCccd ? "VALID" : "INVALID",
    });
  }

  const updatedKy = await danhGiaNangLucRepository.createDanhSachNv(idKy, rows);
  const danhSach = await danhGiaNangLucRepository.getDanhSachNvByKy(idKy);
  return {
    ky: danhGiaNangLucMapper.toKyResponse(updatedKy),
    danh_sach_nhan_vien: danhSach.map(danhGiaNangLucMapper.toDanhSachNvResponse),
  };
};

const generateForms = async (idKy: string) => {
  const ky = await danhGiaNangLucRepository.getKyById(idKy);
  if (!ky) throw new Error("NOT_FOUND");
  if (ky.trang_thai !== "EMPLOYEE_LIST_CREATED") throw new Error("KY_INVALID_TRANSITION");

  const allRows = await danhGiaNangLucRepository.getDanhSachNvByKy(idKy);
  const validRows = allRows.filter((row: any) => row.trang_thai === "VALID");
  if (validRows.length === 0) throw new Error("NO_VALID_EMPLOYEES");

  const distinctPairs = Array.from(
    new Map(
      validRows
        .filter((row: any) => row.id_pb_snapshot && row.id_chuc_vu_snapshot)
        .map((row: any) => [
          `${row.id_pb_snapshot}:${row.id_chuc_vu_snapshot}`,
          { id_pb: row.id_pb_snapshot, id_chuc_vu: row.id_chuc_vu_snapshot },
        ]),
    ).values(),
  );
  const khungRows = await danhGiaNangLucRepository.getKhungByPairs(distinctPairs as any);
  const khungByPair = new Map(khungRows.map((k: any) => [`${k.id_pb}:${k.id_chuc_vu}`, k]));

  const forms: any[] = [];
  const chiTiet: any[] = [];

  for (const row of validRows) {
    const employee = await danhGiaNangLucRepository.getEmployeeForSnapshot(row.cccd_nv);
    if (!employee) continue;
    const qd = employee.quyet_dinh_nhan_su?.[0];
    const chucVu = qd?.chuc_vu;
    const khung = khungByPair.get(`${row.id_pb_snapshot}:${row.id_chuc_vu_snapshot}`);
    if (!khung) throw new Error("KHUNG_NANG_LUC_MISSING");
    const luongP1 = getLuongP1Snapshot(employee, chucVu?.id_chuc_vu);
    const luongP2ToiDa = Number(chucVu?.luong_p2_toi_da || 0);
    const phieuId = randomId("PNL", 20);

    forms.push({
      id: phieuId,
      id_ky: idKy,
      cccd_nv: row.cccd_nv,
      cccd_manager: row.cccd_manager_snapshot,
      luong_p1_snapshot: luongP1,
      luong_p2_toi_da_snapshot: luongP2ToiDa,
      trang_thai: "WAITING_EMPLOYEE",
    });

    for (const tc of khung.chi_tiet) {
      chiTiet.push({
        id: randomId("CT", 20),
        id_phieu: phieuId,
        id_tieu_chi: tc.id_tieu_chi,
        ten_tieu_chi_snapshot: tc.tieu_chi.ten_tieu_chi,
        trong_so_snapshot: Number(tc.trong_so),
        diem_toi_da_snapshot: 10,
      });
    }
  }

  const updatedKy = await danhGiaNangLucRepository.createFormsForKy(idKy, forms, chiTiet);
  return danhGiaNangLucMapper.toKyResponse(updatedKy);
};

const assertKyTransition = (ky: any, fromStatus: string) => {
  if (!ky) throw new Error("NOT_FOUND");
  if (ky.trang_thai !== fromStatus) throw new Error("KY_INVALID_TRANSITION");
};

const openKy = async (idKy: string, user: any = {}) => {
  const ky = await danhGiaNangLucRepository.getKyById(idKy);
  assertKyTransition(ky, "FORM_GENERATED");
  const result = await danhGiaNangLucRepository.updateKyTrangThai(idKy, "OPEN");
  await auditTrailService.write({
    user,
    hanh_dong: "OPEN_KY_DANH_GIA_NANG_LUC",
    doi_tuong: "ky_danh_gia_nang_luc",
    id_doi_tuong: idKy,
    du_lieu_cu: ky,
    du_lieu_moi: result,
  });
  return danhGiaNangLucMapper.toKyResponse(result);
};

const closeKy = async (idKy: string, user: any = {}) => {
  const ky = await danhGiaNangLucRepository.getKyById(idKy);
  assertKyTransition(ky, "OPEN");
  const result = await danhGiaNangLucRepository.updateKyTrangThai(idKy, "CLOSED");
  await auditTrailService.write({
    user,
    hanh_dong: "CLOSE_KY_DANH_GIA_NANG_LUC",
    doi_tuong: "ky_danh_gia_nang_luc",
    id_doi_tuong: idKy,
    du_lieu_cu: ky,
    du_lieu_moi: result,
  });
  return danhGiaNangLucMapper.toKyResponse(result);
};

const lockKy = async (idKy: string, user: any = {}) => {
  const ky = await danhGiaNangLucRepository.getKyById(idKy);
  assertKyTransition(ky, "CLOSED");

  const unlockedCount = await danhGiaNangLucRepository.countUnlockedForms(idKy);
  if (unlockedCount > 0) throw new Error("FORMS_NOT_READY");

  const openFeedbackCount = await danhGiaNangLucRepository.countOpenFeedbackForKy(idKy);
  if (openFeedbackCount > 0) throw new Error("FEEDBACK_PENDING");

  const result = await danhGiaNangLucRepository.lockFormsAndKy(idKy, new Date());
  await auditTrailService.write({
    user,
    hanh_dong: "LOCK_KY_DANH_GIA_NANG_LUC",
    doi_tuong: "ky_danh_gia_nang_luc",
    id_doi_tuong: idKy,
    du_lieu_cu: ky,
    du_lieu_moi: result,
  });
  return danhGiaNangLucMapper.toKyResponse(result);
};

// --- Phieu danh gia (Evaluation Form) ---

const scopeFiltersForUser = (filters: any, user: any = {}) => {
  if (isDepartmentManager(user)) return { ...filters, cccd_manager: user.cccd };
  if (isPrivilegedRole(user)) return filters;
  return { ...filters, cccd_nv: user.cccd };
};

const getAllPhieu = async (filters: any = {}, user: any = {}) => {
  const scoped = scopeFiltersForUser(filters, user);
  const data = await danhGiaNangLucRepository.getAllPhieu(scoped);
  return data.map(danhGiaNangLucMapper.toPhieuListResponse);
};

const assertPhieuViewAccess = (phieu: any, user: any = {}) => {
  if (isPrivilegedRole(user)) return;
  if (isDepartmentManager(user)) {
    if (phieu.cccd_manager !== user.cccd) throw new Error("SCOPE_DENIED");
    return;
  }
  if (phieu.cccd_nv !== user.cccd) throw new Error("SCOPE_DENIED");
};

const getPhieuDetail = async (id: string, user: any = {}) => {
  const data = await danhGiaNangLucRepository.getPhieuById(id);
  if (!data) throw new Error("NOT_FOUND");
  assertPhieuViewAccess(data, user);
  return danhGiaNangLucMapper.toPhieuDetailResponse(data);
};

const buildChiTietUpdates = (
  phieu: any,
  scores: any[],
  scoreField: "diem_tu_danh_gia" | "diem_quan_ly",
  commentField: "nhan_xet_tu_danh_gia" | "nhan_xet_quan_ly",
) => {
  const scoreMap = new Map(scores.map((item: any) => [item.id_tieu_chi, item]));
  return phieu.chi_tiet
    .filter((row: any) => scoreMap.has(row.id_tieu_chi))
    .map((row: any) => {
      const item: any = scoreMap.get(row.id_tieu_chi);
      return {
        id: row.id,
        data: {
          [scoreField]: Number(item.diem),
          ...(item.nhan_xet !== undefined ? { [commentField]: item.nhan_xet } : {}),
        },
      };
    });
};

const selfEvaluate = async (id: string, body: any, user: any = {}) => {
  const phieu = await danhGiaNangLucRepository.getPhieuById(id);
  if (!phieu) throw new Error("NOT_FOUND");
  if (phieu.cccd_nv !== user.cccd) throw new Error("SCOPE_DENIED");
  if (!["WAITING_EMPLOYEE", "REOPENED"].includes(phieu.trang_thai)) {
    throw new Error("INVALID_STATUS");
  }
  danhGiaNangLucValidation.validateSelfEvaluate(body);

  const chiTietUpdates = buildChiTietUpdates(
    phieu,
    body.scores,
    "diem_tu_danh_gia",
    "nhan_xet_tu_danh_gia",
  );

  let phieuData: any = {};
  if (body.submit === true) {
    const scoredIds = new Set(body.scores.map((item: any) => item.id_tieu_chi));
    const missing = phieu.chi_tiet.filter((row: any) => !scoredIds.has(row.id_tieu_chi));
    if (missing.length > 0) throw new Error("SCORE_INCOMPLETE");
    phieuData = { trang_thai: "WAITING_MANAGER", employee_submitted_at: new Date() };
  }

  const result = await danhGiaNangLucRepository.updatePhieuWithChiTiet(
    id,
    phieuData,
    chiTietUpdates,
  );
  return danhGiaNangLucMapper.toPhieuDetailResponse(result);
};

const managerEvaluate = async (id: string, body: any, user: any = {}) => {
  const phieu = await danhGiaNangLucRepository.getPhieuById(id);
  if (!phieu) throw new Error("NOT_FOUND");
  if (phieu.cccd_manager !== user.cccd) throw new Error("SCOPE_DENIED");
  if (!["WAITING_MANAGER", "REOPENED"].includes(phieu.trang_thai)) {
    throw new Error("INVALID_STATUS");
  }
  danhGiaNangLucValidation.validateManagerEvaluate(body);

  const chiTietUpdates = buildChiTietUpdates(
    phieu,
    body.scores,
    "diem_quan_ly",
    "nhan_xet_quan_ly",
  );

  let phieuData: any = {};
  if (body.submit === true) {
    const scoreMap = new Map(body.scores.map((item: any) => [item.id_tieu_chi, item]));
    const missing = phieu.chi_tiet.filter((row: any) => !scoreMap.has(row.id_tieu_chi));
    if (missing.length > 0) throw new Error("SCORE_INCOMPLETE");

    if (phieu.ky?.yeu_cau_nhan_xet_quan_ly) {
      const missingComment = body.scores.some(
        (item: any) => !item.nhan_xet || String(item.nhan_xet).trim() === "",
      );
      if (missingComment) throw new Error("COMMENT_REQUIRED");
    }

    phieuData = { trang_thai: "WAITING_CALCULATION", manager_submitted_at: new Date() };
  }

  const result = await danhGiaNangLucRepository.updatePhieuWithChiTiet(
    id,
    phieuData,
    chiTietUpdates,
  );
  if (body.submit === true) {
    await auditTrailService.write({
      user,
      hanh_dong: "MANAGER_SUBMIT_PHIEU_DANH_GIA_NANG_LUC",
      doi_tuong: "phieu_danh_gia_nang_luc",
      id_doi_tuong: id,
      du_lieu_cu: phieu,
      du_lieu_moi: result,
    });
  }
  return danhGiaNangLucMapper.toPhieuDetailResponse(result);
};

const xepLoaiFromScore = (diem: number) => {
  if (diem >= 90) return "Excellent";
  if (diem >= 80) return "Good";
  if (diem >= 65) return "Pass";
  return "Need Improvement";
};

const calculatePhieu = async (id: string, user: any = {}) => {
  const phieu = await danhGiaNangLucRepository.getPhieuById(id);
  if (!phieu) throw new Error("NOT_FOUND");
  if (phieu.trang_thai !== "WAITING_CALCULATION") throw new Error("INVALID_STATUS");

  const totalWeight = phieu.chi_tiet.reduce(
    (sum: number, row: any) => sum + Number(row.trong_so_snapshot),
    0,
  );
  if (totalWeight <= 0) throw new Error("SCORE_INCOMPLETE");

  const weighted = phieu.chi_tiet.reduce((sum: number, row: any) => {
    if (row.diem_quan_ly === null || row.diem_quan_ly === undefined) {
      throw new Error("SCORE_INCOMPLETE");
    }
    const diemToiDa = Number(row.diem_toi_da_snapshot) || 1;
    const tyLe = Number(row.diem_quan_ly) / diemToiDa;
    return sum + tyLe * Number(row.trong_so_snapshot);
  }, 0);

  const diemCuoiCung = roundDecimal((weighted / totalWeight) * 100);
  const xepLoai = xepLoaiFromScore(diemCuoiCung);
  const luongP2ThucNhan = roundMoney(
    (Number(phieu.luong_p2_toi_da_snapshot) || 0) * (diemCuoiCung / 100),
  );

  const result = await danhGiaNangLucRepository.updatePhieu(id, {
    diem_cuoi_cung: diemCuoiCung,
    xep_loai: xepLoai,
    luong_p2_thuc_nhan: luongP2ThucNhan,
    calculated_at: new Date(),
  });
  await auditTrailService.write({
    user,
    hanh_dong: "CALCULATE_PHIEU_DANH_GIA_NANG_LUC",
    doi_tuong: "phieu_danh_gia_nang_luc",
    id_doi_tuong: id,
    du_lieu_cu: phieu,
    du_lieu_moi: result,
  });
  return danhGiaNangLucMapper.toPhieuDetailResponse(result);
};

const publishPhieu = async (id: string, user: any = {}) => {
  const phieu = await danhGiaNangLucRepository.getPhieuById(id);
  if (!phieu) throw new Error("NOT_FOUND");
  if (phieu.trang_thai !== "WAITING_CALCULATION") throw new Error("INVALID_STATUS");
  if (phieu.diem_cuoi_cung === null || phieu.diem_cuoi_cung === undefined) {
    throw new Error("NOT_CALCULATED");
  }
  const result = await danhGiaNangLucRepository.updatePhieu(id, {
    trang_thai: "PUBLISHED",
    published_at: new Date(),
  });
  await auditTrailService.write({
    user,
    hanh_dong: "PUBLISH_PHIEU_DANH_GIA_NANG_LUC",
    doi_tuong: "phieu_danh_gia_nang_luc",
    id_doi_tuong: id,
    du_lieu_cu: phieu,
    du_lieu_moi: result,
  });
  return danhGiaNangLucMapper.toPhieuDetailResponse(result);
};

const reopenPhieu = async (id: string) => {
  const phieu = await danhGiaNangLucRepository.getPhieuById(id);
  if (!phieu) throw new Error("NOT_FOUND");
  if (phieu.trang_thai !== "PUBLISHED") throw new Error("INVALID_STATUS");
  const result = await danhGiaNangLucRepository.updatePhieu(id, {
    trang_thai: "REOPENED",
    reopened_at: new Date(),
    reopen_count: { increment: 1 },
  });
  return danhGiaNangLucMapper.toPhieuDetailResponse(result);
};

// --- Phan hoi (Feedback) ---

const createFeedback = async (body: any, user: any = {}) => {
  danhGiaNangLucValidation.validateFeedback(body);
  const phieu = await danhGiaNangLucRepository.getPhieuById(body.id_phieu);
  if (!phieu) throw new Error("NOT_FOUND");
  if (phieu.cccd_nv !== user.cccd) throw new Error("SCOPE_DENIED");
  if (phieu.trang_thai !== "PUBLISHED") throw new Error("INVALID_STATUS");

  const result = await danhGiaNangLucRepository.createFeedback({
    id: randomId("FB", 25),
    id_phieu: body.id_phieu,
    cccd_nv: user.cccd,
    ly_do: body.ly_do,
    attachment: body.attachment || null,
  });
  return danhGiaNangLucMapper.toFeedbackResponse(result);
};

const getAllFeedback = async (filters: any = {}, user: any = {}) => {
  const scoped = isPrivilegedRole(user) ? filters : { ...filters, cccd_nv: user.cccd };
  const data = await danhGiaNangLucRepository.getAllFeedback(scoped);
  return data.map(danhGiaNangLucMapper.toFeedbackResponse);
};

const getFeedbackDetail = async (id: string, user: any = {}) => {
  const data = await danhGiaNangLucRepository.getFeedbackById(id);
  if (!data) throw new Error("NOT_FOUND");
  if (!isPrivilegedRole(user) && data.cccd_nv !== user.cccd) {
    throw new Error("SCOPE_DENIED");
  }
  return danhGiaNangLucMapper.toFeedbackResponse(data);
};

const processFeedback = async (id: string, body: any, user: any = {}) => {
  danhGiaNangLucValidation.validateProcessFeedback(body);
  const feedback = await danhGiaNangLucRepository.getFeedbackById(id);
  if (!feedback) throw new Error("NOT_FOUND");
  if (feedback.trang_thai !== "OPEN") throw new Error("INVALID_STATUS");

  const reopenPhieuId = body.decision === "ACCEPTED" ? feedback.id_phieu : undefined;
  if (reopenPhieuId) {
    const phieu = await danhGiaNangLucRepository.getPhieuById(reopenPhieuId);
    if (!phieu || phieu.trang_thai !== "PUBLISHED") {
      throw new Error("PHIEU_NOT_PUBLISHED");
    }
  }

  const now = new Date();
  const result = await danhGiaNangLucRepository.processFeedback(
    id,
    {
      trang_thai: body.decision,
      phan_hoi_xu_ly: body.phan_hoi_xu_ly,
      cccd_nguoi_xu_ly: user.cccd,
      resolved_at: now,
    },
    reopenPhieuId,
    now,
  );
  await auditTrailService.write({
    user,
    hanh_dong: `PROCESS_FEEDBACK_${body.decision}`,
    doi_tuong: "phan_hoi_danh_gia_nang_luc",
    id_doi_tuong: id,
    du_lieu_cu: feedback,
    du_lieu_moi: result,
  });
  return danhGiaNangLucMapper.toFeedbackResponse(result);
};

export const danhGiaNangLucService = {
  getAllKhung,
  getKhungDetail,
  createKhung,
  updateKhung,
  deleteKhung,
  getAllTieuChi,
  createTieuChi,
  updateTieuChi,
  deleteTieuChi,
  getAllKy,
  getKyDetail,
  createKy,
  updateKy,
  deleteKy,
  generateEmployeeList,
  generateForms,
  openKy,
  closeKy,
  lockKy,
  getAllPhieu,
  getPhieuDetail,
  selfEvaluate,
  managerEvaluate,
  calculatePhieu,
  publishPhieu,
  reopenPhieu,
  createFeedback,
  getAllFeedback,
  getFeedbackDetail,
  processFeedback,
};

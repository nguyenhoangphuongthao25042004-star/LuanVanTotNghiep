import { p3Mapper } from "../mapper/p3Mapper";
import { p3Repository } from "../repositories/p3Repository";
import { p3Validation } from "../validations/p3Validation";
import { auditTrailService } from "./auditTrailService";

const roundDecimal = (value: number, digits = 2) => Number(value.toFixed(digits));
const roundMoney = (value: number) => Number(value.toFixed(2));

const generateSequenceId = async (prefix: string, counter: number, maxLength = 10) =>
  `${prefix}${String(counter + 1).padStart(4, "0")}`.slice(0, maxLength);

const getStableCode = (value: string, length: number) => {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash.toString(36).toUpperCase().padStart(length, "0").slice(-length);
};

const generateDetailId = (prefix: string, parentId: string, index: number) =>
  `${prefix}${getStableCode(parentId, 9)}${String(index + 1).padStart(2, "0")}`.slice(0, 12);

const getCurrentNhanSu = (employee: any) => employee?.quyet_dinh_nhan_su?.[0];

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

const isHrRole = (user: any = {}) => normalizeRole(user.role) === "hr";

const isEmployeeRole = (user: any = {}) =>
  ["nhan vien", "employee"].includes(normalizeRole(user.role));

const getCurrentDepartmentId = (employee: any) =>
  getCurrentNhanSu(employee)?.id_pban_moi ||
  getCurrentNhanSu(employee)?.phong_ban?.id_pb;

const assertManagerOwnsDepartment = (employee: any, manager: any, idPhongBan: string, user: any = {}) => {
  if (!isDepartmentManager(user)) return;
  if (!user.cccd || manager?.cccd !== user.cccd) throw new Error("P3_MANAGER_SCOPE_DENIED");
  const employeeDepartment = getCurrentDepartmentId(employee);
  const managerDepartment = getCurrentDepartmentId(manager);
  if (
    !employeeDepartment ||
    !managerDepartment ||
    employeeDepartment !== idPhongBan ||
    managerDepartment !== idPhongBan
  ) {
    throw new Error("P3_MANAGER_SCOPE_DENIED");
  }
};

const assertManagerOwnsGanKpi = (ganKpi: any, user: any = {}) => {
  if (isDepartmentManager(user) && ganKpi.cccd_truong_phong !== user.cccd) {
    throw new Error("P3_MANAGER_SCOPE_DENIED");
  }
};

const assertEmployeeCanViewGanKpi = (ganKpi: any, user: any = {}) => {
  if (!isEmployeeRole(user)) return;
  if (ganKpi.cccd_nv !== user.cccd) throw new Error("P3_EMPLOYEE_SCOPE_DENIED");
  if (!["APPROVED", "LOCKED"].includes(ganKpi.trang_thai)) {
    throw new Error("P3_KPI_NOT_VISIBLE_TO_EMPLOYEE");
  }
};

const assertUniqueKpiName = async (name: string, excludeId?: string) => {
  const exists = await p3Repository.getKpiByName(name, excludeId);
  if (exists) throw new Error("DUPLICATE_NAME");
};

const getAllHeSo = async () => {
  const data = await p3Repository.getAllHeSo();
  return data.map(p3Mapper.toHeSoResponse);
};

const createHeSo = async (body: any) => {
  const { diemTu, diemDen, heSo } = p3Validation.validateHeSo(body, true);
  const exists = await p3Repository.getHeSoById(body.id);
  if (exists) throw new Error("DUPLICATE_ID");
  const data = await p3Repository.createHeSo({
    id: body.id,
    diem_tu: diemTu,
    diem_den: diemDen,
    he_so: heSo,
    trang_thai: body.trang_thai || "AP_DUNG",
    mo_ta: body.mo_ta,
  });
  return p3Mapper.toHeSoResponse(data);
};

const updateHeSo = async (id: string, body: any) => {
  const { diemTu, diemDen, heSo } = p3Validation.validateHeSo(body);
  const exists = await p3Repository.getHeSoById(id);
  if (!exists) throw new Error("NOT_FOUND");
  const data = await p3Repository.updateHeSo(id, {
    diem_tu: diemTu,
    diem_den: diemDen,
    he_so: heSo,
    trang_thai: body.trang_thai || exists.trang_thai,
    mo_ta: body.mo_ta,
  });
  return p3Mapper.toHeSoResponse(data);
};

const deleteHeSo = async (id: string) => {
  const exists = await p3Repository.getHeSoById(id);
  if (!exists) throw new Error("NOT_FOUND");
  return p3Repository.deleteHeSo(id);
};

const getAllKpi = async () => {
  const data = await p3Repository.getAllKpi();
  return data.map(p3Mapper.toKpiResponse);
};

const createKpi = async (body: any) => {
  p3Validation.validateKpi(body, true);
  const exists = await p3Repository.getKpiById(body.id);
  if (exists) throw new Error("DUPLICATE_ID");
  await assertUniqueKpiName(body.ten_kpi);
  const data = await p3Repository.createKpi({
    id: body.id,
    ten_kpi: body.ten_kpi,
    don_vi_tinh: body.don_vi_tinh,
    mo_ta: body.mo_ta,
    trang_thai: body.trang_thai || "AP_DUNG",
  });
  return p3Mapper.toKpiResponse(data);
};

const updateKpi = async (id: string, body: any) => {
  p3Validation.validateKpi(body);
  const exists = await p3Repository.getKpiById(id);
  if (!exists) throw new Error("NOT_FOUND");
  await assertUniqueKpiName(body.ten_kpi, id);
  const data = await p3Repository.updateKpi(id, {
    ten_kpi: body.ten_kpi,
    don_vi_tinh: body.don_vi_tinh,
    mo_ta: body.mo_ta,
    trang_thai: body.trang_thai || exists.trang_thai,
  });
  return p3Mapper.toKpiResponse(data);
};

const deleteKpi = async (id: string) => {
  const exists = await p3Repository.getKpiById(id);
  if (!exists) throw new Error("NOT_FOUND");
  return p3Repository.deleteKpi(id);
};

const getFormGanKpi = async (cccdNv: string, filters: any = {}, user: any = {}) => {
  p3Validation.validateCccd("CCCD nhan vien", cccdNv);
  const employee = await p3Repository.getNhanVienForP3(cccdNv);
  if (!employee) throw new Error("NHAN_VIEN_NOT_FOUND");

  const employeeNhanSu = getCurrentNhanSu(employee);
  if (!employeeNhanSu?.phong_ban) throw new Error("PHONG_BAN_NOT_FOUND");
  if (!employeeNhanSu?.chuc_vu) throw new Error("KPI_NOT_FOUND");
  if (isDepartmentManager(user)) {
    const manager = user.cccd ? await p3Repository.getNhanVienForP3(user.cccd) : null;
    if (!manager) throw new Error("MANAGER_NOT_FOUND");
    assertManagerOwnsDepartment(employee, manager, employeeNhanSu.phong_ban.id_pb, user);
  }
  const nhomChucDanh = employeeNhanSu.chuc_vu?.nhom_chuc_danh;
  if (!nhomChucDanh) throw new Error("NHOM_CHUC_DANH_NOT_FOUND");

  const thang = filters.thang ? Number(filters.thang) : new Date().getMonth() + 1;
  const nam = filters.nam ? Number(filters.nam) : new Date().getFullYear();
  const kpi = await p3Repository.getAllKpi();

  return {
    nhan_vien: {
      cccd: employee.cccd,
      ho_ten: employee.ho_ten,
      phong_ban: employeeNhanSu.phong_ban.ten_pb,
      id_pb: employeeNhanSu.phong_ban.id_pb,
    },
    chuc_vu: {
      id_chuc_vu: employeeNhanSu.chuc_vu.id_chuc_vu,
      ten_chuc_vu: employeeNhanSu.chuc_vu.ten_chuc_vu,
    },
    nhom_chuc_danh: {
      id_nhom_chuc_danh: nhomChucDanh.id_nhom_chuc_danh,
      ten_nhom: nhomChucDanh.ten_nhom,
      luong_p3_toi_da: Number(nhomChucDanh.luong_p3_toi_da || 0),
    },
    thang,
    nam,
    kpi_goi_y: kpi.map(p3Mapper.toKpiResponse),
  };
};

const resolveKpiDetail = async (idGanKpi: string, item: any, index: number) => {
  const kpi = item.id_kpi ? await p3Repository.getKpiById(item.id_kpi) : null;
  if (item.id_kpi && (!kpi || kpi.trang_thai !== "AP_DUNG")) throw new Error("KPI_NOT_FOUND");

  const tenKpi = kpi?.ten_kpi || item.ten_kpi_snapshot || item.ten_kpi;
  if (!tenKpi) throw new Error("KPI_NOT_FOUND");
  return {
    id: generateDetailId("D", idGanKpi, index),
    id_gan_kpi: idGanKpi,
    id_kpi: kpi?.id || null,
    ten_kpi_snapshot: tenKpi,
    don_vi_tinh_snapshot: kpi?.don_vi_tinh || item.don_vi_tinh_snapshot || item.don_vi_tinh || null,
    trong_so_snapshot: Number(item.trong_so ?? item.trong_so_snapshot),
    diem_target: Number(item.diem_target),
    ghi_chu: item.ghi_chu,
  };
};

const buildGanKpiBase = async (body: any, user: any = {}, existingId?: string) => {
  const { thang, nam } = p3Validation.validateGanKpi(body);
  const [employee, manager] = await Promise.all([
    p3Repository.getNhanVienForP3(body.cccd_nv),
    p3Repository.getNhanVienForP3(body.cccd_truong_phong || user.cccd),
  ]);
  if (!employee) throw new Error("NHAN_VIEN_NOT_FOUND");
  if (!manager) throw new Error("MANAGER_NOT_FOUND");

  const employeeNhanSu = getCurrentNhanSu(employee);
  const idPhongBan = employeeNhanSu?.phong_ban?.id_pb;
  if (!idPhongBan) throw new Error("PHONG_BAN_NOT_FOUND");
  assertManagerOwnsDepartment(employee, manager, idPhongBan, user);
  const nhomChucDanh = employeeNhanSu.chuc_vu?.nhom_chuc_danh;
  if (!nhomChucDanh) throw new Error("NHOM_CHUC_DANH_NOT_FOUND");

  const idGanKpi =
    existingId || (await generateSequenceId("P3_", await p3Repository.countGanKpi()));
  const details = [];
  let tongTrongSo = 0;
  for (let i = 0; i < body.tieu_chi.length; i += 1) {
    const detail = await resolveKpiDetail(idGanKpi, body.tieu_chi[i], i);
    tongTrongSo += Number(detail.trong_so_snapshot);
    details.push(detail);
  }
  if (Math.abs(tongTrongSo - 100) > 0.001) throw new Error("KPI_WEIGHT_INVALID");

  return {
    idGanKpi,
    thang,
    nam,
    data: {
      id: idGanKpi,
      id_pb_snapshot: idPhongBan,
      cccd_nv: body.cccd_nv,
      cccd_truong_phong: body.cccd_truong_phong || user.cccd,
      id_nhom_chuc_danh_snapshot: nhomChucDanh.id_nhom_chuc_danh,
      thang,
      nam,
      luong_p3_toi_da_snapshot: Number(nhomChucDanh.luong_p3_toi_da || 0),
      trang_thai: body.trang_thai === "SUBMITTED" ? "SUBMITTED" : "DRAFT",
      submitted_at: body.trang_thai === "SUBMITTED" ? new Date() : null,
      phan_hoi_giam_doc: null,
      rejected_at: null,
    },
    details,
  };
};

const createGanKpi = async (body: any, user: any = {}) => {
  const payload = await buildGanKpiBase(body, user);
  const exists = await p3Repository.getGanKpiByEmployeeMonth(
    body.cccd_nv,
    payload.thang,
    payload.nam,
  );
  if (exists) throw new Error("DUPLICATE_GAN_KPI");
  const data = await p3Repository.createGanKpiWithDetails(payload.data, payload.details);
  return p3Mapper.toGanKpiResponse(data);
};

const createGanKpiBatch = async (body: any, user: any = {}) => {
  p3Validation.validateGanKpiBatch(body);
  const results = [];
  for (const employee of body.nhan_vien) {
    const data = await createGanKpi(
      {
        cccd_nv: employee.cccd_nv,
        cccd_truong_phong: body.cccd_truong_phong || user.cccd,
        thang: body.thang,
        nam: body.nam,
        trang_thai: body.trang_thai,
        tieu_chi: employee.tieu_chi,
      },
      user,
    );
    results.push(data);
  }
  return results;
};

const updateGanKpi = async (id: string, body: any, user: any = {}) => {
  const exists = await p3Repository.getGanKpiById(id);
  if (!exists) throw new Error("NOT_FOUND");
  assertManagerOwnsGanKpi(exists, user);
  if (!["DRAFT", "REJECTED"].includes(exists.trang_thai)) throw new Error("KPI_LOCKED");
  const payload = await buildGanKpiBase(body, user, id);
  const duplicate = await p3Repository.getGanKpiByEmployeeMonth(
    body.cccd_nv,
    payload.thang,
    payload.nam,
  );
  if (duplicate && duplicate.id !== id) throw new Error("DUPLICATE_GAN_KPI");
  const data = await p3Repository.updateGanKpiWithDetails(id, payload.data, payload.details);
  return p3Mapper.toGanKpiResponse(data);
};

const getAllGanKpi = async (filters: any = {}, user: any = {}) => {
  const scopedFilters = {
    ...filters,
    ...(isDepartmentManager(user) ? { cccd_truong_phong: user.cccd } : {}),
    ...(isEmployeeRole(user) ? { cccd_nv: user.cccd } : {}),
  };
  const data = await p3Repository.getAllGanKpi(scopedFilters);
  const visible = isEmployeeRole(user)
    ? data.filter((item: any) => ["APPROVED", "LOCKED"].includes(item.trang_thai))
    : data;
  return visible.map(p3Mapper.toGanKpiListResponse);
};

const getBatchActionItems = async (body: any, defaultManager?: string) => {
  p3Validation.validateGanKpiBatchAction(body);
  if (Array.isArray(body.ids) && body.ids.length > 0) {
    const items = [];
    for (const id of body.ids) {
      const item = await p3Repository.getGanKpiById(String(id));
      if (!item) throw new Error("NOT_FOUND");
      items.push(item);
    }
    return items;
  }

  const data = await p3Repository.getAllGanKpi({
    cccd_truong_phong: body.cccd_truong_phong || defaultManager,
    thang: body.thang,
    nam: body.nam,
    trang_thai: body.trang_thai,
  });
  if (data.length === 0) throw new Error("NOT_FOUND");
  return data;
};

const getGanKpiDetail = async (id: string, user: any = {}) => {
  const data = await p3Repository.getGanKpiById(id);
  if (!data) throw new Error("NOT_FOUND");
  assertManagerOwnsGanKpi(data, user);
  assertEmployeeCanViewGanKpi(data, user);
  return p3Mapper.toGanKpiResponse(data);
};

const submitGanKpi = async (id: string, user: any = {}) => {
  return submitGanKpiToDirector(id, user);
};

// Truong phong gui KPI (chi tieu) cho Giam doc duyet dau thang, truoc khi nhan vien thuc hien.
const submitGanKpiToDirector = async (id: string, user: any = {}) => {
  const exists = await p3Repository.getGanKpiById(id);
  if (!exists) throw new Error("NOT_FOUND");
  if (!["DRAFT", "REJECTED"].includes(exists.trang_thai)) throw new Error("INVALID_STATUS");
  const data = await p3Repository.updateTrangThaiGanKpi(id, {
    trang_thai: "SUBMITTED",
    submitted_at: new Date(),
    approved_at: null,
    rejected_at: null,
  });
  await auditTrailService.write({ user, hanh_dong: "SUBMIT_TO_DIRECTOR", doi_tuong: "gan_kpi_p3", id_doi_tuong: id, du_lieu_cu: exists, du_lieu_moi: data });
  return p3Mapper.toGanKpiResponse(data);
};

const submitGanKpiBatch = async (body: any, user: any = {}) => {
  const items = await getBatchActionItems(body, user.cccd);
  const invalid = items.find((item: any) => !["DRAFT", "REJECTED"].includes(item.trang_thai));
  if (invalid) throw new Error("INVALID_STATUS");
  const data = await p3Repository.updateManyTrangThaiGanKpi(
    items.map((item: any) => item.id),
    {
      trang_thai: "SUBMITTED",
      submitted_at: new Date(),
      approved_at: null,
      rejected_at: null,
    },
  );
  return data.map(p3Mapper.toGanKpiListResponse);
};

// Giam doc duyet chi tieu KPI (chot) — nhan vien duoc thuc hien tu day, chua co diem so.
const approveGanKpi = async (id: string, user: any = {}) => {
  const exists = await p3Repository.getGanKpiById(id);
  if (!exists) throw new Error("NOT_FOUND");
  if (exists.trang_thai !== "SUBMITTED") throw new Error("INVALID_STATUS");
  const data = await p3Repository.updateTrangThaiGanKpi(id, {
    trang_thai: "APPROVED",
    cccd_nguoi_duyet: user.cccd,
    approved_at: new Date(),
    phan_hoi_giam_doc: null,
    rejected_at: null,
  });
  await auditTrailService.write({ user, hanh_dong: "APPROVE_KPI_TARGET", doi_tuong: "gan_kpi_p3", id_doi_tuong: id, du_lieu_cu: exists, du_lieu_moi: data });
  return p3Mapper.toGanKpiResponse(data);
};

const approveGanKpiBatch = async (body: any, user: any = {}) => {
  const items = await getBatchActionItems({ ...body, trang_thai: body.trang_thai || "SUBMITTED" });
  const invalid = items.find((item: any) => item.trang_thai !== "SUBMITTED");
  if (invalid) throw new Error("INVALID_STATUS");
  const data = await p3Repository.updateManyTrangThaiGanKpi(
    items.map((item: any) => item.id),
    {
      trang_thai: "APPROVED",
      cccd_nguoi_duyet: user.cccd,
      approved_at: new Date(),
      phan_hoi_giam_doc: null,
      rejected_at: null,
    },
  );
  return data.map(p3Mapper.toGanKpiListResponse);
};

const rejectGanKpi = async (id: string, body: any = {}, user: any = {}) => {
  p3Validation.validatePhanHoiGiamDoc(body);
  const exists = await p3Repository.getGanKpiById(id);
  if (!exists) throw new Error("NOT_FOUND");
  if (exists.trang_thai !== "SUBMITTED") throw new Error("INVALID_STATUS");
  const data = await p3Repository.updateTrangThaiGanKpi(id, {
    trang_thai: "DRAFT",
    cccd_nguoi_duyet: user.cccd,
    phan_hoi_giam_doc: body.phan_hoi_giam_doc,
    rejected_at: new Date(),
    approved_at: null,
  });
  await auditTrailService.write({ user, hanh_dong: "REJECT_TO_DRAFT", doi_tuong: "gan_kpi_p3", id_doi_tuong: id, du_lieu_cu: exists, du_lieu_moi: data });
  return p3Mapper.toGanKpiResponse(data);
};

const rejectGanKpiBatch = async (body: any, user: any = {}) => {
  p3Validation.validatePhanHoiGiamDoc(body);
  const items = await getBatchActionItems({ ...body, trang_thai: body.trang_thai || "SUBMITTED" });
  const invalid = items.find((item: any) => item.trang_thai !== "SUBMITTED");
  if (invalid) throw new Error("INVALID_STATUS");
  const data = await p3Repository.updateManyTrangThaiGanKpi(
    items.map((item: any) => item.id),
    {
      trang_thai: "DRAFT",
      cccd_nguoi_duyet: user.cccd,
      phan_hoi_giam_doc: body.phan_hoi_giam_doc,
      rejected_at: new Date(),
      approved_at: null,
    },
  );
  return data.map(p3Mapper.toGanKpiListResponse);
};

// Cuoi thang: Truong phong duoc chi dinh (cccd_truong_phong) cham diem thuc te. Chi duoc
// thuc hien 1 lan, khi KPI da duoc Giam doc duyet (APPROVED); sau khi cham xong (LOCKED)
// khong the cham lai — dung "submit, khong sua" theo Business.
const evaluateGanKpi = async (id: string, body: any, user: any = {}) => {
  p3Validation.validateDanhGia(body);
  const exists = await p3Repository.getGanKpiById(id);
  if (!exists) throw new Error("NOT_FOUND");
  assertManagerOwnsGanKpi(exists, user);
  if (exists.trang_thai !== "APPROVED") {
    throw new Error("KPI_NOT_EFFECTIVE");
  }
  const scoreMap = new Map(body.tieu_chi.map((item: any) => [item.id, item]));
  if (scoreMap.size !== exists.chi_tiet_gan_kpi_p3.length) {
    throw new Error("SCORE_INCOMPLETE");
  }

  let tongDiem = 0;
  const details = exists.chi_tiet_gan_kpi_p3.map((detail: any) => {
    const score = scoreMap.get(detail.id) as any;
    if (!score) throw new Error("SCORE_INCOMPLETE");
    const diemDat = Number(score.diem_dat);
    const diemTarget = Number(detail.diem_target);
    const diemQuyDoi = roundDecimal((diemDat / diemTarget) * Number(detail.trong_so_snapshot));
    tongDiem += diemQuyDoi;
    return {
      id: detail.id,
      diem_dat: diemDat,
      diem_quy_doi: diemQuyDoi,
      ghi_chu: score.ghi_chu,
    };
  });

  tongDiem = roundDecimal(tongDiem);
  const heSo = await p3Repository.findHeSoByScore(tongDiem);
  if (!heSo) throw new Error("HE_SO_NOT_FOUND");
  const heSoKpi = Number(heSo.he_so);
  const luongP3 = roundMoney(Number(exists.luong_p3_toi_da_snapshot || 0) * heSoKpi);
  const data = await p3Repository.updateDanhGiaGanKpi(
    id,
    {
      tong_diem: tongDiem,
      he_so_kpi: heSoKpi,
      luong_p3_thuc_nhan: luongP3,
      trang_thai: "LOCKED",
      ngay_cong_khai: new Date(),
      evaluated_at: new Date(),
    },
    details,
  );
  await auditTrailService.write({ user, hanh_dong: "EVALUATE_AND_LOCK", doi_tuong: "gan_kpi_p3", id_doi_tuong: id, du_lieu_cu: exists, du_lieu_moi: data });
  return p3Mapper.toGanKpiResponse(data);
};

const createEmployeeFeedback = async (id: string, body: any, user: any = {}) => {
  if (!body.noi_dung) throw new Error("NOI_DUNG_REQUIRED");
  const exists = await p3Repository.getGanKpiById(id);
  if (!exists) throw new Error("NOT_FOUND");
  assertEmployeeCanViewGanKpi(exists, user);
  if (exists.trang_thai !== "LOCKED") throw new Error("INVALID_STATUS");
  const data = await p3Repository.createPhanHoiKpi({
    id_phan_hoi: `PHKPI${String((await p3Repository.countPhanHoiKpi()) + 1).padStart(6, "0")}`,
    id_gan_kpi: id,
    cccd_nv: user.cccd,
    noi_dung: String(body.noi_dung),
  });
  await auditTrailService.write({ user, hanh_dong: "EMPLOYEE_FEEDBACK", doi_tuong: "phan_hoi_kpi_p3", id_doi_tuong: data.id_phan_hoi, du_lieu_moi: data });
  return data;
};

const resolveEmployeeFeedback = async (idPhanHoi: string, body: any, user: any = {}) => {
  const exists = await p3Repository.getPhanHoiKpiById(idPhanHoi);
  if (!exists) throw new Error("PHAN_HOI_NOT_FOUND");
  const ganKpi = await p3Repository.getGanKpiById(exists.id_gan_kpi);
  if (!ganKpi) throw new Error("NOT_FOUND");
  assertManagerOwnsGanKpi(ganKpi, user);
  if (ganKpi.trang_thai !== "LOCKED") throw new Error("INVALID_STATUS");
  const status = String(body.trang_thai || "RESOLVED").toUpperCase();
  if (!["RESOLVED", "REJECTED"].includes(status)) throw new Error("INVALID_STATUS");
  const data = await p3Repository.updatePhanHoiKpi(idPhanHoi, {
    trang_thai: status,
    phan_hoi_quan_ly: body.phan_hoi_quan_ly || body.phan_hoi || null,
    cccd_nguoi_xu_ly: user.cccd || null,
    resolved_at: new Date(),
  });
  await auditTrailService.write({ user, hanh_dong: status, doi_tuong: "phan_hoi_kpi_p3", id_doi_tuong: idPhanHoi, du_lieu_cu: exists, du_lieu_moi: data });
  return data;
};

const getLichSuNhanVien = async (cccdNv: string, user: any = {}) => {
  p3Validation.validateCccd("CCCD nhan vien", cccdNv);
  if (isEmployeeRole(user) && user.cccd !== cccdNv) throw new Error("P3_EMPLOYEE_SCOPE_DENIED");
  const data = await p3Repository.getAllGanKpi({
    cccd_nv: cccdNv,
  });
  const visible = isEmployeeRole(user)
    ? data.filter((item: any) => ["APPROVED", "LOCKED"].includes(item.trang_thai))
    : data;
  return visible.map(p3Mapper.toGanKpiListResponse);
};

const getBaoCaoCuoiThang = async (filters: any = {}, user: any = {}) => {
  const data = await p3Repository.getAllGanKpi({
    ...filters,
    ...(isDepartmentManager(user) ? { cccd_truong_phong: user.cccd } : {}),
    trang_thai: "LOCKED",
  });
  return data.map(p3Mapper.toGanKpiListResponse);
};

const updateNhomChucDanhP3 = async (id: string, body: any) => {
  const exists = await p3Repository.getNhomChucDanhById(id);
  if (!exists) throw new Error("NHOM_CHUC_DANH_NOT_FOUND");

  const data: any = {};
  if (body.luong_p3_toi_da !== undefined) {
    p3Validation.validateLuongP3(body);
    data.luong_p3_toi_da = Number(body.luong_p3_toi_da);
  }
  if (body.ten_nhom !== undefined) {
    if (!body.ten_nhom) throw new Error("Ten nhom chuc danh khong duoc de trong");
    const nameExists = await p3Repository.getNhomChucDanhByName(body.ten_nhom, id);
    if (nameExists) throw new Error("DUPLICATE_NAME");
    data.ten_nhom = body.ten_nhom;
  }
  if (body.mo_ta !== undefined) data.mo_ta = body.mo_ta;

  const updated = await p3Repository.updateNhomChucDanhP3(id, data);
  return p3Mapper.toNhomChucDanhP3Response(updated);
};

const getAllNhomChucDanhP3 = async () => {
  const data = await p3Repository.getAllNhomChucDanh();
  return data.map(p3Mapper.toNhomChucDanhP3Response);
};

const createNhomChucDanhP3 = async (body: any) => {
  p3Validation.validateNhomChucDanh(body, true);
  const exists = await p3Repository.getNhomChucDanhById(body.id);
  if (exists) throw new Error("DUPLICATE_ID");
  const nameExists = await p3Repository.getNhomChucDanhByName(body.ten_nhom);
  if (nameExists) throw new Error("DUPLICATE_NAME");
  const data = await p3Repository.createNhomChucDanh({
    id_nhom_chuc_danh: body.id,
    ten_nhom: body.ten_nhom,
    luong_p3_toi_da: Number(body.luong_p3_toi_da || 0),
    mo_ta: body.mo_ta,
  });
  return p3Mapper.toNhomChucDanhP3Response(data);
};

const deleteNhomChucDanhP3 = async (id: string) => {
  const exists = await p3Repository.getNhomChucDanhById(id);
  if (!exists) throw new Error("NHOM_CHUC_DANH_NOT_FOUND");
  if ((exists.chuc_vu || []).length > 0) throw new Error("NOT_DELETE");
  return p3Repository.deleteNhomChucDanh(id);
};

export const p3Service = {
  getAllHeSo,
  createHeSo,
  updateHeSo,
  deleteHeSo,
  getAllKpi,
  createKpi,
  updateKpi,
  deleteKpi,
  getFormGanKpi,
  createGanKpi,
  createGanKpiBatch,
  updateGanKpi,
  getAllGanKpi,
  getGanKpiDetail,
  submitGanKpi,
  submitGanKpiToDirector,
  submitGanKpiBatch,
  approveGanKpi,
  approveGanKpiBatch,
  rejectGanKpi,
  rejectGanKpiBatch,
  evaluateGanKpi,
  createEmployeeFeedback,
  resolveEmployeeFeedback,
  getLichSuNhanVien,
  getBaoCaoCuoiThang,
  updateNhomChucDanhP3,
  getAllNhomChucDanhP3,
  createNhomChucDanhP3,
  deleteNhomChucDanhP3,
};

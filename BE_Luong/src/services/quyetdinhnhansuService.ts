import { prisma } from "../config/prisma";

const DATE_ONLY = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

const DECISION_TYPES = [
  {
    ma: "NANG_BAC_LUONG",
    ten: "Nâng bậc lương",
    cap_nhat: "Tạo quyết định lương mới, dùng cho P1 các kỳ lương tiếp theo",
    gia_tri_sau: "id_bang_luong_cv hoặc bac",
  },
  {
    ma: "HA_BAC_LUONG",
    ten: "Hạ bậc lương",
    cap_nhat: "Tạo quyết định lương mới, dùng cho P1 các kỳ lương tiếp theo",
    gia_tri_sau: "id_bang_luong_cv hoặc bac",
  },
  {
    ma: "THANG_CHUC",
    ten: "Thăng chức",
    cap_nhat: "Tạo quyết định nhân sự mới với chức vụ mới",
    gia_tri_sau: "id_chuc_vu",
  },
  {
    ma: "BO_NHIEM",
    ten: "Bổ nhiệm",
    cap_nhat: "Tạo quyết định nhân sự mới với chức vụ mới",
    gia_tri_sau: "id_chuc_vu",
  },
  {
    ma: "MIEN_NHIEM",
    ten: "Miễn nhiệm",
    cap_nhat: "Tạo quyết định nhân sự mới với chức vụ sau miễn nhiệm nếu có",
    gia_tri_sau: "id_chuc_vu",
  },
  {
    ma: "THUYEN_CHUYEN",
    ten: "Thuyên chuyển công tác",
    cap_nhat: "Tạo quyết định nhân sự mới với phòng ban/đơn vị mới",
    gia_tri_sau: "id_pb",
  },
  {
    ma: "KHAC",
    ten: "Quyết định khác",
    cap_nhat: "Chỉ ghi nhận và lưu lịch sử theo nội dung quyết định",
    gia_tri_sau: "noi_dung hoặc gia_tri_sau",
  },
];

const generateId = (prefix: string, maxLength: number) => {
  const token = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`.toUpperCase();
  return `${prefix}${token}`.slice(0, maxLength);
};

const previousDay = (date: Date) => {
  const result = new Date(date);
  result.setDate(result.getDate() - 1);
  return result;
};

const normalizeText = (value: any) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .trim()
    .toUpperCase();

const normalizeDecisionType = (value: any) => {
  const normalized = normalizeText(value).replace(/[\s-]+/g, "_");
  const aliases: Record<string, string> = {
    TANG_LUONG: "NANG_BAC_LUONG",
    NANG_LUONG: "NANG_BAC_LUONG",
    NANG_BAC: "NANG_BAC_LUONG",
    GIAM_LUONG: "HA_BAC_LUONG",
    HA_LUONG: "HA_BAC_LUONG",
    HA_BAC: "HA_BAC_LUONG",
    THUYEN_CHUYEN_CONG_TAC: "THUYEN_CHUYEN",
    DIEU_CHUYEN: "THUYEN_CHUYEN",
    DIEU_DONG: "THUYEN_CHUYEN",
    KHAC: "KHAC",
  };
  return aliases[normalized] || normalized;
};

const parseValue = (value: any) => {
  if (value === null || value === undefined) return {};
  if (typeof value === "object") return value;
  const text = String(value).trim();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return { value: text };
  }
};

const stringifyValue = (value: any) => {
  if (typeof value === "string") return value;
  return JSON.stringify(value || {});
};

const errorMessage = (error: any) => (error instanceof Error ? error.message : String(error || "UNKNOWN_ERROR"));

const getCurrentNhanSu = (employee: any) => employee?.quyet_dinh_nhan_su?.[0];
const getCurrentLuong = (employee: any) => employee?.quyet_dinh_luong?.[0];

const employeeInclude = {
  quyet_dinh_nhan_su: {
    where: { trang_thai: "HIEU_LUC" },
    orderBy: { ngay_hieu_luc: "desc" as const },
    take: 1,
    include: { phong_ban: true, chuc_vu: true },
  },
  quyet_dinh_luong: {
    where: { trang_thai: "HIEU_LUC" },
    orderBy: { ngay_ap_dung: "desc" as const },
    take: 1,
    include: { bang_luong_chuc_vu: true },
  },
};

const toDecisionResponse = (item: any) => ({
  id: item.id,
  so_quyet_dinh: item.so_quyet_dinh,
  cccd_nv: item.cccd_nv,
  loai_quyet_dinh: item.loai_quyet_dinh,
  gia_tri_truoc: item.gia_tri_truoc,
  gia_tri_sau: item.gia_tri_sau,
  ngay_hieu_luc: item.ngay_hieu_luc,
  ly_do: item.ly_do,
  nguoi_ky: item.nguoi_ky,
  ghi_chu_he_thong: item.ghi_chu_he_thong,
  trang_thai: item.trang_thai,
  cccd_hr_ghi_nhan: item.cccd_hr_ghi_nhan,
  applied_at: item.applied_at,
  created_at: item.created_at,
  updated_at: item.updated_at,
});

const extractRows = (body: any = {}) => {
  if (Array.isArray(body)) return body;
  if (Array.isArray(body.decisions)) return body.decisions;
  if (Array.isArray(body.rows)) return body.rows;
  if (body.cccd_nv || body.cccd || body.so_quyet_dinh || body.loai_quyet_dinh || body.loai || body.type) {
    return [body];
  }
  return [];
};

const getAllDecisions = async (filters: any = {}) => {
  await applyDueDecisions();
  const data = await prisma.quyet_dinh_nhan_su_ngoai_he_thong.findMany({
    where: {
      ...(filters.cccd_nv ? { cccd_nv: String(filters.cccd_nv) } : {}),
      ...(filters.loai_quyet_dinh ? { loai_quyet_dinh: normalizeDecisionType(filters.loai_quyet_dinh) } : {}),
      ...(filters.trang_thai ? { trang_thai: normalizeText(filters.trang_thai) } : {}),
    },
    orderBy: [{ ngay_hieu_luc: "desc" }, { created_at: "desc" }],
  });
  return data.map(toDecisionResponse);
};

const getDecisionDetail = async (id: string) => {
  const decision = await prisma.quyet_dinh_nhan_su_ngoai_he_thong.findFirst({
    where: { OR: [{ id }, { so_quyet_dinh: id }] },
  });
  if (!decision) throw new Error("PERSONNEL_DECISION_NOT_FOUND");

  const [employee, history] = await Promise.all([
    prisma.nhan_vien.findUnique({ where: { cccd: decision.cccd_nv }, include: employeeInclude }),
    prisma.lich_su_thay_doi_nhan_su.findMany({
      where: { so_quyet_dinh: decision.so_quyet_dinh },
      orderBy: { created_at: "desc" },
    }),
  ]);

  return {
    ...toDecisionResponse(decision),
    nhan_vien: employee
      ? {
          cccd: employee.cccd,
          ho_ten: employee.ho_ten,
          chuc_vu_hien_tai: getCurrentNhanSu(employee)?.chuc_vu || null,
          phong_ban_hien_tai: getCurrentNhanSu(employee)?.phong_ban || null,
          bac_luong_hien_tai: getCurrentLuong(employee)?.bang_luong_chuc_vu || null,
        }
      : null,
    lich_su_ap_dung: history,
  };
};

const getHistory = async (filters: any = {}) => {
  return prisma.lich_su_thay_doi_nhan_su.findMany({
    where: {
      ...(filters.cccd_nv ? { cccd_nv: String(filters.cccd_nv) } : {}),
      ...(filters.so_quyet_dinh ? { so_quyet_dinh: String(filters.so_quyet_dinh) } : {}),
      ...(filters.loai_thay_doi ? { loai_thay_doi: normalizeDecisionType(filters.loai_thay_doi) } : {}),
    },
    orderBy: [{ ngay_hieu_luc: "desc" }, { created_at: "desc" }],
  });
};

const getDecisionOptions = async (cccdNv: string, rawDecisionType?: any) => {
  const decisionType = normalizeDecisionType(rawDecisionType);
  const employee = await prisma.nhan_vien.findUnique({ where: { cccd: cccdNv }, include: employeeInclude });
  if (!employee) throw new Error("NHAN_VIEN_NOT_FOUND");

  const currentNhanSu = getCurrentNhanSu(employee);
  const currentSalary = getCurrentLuong(employee)?.bang_luong_chuc_vu;
  const currentPositionId = currentNhanSu?.id_chuc_vu_moi;
  const currentDepartmentId = currentNhanSu?.id_pban_moi;

  const response: any = {
    nhan_vien: {
      cccd: employee.cccd,
      ho_ten: employee.ho_ten,
      chuc_vu_hien_tai: currentNhanSu?.chuc_vu || null,
      phong_ban_hien_tai: currentNhanSu?.phong_ban || null,
      bac_luong_hien_tai: currentSalary || null,
    },
    loai_quyet_dinh: DECISION_TYPES,
  };

  if (!decisionType || ["NANG_BAC_LUONG", "HA_BAC_LUONG"].includes(decisionType)) {
    const bands = currentPositionId
      ? await prisma.bang_luong_chuc_vu.findMany({
          where: {
            trang_thai: "AP_DUNG",
            cau_hinh_luong_p1_chuc_vu: { id_chuc_vu: currentPositionId, trang_thai: "AP_DUNG" },
            ...(decisionType === "NANG_BAC_LUONG" && currentSalary ? { bac: { gt: currentSalary.bac } } : {}),
            ...(decisionType === "HA_BAC_LUONG" && currentSalary ? { bac: { lt: currentSalary.bac } } : {}),
          },
          include: { cau_hinh_luong_p1_chuc_vu: { include: { chuc_vu: true } } },
          orderBy: [{ bac: "asc" }, { ngay_ap_dung: "desc" }],
        })
      : [];
    response.bac_luong_hop_le = bands.map((band) => ({
      id_bang_luong_cv: band.id_bang_luong_cv,
      bac: band.bac,
      ty_le: Number(band.ty_le),
      luong: Number(band.luong),
      ngay_ap_dung: band.ngay_ap_dung,
      chuc_vu: band.cau_hinh_luong_p1_chuc_vu.chuc_vu,
    }));
  }

  if (!decisionType || ["THANG_CHUC", "BO_NHIEM", "MIEN_NHIEM"].includes(decisionType)) {
    response.chuc_vu_hop_le = await prisma.chuc_vu.findMany({
      where: {
        trang_thai: "hoat_dong",
        ...(currentPositionId ? { NOT: { id_chuc_vu: currentPositionId } } : {}),
      },
      orderBy: { ten_chuc_vu: "asc" },
    });
  }

  if (!decisionType || decisionType === "THUYEN_CHUYEN") {
    response.phong_ban_hop_le = await prisma.phong_ban.findMany({
      where: {
        trang_thai: "hoat_dong",
        ...(currentDepartmentId ? { NOT: { id_pb: currentDepartmentId } } : {}),
      },
      orderBy: { ten_pb: "asc" },
    });
  }

  return response;
};

const resolveCurrentValue = (employee: any, decisionType: string) => {
  const ns = getCurrentNhanSu(employee);
  const salary = getCurrentLuong(employee);
  if (["NANG_BAC_LUONG", "HA_BAC_LUONG"].includes(decisionType)) {
    return salary?.bang_luong_chuc_vu
      ? JSON.stringify({
          id_bang_luong_cv: salary.bang_luong_chuc_vu.id_bang_luong_cv,
          bac: salary.bang_luong_chuc_vu.bac,
          luong: Number(salary.bang_luong_chuc_vu.luong),
        })
      : null;
  }
  if (["THANG_CHUC", "BO_NHIEM", "MIEN_NHIEM"].includes(decisionType)) {
    return ns?.chuc_vu
      ? JSON.stringify({ id_chuc_vu: ns.chuc_vu.id_chuc_vu, ten_chuc_vu: ns.chuc_vu.ten_chuc_vu })
      : null;
  }
  if (decisionType === "THUYEN_CHUYEN") {
    return ns?.phong_ban ? JSON.stringify({ id_pb: ns.phong_ban.id_pb, ten_pb: ns.phong_ban.ten_pb }) : null;
  }
  return null;
};

const buildAfterValue = (row: any) => {
  if (row.gia_tri_sau !== undefined && row.gia_tri_sau !== null && String(row.gia_tri_sau).trim()) {
    return stringifyValue(row.gia_tri_sau);
  }
  return JSON.stringify({
    ...(row.id_bang_luong_cv ? { id_bang_luong_cv: row.id_bang_luong_cv } : {}),
    ...(row.id_chuc_vu ? { id_chuc_vu: row.id_chuc_vu } : {}),
    ...(row.id_pb || row.id_pban ? { id_pb: row.id_pb || row.id_pban } : {}),
    ...(row.bac ? { bac: Number(row.bac) } : {}),
    ...(row.noi_dung || row.noi_dung_quyet_dinh ? { noi_dung: row.noi_dung || row.noi_dung_quyet_dinh } : {}),
  });
};

const findSalaryBandForEmployee = async (employee: any, after: any) => {
  const currentPositionId = getCurrentNhanSu(employee)?.id_chuc_vu_moi;
  if (!currentPositionId) return null;
  const include = { cau_hinh_luong_p1_chuc_vu: { include: { chuc_vu: true } } };
  if (after.id_bang_luong_cv || after.value) {
    return prisma.bang_luong_chuc_vu.findFirst({
      where: {
        id_bang_luong_cv: String(after.id_bang_luong_cv || after.value),
        trang_thai: "AP_DUNG",
        cau_hinh_luong_p1_chuc_vu: { id_chuc_vu: currentPositionId, trang_thai: "AP_DUNG" },
      },
      include,
    });
  }
  const bac = Number(after.bac);
  if (!bac) return null;
  return prisma.bang_luong_chuc_vu.findFirst({
    where: {
      bac,
      trang_thai: "AP_DUNG",
      cau_hinh_luong_p1_chuc_vu: { id_chuc_vu: currentPositionId, trang_thai: "AP_DUNG" },
    },
    include,
    orderBy: { ngay_ap_dung: "desc" },
  });
};

const normalizeAfterValue = async (row: any, employee: any, decisionType: string, errors: string[]) => {
  const after = parseValue(buildAfterValue(row));
  if (["NANG_BAC_LUONG", "HA_BAC_LUONG"].includes(decisionType) && !after.id_bang_luong_cv && !after.bac && !after.value) {
    errors.push("Thiếu bậc lương hoặc id_bang_luong_cv sau điều chỉnh");
    return buildAfterValue(row);
  }
  if (["THANG_CHUC", "BO_NHIEM", "MIEN_NHIEM"].includes(decisionType) && !after.id_chuc_vu && !after.value) {
    errors.push("Thiếu chức vụ sau điều chỉnh");
    return buildAfterValue(row);
  }
  if (decisionType === "THUYEN_CHUYEN" && !after.id_pb && !after.id_pban && !after.value) {
    errors.push("Thiếu phòng ban sau điều chỉnh");
    return buildAfterValue(row);
  }
  if (decisionType === "KHAC" && Object.keys(after).length === 0) {
    errors.push("Thiếu nội dung quyết định");
    return buildAfterValue(row);
  }

  if (!employee) return buildAfterValue(row);

  if (["NANG_BAC_LUONG", "HA_BAC_LUONG"].includes(decisionType)) {
    const band = await findSalaryBandForEmployee(employee, after);
    if (!band) {
      errors.push("Bậc lương sau điều chỉnh không thuộc chức vụ hiện tại của nhân viên");
      return buildAfterValue(row);
    }
    const currentBand = getCurrentLuong(employee)?.bang_luong_chuc_vu;
    if (currentBand?.id_bang_luong_cv === band.id_bang_luong_cv) {
      errors.push("Bậc lương mới không được trùng bậc lương hiện tại");
    }
    if (decisionType === "NANG_BAC_LUONG" && currentBand && Number(band.bac) <= Number(currentBand.bac)) {
      errors.push("Nâng bậc lương phải chọn bậc cao hơn bậc hiện tại");
    }
    if (decisionType === "HA_BAC_LUONG" && currentBand && Number(band.bac) >= Number(currentBand.bac)) {
      errors.push("Hạ bậc lương phải chọn bậc thấp hơn bậc hiện tại");
    }
    return JSON.stringify({
      id_bang_luong_cv: band.id_bang_luong_cv,
      bac: band.bac,
      luong: Number(band.luong),
      id_chuc_vu: band.cau_hinh_luong_p1_chuc_vu.id_chuc_vu,
      ten_chuc_vu: band.cau_hinh_luong_p1_chuc_vu.chuc_vu?.ten_chuc_vu,
      ngay_ap_dung: band.ngay_ap_dung,
    });
  }

  if (["THANG_CHUC", "BO_NHIEM", "MIEN_NHIEM"].includes(decisionType)) {
    const nextPositionId = String(after.id_chuc_vu || after.value);
    const currentPositionId = getCurrentNhanSu(employee)?.id_chuc_vu_moi;
    if (nextPositionId === currentPositionId) {
      errors.push("Chức vụ mới không được trùng chức vụ hiện tại");
      return buildAfterValue(row);
    }
    const position = await prisma.chuc_vu.findFirst({
      where: { id_chuc_vu: nextPositionId, NOT: { id_chuc_vu: currentPositionId || undefined } },
    });
    if (!position) {
      errors.push("Chức vụ sau điều chỉnh không tồn tại hoặc đang là chức vụ hiện tại");
      return buildAfterValue(row);
    }
    return JSON.stringify({
      id_chuc_vu: position.id_chuc_vu,
      ten_chuc_vu: position.ten_chuc_vu,
      id_nhom_chuc_danh: position.id_nhom_chuc_danh,
    });
  }

  if (decisionType === "THUYEN_CHUYEN") {
    const nextDepartmentId = String(after.id_pb || after.id_pban || after.value);
    const currentDepartmentId = getCurrentNhanSu(employee)?.id_pban_moi;
    if (nextDepartmentId === currentDepartmentId) {
      errors.push("Phòng ban mới không được trùng phòng ban hiện tại");
      return buildAfterValue(row);
    }
    const department = await prisma.phong_ban.findFirst({
      where: { id_pb: nextDepartmentId, NOT: { id_pb: currentDepartmentId || undefined } },
    });
    if (!department) {
      errors.push("Phòng ban sau điều chỉnh không tồn tại hoặc đang là phòng ban hiện tại");
      return buildAfterValue(row);
    }
    return JSON.stringify({ id_pb: department.id_pb, ten_pb: department.ten_pb });
  }

  return stringifyValue(after);
};

const previewDecisions = async (body: any = {}) => {
  const rows = extractRows(body);
  if (!rows.length) throw new Error("PERSONNEL_DECISION_EMPTY");

  const normalizedNumbers = rows.map((row: any, index: number) =>
    String(row.so_quyet_dinh || `QDNS-${Date.now()}-${index + 1}`).trim().slice(0, 50)
  );
  const duplicateInPayload = normalizedNumbers.filter((value: string, index: number) => normalizedNumbers.indexOf(value) !== index);
  const existingNumbers = await prisma.quyet_dinh_nhan_su_ngoai_he_thong.findMany({
    where: { so_quyet_dinh: { in: normalizedNumbers } },
    select: { so_quyet_dinh: true },
  });
  const existingSet = new Set(existingNumbers.map((item) => item.so_quyet_dinh));
  const duplicateEmployeeDateTypes = rows
    .map((row: any) => {
      const cccdNv = String(row.cccd_nv || row.cccd || "").trim();
      const decisionType = normalizeDecisionType(row.loai_quyet_dinh || row.loai || row.type);
      const effectiveDate = row.ngay_hieu_luc ? DATE_ONLY(new Date(row.ngay_hieu_luc)) : null;
      return cccdNv && decisionType && effectiveDate && !Number.isNaN(effectiveDate.getTime())
        ? `${cccdNv}-${effectiveDate.toISOString().slice(0, 10)}-${decisionType}`
        : "";
    })
    .filter(Boolean)
    .filter((value: string, index: number, list: string[]) => list.indexOf(value) !== index);

  const result = [];
  for (const [index, row] of rows.entries()) {
    const cccdNv = String(row.cccd_nv || row.cccd || "").trim();
    const decisionType = normalizeDecisionType(row.loai_quyet_dinh || row.loai || row.type);
    const soQuyetDinh = normalizedNumbers[index];
    const errors: string[] = [];

    if (!soQuyetDinh) errors.push("Thiếu số quyết định");
    if (existingSet.has(soQuyetDinh)) errors.push("Số quyết định đã tồn tại");
    if (duplicateInPayload.includes(soQuyetDinh)) errors.push("Số quyết định bị trùng trong file/danh sách nhập");
    if (!cccdNv) errors.push("Thiếu nhân viên áp dụng");
    if (!decisionType) errors.push("Thiếu loại quyết định");
    if (!DECISION_TYPES.some((item) => item.ma === decisionType)) errors.push("Loại quyết định không được hỗ trợ");

    const employee = cccdNv ? await prisma.nhan_vien.findUnique({ where: { cccd: cccdNv }, include: employeeInclude }) : null;
    if (cccdNv && !employee) errors.push("Nhân viên không tồn tại");

    const effectiveDate = row.ngay_hieu_luc ? DATE_ONLY(new Date(row.ngay_hieu_luc)) : null;
    if (!effectiveDate || Number.isNaN(effectiveDate.getTime())) errors.push("Ngày hiệu lực không hợp lệ");
    const employeeDateTypeKey =
      cccdNv && decisionType && effectiveDate && !Number.isNaN(effectiveDate.getTime())
        ? `${cccdNv}-${effectiveDate.toISOString().slice(0, 10)}-${decisionType}`
        : "";
    if (employeeDateTypeKey && duplicateEmployeeDateTypes.includes(employeeDateTypeKey)) {
      errors.push("Một nhân viên không được có nhiều quyết định cùng loại trong cùng ngày hiệu lực");
    }

    if (cccdNv && effectiveDate && !Number.isNaN(effectiveDate.getTime())) {
      const existedSameDate = await prisma.quyet_dinh_nhan_su_ngoai_he_thong.findFirst({
        where: {
          cccd_nv: cccdNv,
          loai_quyet_dinh: decisionType,
          ngay_hieu_luc: effectiveDate,
          trang_thai: { in: ["CHO_HIEU_LUC", "DA_AP_DUNG"] },
        },
        select: { so_quyet_dinh: true, trang_thai: true },
      });
      if (existedSameDate) {
        errors.push(
          `Nhân viên đã có quyết định ${existedSameDate.so_quyet_dinh} cùng loại và cùng ngày hiệu lực ở trạng thái ${existedSameDate.trang_thai}`
        );
      }
    }

    const afterValue = await normalizeAfterValue(row, employee, decisionType, errors);

    result.push({
      so_quyet_dinh: soQuyetDinh,
      cccd_nv: cccdNv,
      ho_ten: employee?.ho_ten,
      loai_quyet_dinh: decisionType,
      gia_tri_truoc: employee ? resolveCurrentValue(employee, decisionType) : null,
      gia_tri_sau: afterValue,
      ngay_hieu_luc: effectiveDate,
      ly_do: row.ly_do || row.reason || null,
      nguoi_ky: row.nguoi_ky || body.nguoi_ky || null,
      hop_le: errors.length === 0,
      loi: errors,
    });
  }

  return {
    tong_dong: result.length,
    so_dong_hop_le: result.filter((item) => item.hop_le).length,
    so_dong_loi: result.filter((item) => !item.hop_le).length,
    rows: result,
  };
};

const createDecisions = async (body: any = {}, user: any = {}) => {
  const preview = await previewDecisions(body);
  if (preview.so_dong_loi > 0) {
    return { requires_confirmation: true, preview };
  }

  const data = preview.rows.map((row: any) => ({
    id: generateId("QDNS", 20),
    so_quyet_dinh: String(row.so_quyet_dinh).slice(0, 50),
    cccd_nv: row.cccd_nv,
    loai_quyet_dinh: row.loai_quyet_dinh,
    gia_tri_truoc: row.gia_tri_truoc,
    gia_tri_sau: row.gia_tri_sau,
    ngay_hieu_luc: row.ngay_hieu_luc,
    ly_do: row.ly_do,
    nguoi_ky: row.nguoi_ky,
    trang_thai: "CHO_HIEU_LUC",
    cccd_hr_ghi_nhan: user?.cccd || null,
  }));

  await prisma.quyet_dinh_nhan_su_ngoai_he_thong.createMany({ data });
  const applyResult = await applyDueDecisions();
  return {
    trang_thai_mac_dinh: "CHO_HIEU_LUC",
    da_tu_dong_ap_dung: applyResult.so_quyet_dinh_da_ap_dung,
    data: (
      await prisma.quyet_dinh_nhan_su_ngoai_he_thong.findMany({
        where: { id: { in: data.map((item) => item.id) } },
        orderBy: { ngay_hieu_luc: "asc" },
      })
    ).map(toDecisionResponse),
  };
};

const ensureNhanSuType = async (tx: any, id: string, name: string) => {
  await tx.loai_qd_nhan_su.upsert({
    where: { id_loai_qd_ns: id },
    update: { ten_loai_qd_ns: name },
    create: { id_loai_qd_ns: id, ten_loai_qd_ns: name },
  });
};

const ensureLuongType = async (tx: any, id: string, name: string) => {
  await tx.loai_qd_luong.upsert({
    where: { id_loai_qd_luong: id },
    update: { ten_loai_qd_luong: name },
    create: { id_loai_qd_luong: id, ten_loai_qd_luong: name },
  });
};

const resolveSalaryBand = async (tx: any, employee: any, decision: any) => {
  const after = parseValue(decision.gia_tri_sau);
  const idBangLuong = after.id_bang_luong_cv || after.idBangLuongCv || after.value;
  const currentPositionId = getCurrentNhanSu(employee)?.id_chuc_vu_moi;
  if (idBangLuong) {
    // Ban duoc chot bang id cu the tu luc tao quyet dinh (da xac thuc hop le khi do).
    // Khong doi hoi con AP_DUNG: neu bang luong bi vo hieu hoa sau do (vi du dieu chinh
    // lai thang bang P1) thi quyet dinh van phai ap dung dung bac da chon, khong duoc
    // roi vao SALARY_BAND_NOT_FOUND va bi bo qua am tham.
    return tx.bang_luong_chuc_vu.findFirst({
      where: {
        id_bang_luong_cv: String(idBangLuong),
        cau_hinh_luong_p1_chuc_vu: {
          id_chuc_vu: currentPositionId,
        },
      },
      include: { cau_hinh_luong_p1_chuc_vu: true },
    });
  }

  const bac = Number(after.bac);
  if (!bac || !currentPositionId) return null;
  return tx.bang_luong_chuc_vu.findFirst({
    where: {
      bac,
      trang_thai: "AP_DUNG",
      cau_hinh_luong_p1_chuc_vu: {
        id_chuc_vu: currentPositionId,
        trang_thai: "AP_DUNG",
      },
    },
    include: { cau_hinh_luong_p1_chuc_vu: true },
    orderBy: { ngay_ap_dung: "desc" },
  });
};

const applySalaryDecision = async (tx: any, decision: any, employee: any) => {
  const band = await resolveSalaryBand(tx, employee, decision);
  if (!band) throw new Error("SALARY_BAND_NOT_FOUND");
  const typeId = decision.loai_quyet_dinh === "HA_BAC_LUONG" ? "GL" : "TL";
  await ensureLuongType(tx, typeId, decision.loai_quyet_dinh === "HA_BAC_LUONG" ? "Hạ bậc lương" : "Nâng bậc lương");

  await tx.quyet_dinh_luong.updateMany({
    where: {
      cccd_nv: decision.cccd_nv,
      trang_thai: "HIEU_LUC",
      ngay_ap_dung: { lt: decision.ngay_hieu_luc },
      OR: [{ ngay_ket_thuc: null }, { ngay_ket_thuc: { gte: decision.ngay_hieu_luc } }],
    },
    data: { ngay_ket_thuc: previousDay(decision.ngay_hieu_luc) },
  });

  await tx.quyet_dinh_luong.create({
    data: {
      id_qd_luong: generateId("QL", 10),
      so_quyet_dinh: decision.so_quyet_dinh,
      ngay_ban_hanh: decision.created_at || new Date(),
      cccd_nv: decision.cccd_nv,
      id_bang_luong_cv: band.id_bang_luong_cv,
      id_chuc_vu: band.cau_hinh_luong_p1_chuc_vu.id_chuc_vu,
      id_loai_qd_luong: typeId,
      ngay_ap_dung: decision.ngay_hieu_luc,
      ghi_chu: decision.ly_do,
      trang_thai: "HIEU_LUC",
    },
  });
};

const applyOrgDecision = async (tx: any, decision: any, employee: any) => {
  const after = parseValue(decision.gia_tri_sau);
  const current = getCurrentNhanSu(employee);
  const currentPositionId = current?.id_chuc_vu_moi;
  const currentDepartmentId = current?.id_pban_moi;
  const nextPositionId = after.id_chuc_vu || after.idChucVu || (decision.loai_quyet_dinh === "THUYEN_CHUYEN" ? currentPositionId : after.value);
  const nextDepartmentId = after.id_pb || after.id_pban || after.idPhongBan || (decision.loai_quyet_dinh === "THUYEN_CHUYEN" ? after.value : currentDepartmentId);

  if (!nextPositionId && ["THANG_CHUC", "BO_NHIEM", "MIEN_NHIEM"].includes(decision.loai_quyet_dinh)) {
    throw new Error("CHUC_VU_NOT_FOUND");
  }
  if (!nextDepartmentId && decision.loai_quyet_dinh === "THUYEN_CHUYEN") {
    throw new Error("PHONG_BAN_NOT_FOUND");
  }

  if (nextPositionId) {
    const existsPosition = await tx.chuc_vu.findUnique({ where: { id_chuc_vu: String(nextPositionId) } });
    if (!existsPosition) throw new Error("CHUC_VU_NOT_FOUND");
  }
  if (nextDepartmentId) {
    const existsDepartment = await tx.phong_ban.findUnique({ where: { id_pb: String(nextDepartmentId) } });
    if (!existsDepartment) throw new Error("PHONG_BAN_NOT_FOUND");
  }

  const typeMap: Record<string, { id: string; name: string }> = {
    THANG_CHUC: { id: "TC", name: "Thăng chức" },
    THUYEN_CHUYEN: { id: "TDN", name: "Thuyên chuyển" },
    BO_NHIEM: { id: "BN", name: "Bổ nhiệm" },
    MIEN_NHIEM: { id: "MN", name: "Miễn nhiệm" },
  };
  const type = typeMap[decision.loai_quyet_dinh] || { id: "KHAC", name: "Quyết định khác" };
  await ensureNhanSuType(tx, type.id, type.name);

  await tx.quyet_dinh_nhan_su.updateMany({
    where: { cccd: decision.cccd_nv, trang_thai: "HIEU_LUC" },
    data: { trang_thai: "HET_HIEU_LUC", ngay_het_han: previousDay(decision.ngay_hieu_luc) },
  });

  await tx.quyet_dinh_nhan_su.create({
    data: {
      so_quyet_dinh: decision.so_quyet_dinh,
      cccd: decision.cccd_nv,
      id_pban_moi: nextDepartmentId ? String(nextDepartmentId) : currentDepartmentId,
      id_loai_qd_ns: type.id,
      id_chuc_vu_moi: nextPositionId ? String(nextPositionId) : currentPositionId,
      ngay_hieu_luc: decision.ngay_hieu_luc,
      nguoi_ky: decision.nguoi_ky || "Ngoài hệ thống",
      trang_thai: "HIEU_LUC",
    },
  });

  // Phase-1 audit fix: mien nhiem phai cascade cap nhat ho so nhan vien — neu khong,
  // nhan vien bi mien nhiem van "dang hoat dong" o cap nhan_vien (van dang nhap/tinh luong duoc).
  if (decision.loai_quyet_dinh === "MIEN_NHIEM") {
    await tx.nhan_vien.update({
      where: { cccd: decision.cccd_nv },
      data: { trang_thai: "nghi_viec", ngay_nghi_viec: decision.ngay_hieu_luc },
    });
  }
};

const applyOneDecision = async (decision: any) => {
  return prisma.$transaction(async (tx) => {
    const employee = await tx.nhan_vien.findUnique({
      where: { cccd: decision.cccd_nv },
      include: employeeInclude,
    });
    if (!employee) throw new Error("NHAN_VIEN_NOT_FOUND");

    if (["NANG_BAC_LUONG", "HA_BAC_LUONG"].includes(decision.loai_quyet_dinh)) {
      await applySalaryDecision(tx, decision, employee);
    } else if (["THANG_CHUC", "THUYEN_CHUYEN", "BO_NHIEM", "MIEN_NHIEM"].includes(decision.loai_quyet_dinh)) {
      await applyOrgDecision(tx, decision, employee);
    }

    await tx.lich_su_thay_doi_nhan_su.create({
      data: {
        id: generateId("LS", 20),
        cccd_nv: decision.cccd_nv,
        so_quyet_dinh: decision.so_quyet_dinh,
        loai_thay_doi: decision.loai_quyet_dinh,
        gia_tri_truoc: decision.gia_tri_truoc,
        gia_tri_sau: decision.gia_tri_sau,
        ngay_hieu_luc: decision.ngay_hieu_luc,
        ly_do: decision.ly_do,
        nguoi_thuc_hien: decision.cccd_hr_ghi_nhan,
      },
    });

    return tx.quyet_dinh_nhan_su_ngoai_he_thong.update({
      where: { id: decision.id },
      data: { trang_thai: "DA_AP_DUNG", applied_at: new Date(), ghi_chu_he_thong: null },
    });
  });
};

async function applyDueDecisions(today = DATE_ONLY(new Date())) {
  const due = await prisma.quyet_dinh_nhan_su_ngoai_he_thong.findMany({
    where: {
      trang_thai: "CHO_HIEU_LUC",
      ngay_hieu_luc: { lte: today },
    },
    orderBy: [{ ngay_hieu_luc: "asc" }, { created_at: "asc" }],
  });

  const applied = [];
  const failed = [];
  const appliedEmployeeDateTypes = new Set<string>();
  for (const decision of due) {
    const employeeDateTypeKey = `${decision.cccd_nv}-${decision.ngay_hieu_luc.toISOString().slice(0, 10)}-${decision.loai_quyet_dinh}`;
    if (appliedEmployeeDateTypes.has(employeeDateTypeKey)) {
      failed.push(
        await prisma.quyet_dinh_nhan_su_ngoai_he_thong.update({
          where: { id: decision.id },
          data: {
            trang_thai: "LOI_AP_DUNG",
            ghi_chu_he_thong: "Nhân viên có nhiều quyết định cùng loại trong cùng ngày hiệu lực",
          },
        })
      );
      continue;
    }
    try {
      applied.push(await applyOneDecision(decision));
      appliedEmployeeDateTypes.add(employeeDateTypeKey);
    } catch (error) {
      failed.push(
        await prisma.quyet_dinh_nhan_su_ngoai_he_thong.update({
          where: { id: decision.id },
          data: {
            trang_thai: "LOI_AP_DUNG",
            ghi_chu_he_thong: errorMessage(error),
          },
        })
      );
    }
  }

  return {
    so_quyet_dinh_den_han: due.length,
    so_quyet_dinh_da_ap_dung: applied.length,
    so_quyet_dinh_loi: failed.length,
    data: applied.map(toDecisionResponse),
    loi: failed.map(toDecisionResponse),
  };
}

let schedulerStarted = false;
const startDecisionScheduler = () => {
  if (schedulerStarted) return;
  schedulerStarted = true;
  applyDueDecisions().catch((error) => console.error("apply personnel decisions failed", error));
  setInterval(() => {
    applyDueDecisions().catch((error) => console.error("apply personnel decisions failed", error));
  }, 60 * 60 * 1000);
};

export const quyetdinhnhansuService = {
  getAllDecisions,
  getDecisionDetail,
  getDecisionOptions,
  getHistory,
  previewDecisions,
  createDecisions,
  applyDueDecisions,
  startDecisionScheduler,
};

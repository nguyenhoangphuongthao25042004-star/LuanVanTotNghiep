import { prisma } from "../config/prisma";
import { danhgiaMapper } from "../mapper/danhgiaMapper";
import { danhgiaRepository } from "../repositories/danhgiaRepository";
import { danhgiaValidation } from "../validations/danhgiaValidation";

const p1CriteriaRemoved = async (..._args: any[]) => {
  throw new Error("P1_CRITERIA_FLOW_REMOVED");
};

const roundMoney = (value: number) => Number(value.toFixed(2));

const roundDecimal = (value: number, digits = 2) => Number(value.toFixed(digits));

const generateId = (prefix: string, maxLength: number) => {
  const token = `${Date.now().toString(36)}${Math.random()
    .toString(36)
    .slice(2, 8)}`.toUpperCase();
  return `${prefix}${token.slice(-(maxLength - prefix.length))}`;
};

const buildBangBacFromConfig = (config: any, luongMucGiua?: number) => {
  const soBac = Number(config.so_bac);
  const bienDo = Number(config.bien_do);
  const buocNhay = soBac === 1 ? 0 : bienDo / (soBac - 1);
  const bacGiua = Math.ceil(soBac / 2);

  return Array.from({ length: soBac }, (_, index) => {
    const bac = index + 1;
    const tyLe = roundDecimal(100 + (bac - bacGiua) * buocNhay);
    return {
      bac,
      ty_le: tyLe,
      ...(luongMucGiua !== undefined
        ? { luong: roundMoney((luongMucGiua * tyLe) / 100) }
        : {}),
    };
  });
};

const normalizeText = (value: any) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .trim()
    .toLowerCase();

const startOfNextMonth = (date = new Date()) =>
  new Date(date.getFullYear(), date.getMonth() + 1, 1);

const previousDay = (date: Date) => {
  const result = new Date(date);
  result.setDate(result.getDate() - 1);
  return result;
};

const buildBandMapping = (raw: any) => {
  const mappings: any[] = Array.isArray(raw)
    ? raw
    : Object.entries(raw || {}).flatMap(([scope, value]: [string, any]) =>
        Object.entries(value || {}).map(([from, to]) => ({
          scope,
          tu_bac: from,
          den_bac: to,
        })),
      );

  const map = new Map<string, number>();
  for (const item of mappings) {
    const scope = String(item.id_cau_hinh_p1 || item.id_chuc_vu || item.scope || "GLOBAL");
    const from = Number(item.tu_bac ?? item.from ?? item.bac_cu);
    const to = Number(item.den_bac ?? item.to ?? item.bac_moi);
    if (!Number.isInteger(from) || !Number.isInteger(to) || from <= 0 || to <= 0) {
      throw new Error("INVALID_P1_BAND_MAPPING");
    }
    map.set(`${scope}:${from}`, to);
  }
  return map;
};

const resolveMappedBand = (mapping: Map<string, number>, draft: any, currentBac: number) =>
  mapping.get(`${draft.id_cau_hinh_p1}:${currentBac}`) ??
  mapping.get(`${draft.id_chuc_vu}:${currentBac}`) ??
  mapping.get(`GLOBAL:${currentBac}`) ??
  currentBac;

const getAllCauHinhLuong = async () => {
  const data = await danhgiaRepository.getAllCauHinhLuong();
  return data.map(danhgiaMapper.toCauHinhLuongResponse);
};

const getCauHinhLuongDetail = async (id: string) => {
  const data = await danhgiaRepository.getCauHinhLuongById(id);
  if (!data) throw new Error("NOT_FOUND");
  return danhgiaMapper.toCauHinhLuongResponse(data);
};

const createCauHinhLuong = async (body: any) => {
  danhgiaValidation.validateCreateCauHinhLuong(body);

  const exists = await danhgiaRepository.getCauHinhLuongById(body.id);
  if (exists) throw new Error("DUPLICATE_ID");

  const result = await danhgiaRepository.createCauHinhLuong({
    id: body.id,
    bien_do: Number(body.bien_do),
    so_bac: Number(body.so_bac),
    trang_thai: body.trang_thai || "AP_DUNG",
  });

  return danhgiaMapper.toCauHinhLuongResponse(result);
};

const updateCauHinhLuong = async (id: string, _body: any) => {
  const exists = await danhgiaRepository.getCauHinhLuongById(id);
  if (!exists) throw new Error("NOT_FOUND");
  throw new Error("CONFIG_IMMUTABLE");
};

const deleteCauHinhLuong = async (id: string) => {
  const exists = await danhgiaRepository.getCauHinhLuongById(id);
  if (!exists) throw new Error("NOT_FOUND");
  const result = await danhgiaRepository.deleteCauHinhLuong(id);
  return danhgiaMapper.toCauHinhLuongResponse(result);
};

const getBangBacLuongPreview = async (idCauHinhLuong?: string) => {
  const config = idCauHinhLuong
    ? await danhgiaRepository.getCauHinhLuongById(idCauHinhLuong)
    : await danhgiaRepository.getActiveCauHinhLuong();
  if (!config) throw new Error("CONFIG_NOT_FOUND");

  return {
    cau_hinh_luong: danhgiaMapper.toCauHinhLuongResponse(config),
    buoc_nhay: roundDecimal(Number(config.bien_do) / (Number(config.so_bac) - 1)),
    bac_giua: Math.ceil(Number(config.so_bac) / 2),
    bang_bac: buildBangBacFromConfig(config).map(
      danhgiaMapper.toBangBacPreviewResponse,
    ),
  };
};

const getP1TemplatePositions = async () => {
  const positions = await prisma.chuc_vu.findMany({
    where: { trang_thai: { not: "ngung_hoat_dong" } },
    orderBy: { ten_chuc_vu: "asc" },
  });

  return positions.map((item) => ({
    id_chuc_vu: item.id_chuc_vu,
    ten_chuc_vu: item.ten_chuc_vu,
    luong_muc_giua: null,
  }));
};

const buildP1Preview = async (body: any = {}) => {
  const rows = Array.isArray(body.rows) ? body.rows : [];
  if (rows.length === 0) throw new Error("P1_EMPTY_ROWS");

  const [config, positions] = await Promise.all([
    body.id_cau_hinh_luong
      ? danhgiaRepository.getCauHinhLuongById(body.id_cau_hinh_luong)
      : danhgiaRepository.getActiveCauHinhLuong(),
    prisma.chuc_vu.findMany({ orderBy: { ten_chuc_vu: "asc" } }),
  ]);
  if (!config) throw new Error("CONFIG_NOT_FOUND");

  const byId = new Map(positions.map((item) => [item.id_chuc_vu, item]));
  const byName = new Map(
    positions.map((item) => [normalizeText(item.ten_chuc_vu), item]),
  );

  const previewRows = rows.map((row: any, index: number) => {
    const idChucVu = String(row.id_chuc_vu || row.ma_chuc_vu || "").trim();
    const tenChucVu = String(row.ten_chuc_vu || row.chuc_vu || "").trim();
    const position = byId.get(idChucVu) || byName.get(normalizeText(tenChucVu));
    const luongMucGiua = Number(
      row.luong_muc_giua ?? row.luong_chuan ?? row.luong ?? 0,
    );
    const errors: string[] = [];

    if (!position) errors.push("Khong tim thay chuc vu");
    if (!Number.isFinite(luongMucGiua) || luongMucGiua <= 0) {
      errors.push("Luong muc giua phai lon hon 0");
    }

    return {
      row_index: index + 1,
      id_chuc_vu: position?.id_chuc_vu || idChucVu || null,
      ten_chuc_vu: position?.ten_chuc_vu || tenChucVu,
      luong_muc_giua: Number.isFinite(luongMucGiua) ? luongMucGiua : 0,
      hop_le: errors.length === 0,
      loi: errors,
      bang_bac: errors.length
        ? []
        : buildBangBacFromConfig(config, luongMucGiua).map((band: any) => ({
            bac: band.bac,
            ty_le: band.ty_le,
            luong: band.luong,
          })),
    };
  });

  return {
    cau_hinh_luong: danhgiaMapper.toCauHinhLuongResponse(config),
    buoc_nhay: roundDecimal(Number(config.bien_do) / (Number(config.so_bac) - 1)),
    bac_giua: Math.ceil(Number(config.so_bac) / 2),
    tong_dong: previewRows.length,
    so_dong_hop_le: previewRows.filter((item: any) => item.hop_le).length,
    so_dong_loi: previewRows.filter((item: any) => !item.hop_le).length,
    rows: previewRows,
  };
};

const createP1SalaryDraft = async (body: any = {}) => {
  const preview = await buildP1Preview(body);
  const invalid = preview.rows.filter((item: any) => !item.hop_le);
  if (invalid.length > 0) {
    return {
      requires_confirmation: true,
      message: "Du lieu P1 con loi, can kiem tra truoc khi xac nhan",
      preview,
    };
  }

  const today = new Date();
  const createdIds: string[] = [];
  const result = await prisma.$transaction(async (tx) => {
    for (const row of preview.rows) {
      const idCauHinhP1 = generateId("P1", 10);
      createdIds.push(idCauHinhP1);
      await tx.cau_hinh_luong_p1_chuc_vu.create({
        data: {
          id_cau_hinh_p1: idCauHinhP1,
          id_chuc_vu: row.id_chuc_vu,
          id_cau_hinh_luong: preview.cau_hinh_luong.id,
          luong_muc_giua: row.luong_muc_giua,
          ngay_tao: today,
          trang_thai: "KHONG_AP_DUNG",
        },
      });

      await tx.bang_luong_chuc_vu.createMany({
        data: row.bang_bac.map((band: any) => ({
          id_bang_luong_cv: `BL${idCauHinhP1.slice(2, 8)}${String(band.bac).padStart(2, "0")}`,
          id_cau_hinh_p1: idCauHinhP1,
          bac: band.bac,
          ty_le: band.ty_le,
          luong: band.luong,
          ngay_ap_dung: startOfNextMonth(today),
          trang_thai: "KHONG_AP_DUNG",
        })),
      });
    }

    return tx.cau_hinh_luong_p1_chuc_vu.findMany({
      where: { id_cau_hinh_p1: { in: createdIds } },
      include: {
        chuc_vu: true,
        cau_hinh_luong: true,
        bang_luong_chuc_vu: { orderBy: { bac: "asc" } },
      },
      orderBy: { id_chuc_vu: "asc" },
    });
  });

  return {
    trang_thai_mac_dinh: "KHONG_AP_DUNG",
    preview,
    data: result.map(danhgiaMapper.toCvuDanhGiaResponse),
  };
};

const applyP1SalaryDraft = async (body: any = {}, user: any = {}) => {
  const ids = Array.isArray(body.ids)
    ? body.ids.map((item: any) => String(item)).filter(Boolean)
    : [];
  const effectiveDate = body.ngay_ap_dung
    ? new Date(body.ngay_ap_dung)
    : startOfNextMonth();
  if (Number.isNaN(effectiveDate.getTime())) throw new Error("INVALID_EFFECTIVE_DATE");
  const bandMapping = buildBandMapping(body.bac_mapping || body.mapping_bac || body.band_mapping);

  const drafts = await prisma.cau_hinh_luong_p1_chuc_vu.findMany({
    where: {
      ...(ids.length ? { id_cau_hinh_p1: { in: ids } } : { trang_thai: "KHONG_AP_DUNG" }),
    },
    include: {
      chuc_vu: true,
      bang_luong_chuc_vu: { orderBy: { bac: "asc" } },
    },
    orderBy: [{ ngay_tao: "desc" }, { id_cau_hinh_p1: "desc" }],
  });
  if (!drafts.length) throw new Error("P1_DRAFT_NOT_FOUND");

  const latestByPosition = new Map<string, any>();
  for (const draft of drafts) {
    if (!latestByPosition.has(draft.id_chuc_vu)) {
      latestByPosition.set(draft.id_chuc_vu, draft);
    }
  }
  const selected = Array.from(latestByPosition.values());
  const selectedIds = selected.map((item) => item.id_cau_hinh_p1);
  const positionIds = selected.map((item) => item.id_chuc_vu);
  const selectedByPosition = new Map(selected.map((item) => [item.id_chuc_vu, item]));
  const today = new Date();
  const endDate = previousDay(effectiveDate);

  const result = await prisma.$transaction(async (tx) => {
    await tx.loai_qd_luong.upsert({
      where: { id_loai_qd_luong: "DCP1" },
      update: { ten_loai_qd_luong: "Dieu chinh P1 theo bang moi" },
      create: { id_loai_qd_luong: "DCP1", ten_loai_qd_luong: "Dieu chinh P1 theo bang moi" },
    });

    await tx.cau_hinh_luong_p1_chuc_vu.updateMany({
      where: {
        id_chuc_vu: { in: positionIds },
        trang_thai: "AP_DUNG",
        id_cau_hinh_p1: { notIn: selectedIds },
      },
      data: { trang_thai: "NGUNG_AP_DUNG" },
    });

    await tx.bang_luong_chuc_vu.updateMany({
      where: {
        cau_hinh_luong_p1_chuc_vu: { id_chuc_vu: { in: positionIds } },
        trang_thai: "AP_DUNG",
        id_cau_hinh_p1: { notIn: selectedIds },
      },
      data: { trang_thai: "NGUNG_AP_DUNG" },
    });

    await tx.cau_hinh_luong_p1_chuc_vu.updateMany({
      where: { id_cau_hinh_p1: { in: selectedIds } },
      data: { trang_thai: "AP_DUNG", ngay_tao: today },
    });

    await tx.bang_luong_chuc_vu.updateMany({
      where: { id_cau_hinh_p1: { in: selectedIds } },
      data: { trang_thai: "AP_DUNG", ngay_ap_dung: effectiveDate },
    });

    const employees = await tx.nhan_vien.findMany({
      where: {
        trang_thai: { not: "nghi_viec" },
        quyet_dinh_nhan_su: {
          some: { trang_thai: "HIEU_LUC", id_chuc_vu_moi: { in: positionIds } },
        },
      },
      include: {
        quyet_dinh_nhan_su: {
          where: { trang_thai: "HIEU_LUC" },
          orderBy: { ngay_hieu_luc: "desc" },
          take: 1,
          include: { chuc_vu: true, phong_ban: true },
        },
      },
    });

    let decisionCount = 0;
    const skippedEmployees: any[] = [];
    for (const employee of employees) {
      const currentNhanSu = employee.quyet_dinh_nhan_su?.[0];
      const idChucVu = currentNhanSu?.id_chuc_vu_moi;
      if (!idChucVu) continue;
      const draft = selectedByPosition.get(idChucVu);
      if (!draft) continue;

      const currentSalaryDecision = await tx.quyet_dinh_luong.findFirst({
        where: {
          cccd_nv: employee.cccd,
          trang_thai: "HIEU_LUC",
          ngay_ap_dung: { lt: effectiveDate },
          OR: [{ ngay_ket_thuc: null }, { ngay_ket_thuc: { gte: endDate } }],
        },
        orderBy: { ngay_ap_dung: "desc" },
        include: { bang_luong_chuc_vu: true },
      });
      const currentBand = currentSalaryDecision?.bang_luong_chuc_vu;
      if (!currentBand) {
        skippedEmployees.push({
          cccd: employee.cccd,
          ho_ten: employee.ho_ten,
          id_chuc_vu: idChucVu,
          ly_do: "Khong tim thay quyet dinh luong dang hieu luc truoc ngay ap dung P1 moi",
        });
        continue;
      }

      const mappedBac = resolveMappedBand(bandMapping, draft, Number(currentBand.bac));
      const nextBand = draft.bang_luong_chuc_vu.find((band: any) => Number(band.bac) === mappedBac);
      if (!nextBand) {
        skippedEmployees.push({
          cccd: employee.cccd,
          ho_ten: employee.ho_ten,
          id_chuc_vu: idChucVu,
          bac_hien_tai: currentBand.bac,
          bac_moi_du_kien: mappedBac,
          ly_do: bandMapping.size
            ? "Mapping bac P1 khong tim thay bac dich trong bang P1 moi"
            : "Bang P1 moi khong co bac trung voi bac hien tai cua nhan vien",
        });
        continue;
      }

      await tx.quyet_dinh_luong.updateMany({
        where: {
          cccd_nv: employee.cccd,
          trang_thai: "HIEU_LUC",
          ngay_ap_dung: { lt: effectiveDate },
          OR: [{ ngay_ket_thuc: null }, { ngay_ket_thuc: { gte: effectiveDate } }],
        },
        data: { ngay_ket_thuc: endDate },
      });

      await tx.quyet_dinh_luong.updateMany({
        where: {
          cccd_nv: employee.cccd,
          trang_thai: "HIEU_LUC",
          ngay_ap_dung: { gte: effectiveDate },
          id_loai_qd_luong: "DCP1",
        },
        data: { trang_thai: "HUY", ngay_ket_thuc: endDate },
      });

      const idQdLuong = generateId("QL", 10);
      const runId = Date.now().toString(36).toUpperCase().slice(-4);
      const soQuyetDinh = `ADP1-${effectiveDate.getFullYear()}${String(effectiveDate.getMonth() + 1).padStart(2, "0")}-${employee.cccd.slice(-6)}-${runId}-${String(decisionCount + 1).padStart(3, "0")}`;
      await tx.quyet_dinh_luong.create({
        data: {
          id_qd_luong: idQdLuong,
          so_quyet_dinh: soQuyetDinh,
          ngay_ban_hanh: today,
          cccd_nv: employee.cccd,
          id_bang_luong_cv: nextBand.id_bang_luong_cv,
          id_chuc_vu: idChucVu,
          id_loai_qd_luong: "DCP1",
          ngay_ap_dung: effectiveDate,
          ghi_chu: `Ap dung bang P1 moi ${draft.id_cau_hinh_p1}; bac ${currentBand.bac} -> ${nextBand.bac}`,
          trang_thai: "HIEU_LUC",
        },
      });

      await tx.lich_su_thay_doi_nhan_su.create({
        data: {
          id: generateId("LS", 20),
          cccd_nv: employee.cccd,
          so_quyet_dinh: soQuyetDinh,
          loai_thay_doi: "AP_DUNG_P1_MOI",
          gia_tri_truoc: currentBand
            ? JSON.stringify({
                id_bang_luong_cv: currentBand.id_bang_luong_cv,
                bac: currentBand.bac,
                luong: Number(currentBand.luong),
                id_cau_hinh_p1: currentBand.id_cau_hinh_p1,
              })
            : null,
          gia_tri_sau: JSON.stringify({
            id_bang_luong_cv: nextBand.id_bang_luong_cv,
            bac: nextBand.bac,
            luong: Number(nextBand.luong),
            id_cau_hinh_p1: nextBand.id_cau_hinh_p1,
            bac_truoc_mapping: currentBand.bac,
          }),
          ngay_hieu_luc: effectiveDate,
          ly_do: body.ly_do || "HR ap dung luong P1 moi cho cong ty",
          nguoi_thuc_hien: user?.cccd || user?.ten_tai_khoan || null,
        },
      });
      decisionCount += 1;
    }

    const applied = await tx.cau_hinh_luong_p1_chuc_vu.findMany({
      where: { id_cau_hinh_p1: { in: selectedIds } },
      include: {
        chuc_vu: true,
        cau_hinh_luong: true,
        bang_luong_chuc_vu: { orderBy: { bac: "asc" } },
      },
      orderBy: { id_chuc_vu: "asc" },
    });

    return { applied, decisionCount, skippedEmployees };
  });

  return {
    ngay_ap_dung: effectiveDate,
    so_chuc_vu_ap_dung: result.applied.length,
    so_quyet_dinh_luong_da_tao: result.decisionCount,
    so_nhan_vien_bo_qua: result.skippedEmployees.length,
    nhan_vien_bo_qua: result.skippedEmployees,
    data: result.applied.map(danhgiaMapper.toCvuDanhGiaResponse),
  };
};

const getAllCvuDanhGia = async (filters: any = {}) => {
  const data = await danhgiaRepository.getAllCvuDanhGia(filters);
  return data.map(danhgiaMapper.toCvuDanhGiaResponse);
};

const getCvuDanhGiaDetail = async (id: string) => {
  const data = await danhgiaRepository.getCvuDanhGiaById(id);
  if (!data) throw new Error("NOT_FOUND");
  return danhgiaMapper.toCvuDanhGiaResponse(data);
};

const createCvuDanhGia = async (body: any) => {
  const preview = await createP1SalaryDraft({
    id_cau_hinh_luong: body.id_cau_hinh_luong,
    rows: [{ id_chuc_vu: body.id_chuc_vu, luong_muc_giua: body.luong_muc_giua }],
  });
  return preview.data?.[0] || preview;
};

const recalculateCvuDanhGia = async (id: string) => {
  const exists = await danhgiaRepository.getCvuDanhGiaById(id);
  if (!exists) throw new Error("NOT_FOUND");
  if (!exists.cau_hinh_luong) throw new Error("CONFIG_NOT_FOUND");

  const salaryBands = buildBangBacFromConfig(
    exists.cau_hinh_luong,
    Number(exists.luong_muc_giua),
  );
  const bangLuong = salaryBands.map((band: any) => ({
    id_bang_luong_cv: `BL${id.slice(2, 8)}${String(band.bac).padStart(2, "0")}`,
    id_cau_hinh_p1: id,
    bac: band.bac,
    ty_le: band.ty_le,
    luong: band.luong,
    ngay_ap_dung: new Date(),
    trang_thai: exists.trang_thai,
  }));

  const updated = await danhgiaRepository.recalculateCvuDanhGiaSalary(
    id,
    { ngay_tao: new Date() },
    bangLuong,
  );

  return danhgiaMapper.toCvuDanhGiaResponse(updated);
};

const recalculateAllCvuDanhGia = async () => {
  const active = await danhgiaRepository.getAllCvuDanhGia({
    trang_thai: "AP_DUNG",
  });
  const result = [];

  for (const item of active) {
    result.push(await recalculateCvuDanhGia(item.id_cau_hinh_p1));
  }

  return {
    so_luong_da_tinh_lai: result.length,
    data: result,
  };
};

const softDeleteCvuDanhGia = async (id: string) => {
  const exists = await danhgiaRepository.getCvuDanhGiaById(id);
  if (!exists) throw new Error("NOT_FOUND");

  const activeSalaryDecisionCount =
    await danhgiaRepository.countActiveQuyetDinhLuongByCvuDanhGia(id);
  if (activeSalaryDecisionCount > 0) {
    throw new Error("NOT_DELETE");
  }

  const result = await danhgiaRepository.softDeleteCvuDanhGia(id);
  return danhgiaMapper.toCvuDanhGiaResponse(result);
};

export const danhgiaService = {
  getAllNhom: p1CriteriaRemoved,
  getNhomDetail: p1CriteriaRemoved,
  createNhom: p1CriteriaRemoved,
  updateNhom: p1CriteriaRemoved,
  deleteNhom: p1CriteriaRemoved,
  getAllTieuChi: p1CriteriaRemoved,
  getTieuChiDetail: p1CriteriaRemoved,
  createTieuChi: p1CriteriaRemoved,
  updateTieuChi: p1CriteriaRemoved,
  deleteTieuChi: p1CriteriaRemoved,
  getAllCauHinhHeSo: p1CriteriaRemoved,
  getCauHinhHeSoDetail: p1CriteriaRemoved,
  createCauHinhHeSo: p1CriteriaRemoved,
  updateCauHinhHeSo: p1CriteriaRemoved,
  deleteCauHinhHeSo: p1CriteriaRemoved,
  recalculateCauHinhHeSoDiemToiDa: p1CriteriaRemoved,
  getAllCauHinhLuong,
  getCauHinhLuongDetail,
  createCauHinhLuong,
  updateCauHinhLuong,
  deleteCauHinhLuong,
  getBangBacLuongPreview,
  getP1TemplatePositions,
  buildP1Preview,
  createP1SalaryDraft,
  applyP1SalaryDraft,
  getFormDanhGiaChucVu: p1CriteriaRemoved,
  getAllCvuDanhGia,
  getCvuDanhGiaDetail,
  createCvuDanhGia,
  recalculateCvuDanhGia,
  recalculateAllCvuDanhGia,
  softDeleteCvuDanhGia,
};

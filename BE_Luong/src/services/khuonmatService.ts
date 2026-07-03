import { khuonmatMapper } from "../mapper/khuonmatMapper";
import { khuonmatRepository } from "../repositories/khuonmatRepository";
import { chamcongService } from "./chamcongService";
import { khuonmatValidation } from "../validations/khuonmatValidation";

const maTuTang = (prefix: string, count: number, maxLength = 18) =>
  `${prefix}${String(count + 1).padStart(maxLength - prefix.length, "0")}`.slice(0, maxLength);

const idKyCong = (thang: number, nam: number) => `${nam}-${String(thang).padStart(2, "0")}`;
const FACE_DUPLICATE_THRESHOLD = Number(process.env.FACE_DUPLICATE_THRESHOLD || 0.58);

const gioTuDate = (date: Date) =>
  `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;

const ngayTuDate = (date: Date) =>
  new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));

const isEmployeeActive = (employee: any) => {
  if (!employee) return false;
  const status = String(employee.trang_thai || "").toLowerCase();
  if (["nghi_viec", "da_nghi", "inactive", "ngung_lam_viec"].includes(status)) return false;
  if (employee.ngay_nghi_viec && new Date(employee.ngay_nghi_viec) <= new Date()) return false;
  return true;
};

const assertEmployeeCanUseFace = async (cccd: string) => {
  const employee = await khuonmatRepository.getNhanVien(cccd);
  if (!employee) throw new Error("EMPLOYEE_NOT_FOUND");
  if (!isEmployeeActive(employee)) throw new Error("EMPLOYEE_NOT_ACTIVE");
  return employee;
};

const toVector = (value: any): number[] | null => {
  if (!Array.isArray(value)) return null;
  const vector = value.map((item) => Number(item));
  if (!vector.length || vector.some((item) => Number.isNaN(item))) return null;
  return vector;
};

const cosineSimilarity = (a: number[], b: number[]) => {
  if (a.length !== b.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let index = 0; index < a.length; index += 1) {
    dot += a[index] * b[index];
    normA += a[index] * a[index];
    normB += b[index] * b[index];
  }
  if (!normA || !normB) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
};

const extractStoredEmbeddings = (duLieuMau: any) => {
  const sampleData = duLieuMau || {};
  const vectors: number[][] = [];
  const avgEmbedding = toVector(sampleData.avg_embedding);
  if (avgEmbedding) vectors.push(avgEmbedding);
  if (Array.isArray(sampleData.embeddings)) {
    sampleData.embeddings.forEach((item: any) => {
      const vector = toVector(item);
      if (vector) vectors.push(vector);
    });
  }
  return vectors;
};

const findDuplicateFace = async (cccd: string, vectors: number[][]) => {
  const hoSo = await khuonmatRepository.getHoSoDangKy();
  let best: any = null;
  for (const item of hoSo) {
    if (item.cccd_nv === cccd) continue;
    const storedVectors = extractStoredEmbeddings(item.du_lieu_mau);
    for (const inputVector of vectors) {
      for (const storedVector of storedVectors) {
        const score = cosineSimilarity(inputVector, storedVector);
        if (!best || score > best.score) {
          best = { item, score };
        }
      }
    }
  }
  return best && best.score >= FACE_DUPLICATE_THRESHOLD ? best : null;
};

const kiemTraNhanVienDangKy = async (rawCccd: string) => {
  const cccd = khuonmatValidation.requireCccd(rawCccd);
  const employee = await assertEmployeeCanUseFace(cccd);
  return khuonmatMapper.toNhanVienMayChamCong(employee);
};

const dangKyHoSo = async (body: any) => {
  const payload = khuonmatValidation.validateDangKy(body);
  const employee = await assertEmployeeCanUseFace(payload.cccd_nv);
  const duplicate = await findDuplicateFace(
    payload.cccd_nv,
    extractStoredEmbeddings(payload.du_lieu_mau),
  );
  if (duplicate) {
    const error: any = new Error("FACE_DUPLICATE");
    error.data = {
      is_duplicate: true,
      cccd_nv: duplicate.item.cccd_nv,
      ma_nhan_vien: duplicate.item.cccd_nv,
      ho_ten: duplicate.item.nhan_vien?.ho_ten,
      score: Number(duplicate.score.toFixed(4)),
      threshold: FACE_DUPLICATE_THRESHOLD,
    };
    throw error;
  }
  const data = await khuonmatRepository.upsertHoSo(payload.cccd_nv, {
    id_ho_so: employee.ho_so_khuon_mat?.id_ho_so || `HSKM${payload.cccd_nv.slice(-6)}`,
    cccd_nv: payload.cccd_nv,
    tep_embedding: payload.tep_embedding || payload.ma_khuon_mat || `DB:${payload.cccd_nv}`,
    anh_dai_dien: payload.anh_dai_dien,
    ma_khuon_mat: payload.ma_khuon_mat,
    trang_thai: "DA_DANG_KY",
    ma_thiet_bi_dang_ky: payload.ma_thiet_bi,
    ngay_dang_ky: employee.ho_so_khuon_mat?.ngay_dang_ky || new Date(),
    ngay_cap_nhat: new Date(),
    lan_dong_bo_cuoi: new Date(),
    du_lieu_mau: payload.du_lieu_mau,
    ghi_chu: payload.ghi_chu,
  });
  return khuonmatMapper.toHoSoResponse(data);
};

const kiemTraTrungKhuonMat = async (body: any) => {
  const payload = khuonmatValidation.validateKiemTraTrung(body);
  await assertEmployeeCanUseFace(payload.cccd_nv);
  const duplicate = await findDuplicateFace(
    payload.cccd_nv,
    [payload.avg_embedding, ...payload.embeddings].filter(Boolean) as number[][],
  );
  if (!duplicate) {
    return {
      is_duplicate: false,
      trung_khuon_mat: false,
      threshold: FACE_DUPLICATE_THRESHOLD,
    };
  }
  return {
    is_duplicate: true,
    trung_khuon_mat: true,
    cccd_nv: duplicate.item.cccd_nv,
    ma_nhan_vien: duplicate.item.cccd_nv,
    ho_ten: duplicate.item.nhan_vien?.ho_ten,
    score: Number(duplicate.score.toFixed(4)),
    diem_tuong_dong: Number(duplicate.score.toFixed(4)),
    threshold: FACE_DUPLICATE_THRESHOLD,
  };
};

const ghiNhanThanhCong = async (payload: any) => {
  const employee = await assertEmployeeCanUseFace(payload.cccd_nv);
  const hoSo = await khuonmatRepository.getHoSoByCccd(payload.cccd_nv);
  if (!hoSo || hoSo.trang_thai !== "DA_DANG_KY") throw new Error("FACE_PROFILE_NOT_REGISTERED");
  const duplicate = await khuonmatRepository.findDuplicateNhanDien(
    payload.cccd_nv,
    payload.thoi_gian_nhan_dien,
    payload.ma_thiet_bi,
    payload.ma_su_kien_thiet_bi,
  );
  if (duplicate) {
    return { duplicate: true, data: khuonmatMapper.toNhatKyResponse(duplicate) };
  }

  const count = await khuonmatRepository.countNhatKyNhanDien();
  const logCount = await khuonmatRepository.countLogs();
  const log = await khuonmatRepository.createLog({
    id_log_cham_cong: maTuTang("LCC", logCount),
    cccd_nv: payload.cccd_nv,
    ngay_log: ngayTuDate(payload.thoi_gian_nhan_dien),
    gio_log: gioTuDate(payload.thoi_gian_nhan_dien),
    loai_log: "FACE_SCAN",
    nguon_cham_cong: "FACE_AI",
    ma_thiet_bi: payload.ma_thiet_bi,
    ghi_chu: "Nhan dien khuon mat thanh cong",
  });
  const nhatKy = await khuonmatRepository.createNhatKyNhanDien({
    id_nhat_ky: maTuTang("NKND", count, 22),
    cccd_nv: payload.cccd_nv,
    thoi_gian_nhan_dien: payload.thoi_gian_nhan_dien,
    do_tin_cay: payload.diem_tin_cay === undefined ? 1 : Number(payload.diem_tin_cay),
    ket_qua: "THANH_CONG",
    anh_chup: payload.anh_minh_chung,
    ma_thiet_bi: payload.ma_thiet_bi,
    nguon_sync: payload.nguon_sync,
    ma_su_kien_thiet_bi: payload.ma_su_kien_thiet_bi,
    id_log_cham_cong: log.id_log_cham_cong,
  });

  const thang = payload.thoi_gian_nhan_dien.getMonth() + 1;
  const nam = payload.thoi_gian_nhan_dien.getFullYear();
  const kyCong = await khuonmatRepository.getKyCongByMonth(thang, nam);
  if (kyCong?.trang_thai === "OPEN") {
    await chamcongService.xuLyNgayCong(idKyCong(thang, nam));
    await chamcongService.sinhBangCongThang(idKyCong(thang, nam), "DRAFT");
  }

  return {
    duplicate: false,
    employee: khuonmatMapper.toNhanVienMayChamCong(employee),
    data: khuonmatMapper.toNhatKyResponse(nhatKy),
  };
};

const syncNhanDien = async (body: any) => {
  const events = khuonmatValidation.validateSyncNhanDien(body);
  const results = [];
  for (const event of events) {
    try {
      const result = await ghiNhanThanhCong(event);
      results.push({
        success: true,
        duplicate: result.duplicate,
        cccd_nv: event.cccd_nv,
        ma_nhan_vien: event.cccd_nv,
        ho_ten: result.employee?.ho_ten || result.data?.ho_ten,
        thoi_gian_nhan_dien: event.thoi_gian_nhan_dien,
        data: result.data,
      });
    } catch (error: any) {
      results.push({
        success: false,
        cccd_nv: event.cccd_nv,
        ma_nhan_vien: event.cccd_nv,
        thoi_gian_nhan_dien: event.thoi_gian_nhan_dien,
        error: error.message,
      });
    }
  }
  return {
    tong_su_kien: results.length,
    thanh_cong: results.filter((item) => item.success && !item.duplicate).length,
    trung_lap: results.filter((item) => item.duplicate).length,
    that_bai: results.filter((item) => !item.success).length,
    results,
  };
};

const getNhatKyNhanDien = async (filters: any = {}) =>
  (await khuonmatRepository.getNhatKyNhanDien(filters)).map(khuonmatMapper.toNhatKyResponse);

const getHoSoEmbeddings = async () =>
  (await khuonmatRepository.getHoSoDangKy())
    .filter((item: any) => extractStoredEmbeddings(item.du_lieu_mau).length)
    .map(khuonmatMapper.toHoSoEmbeddingResponse);

export const khuonmatService = {
  kiemTraNhanVienDangKy,
  kiemTraTrungKhuonMat,
  dangKyHoSo,
  syncNhanDien,
  getNhatKyNhanDien,
  getHoSoEmbeddings,
};

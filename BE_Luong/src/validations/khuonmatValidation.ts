const requireCccd = (value: any) => {
  const cccd = String(value || "").trim();
  if (!cccd) throw new Error("CCCD_REQUIRED");
  if (cccd.length !== 12) throw new Error("CCCD_INVALID");
  return cccd;
};

const toNumberArray = (value: any) => {
  if (!Array.isArray(value)) return undefined;
  const numbers = value.map((item) => Number(item));
  if (!numbers.length || numbers.some((item) => Number.isNaN(item))) return undefined;
  return numbers;
};

const extractSampleData = (body: any) => body.du_lieu_mau || body.embedding || body.metadata || {};

const validateEmbeddingPayload = (body: any) => {
  const sampleData = extractSampleData(body);
  const avg_embedding = toNumberArray(body.avg_embedding || sampleData.avg_embedding);
  const embeddings = (body.embeddings || sampleData.embeddings || [])
    .map(toNumberArray)
    .filter(Boolean);

  if (!avg_embedding && !embeddings.length) throw new Error("FACE_EMBEDDING_REQUIRED");

  return {
    avg_embedding,
    embeddings,
  };
};

const validateDangKy = (body: any) => {
  const cccd_nv = requireCccd(body.cccd_nv || body.ma_nhan_vien || body.cccd);
  const sampleData = extractSampleData(body);
  const embeddingPayload = validateEmbeddingPayload(body);
  return {
    cccd_nv,
    ma_khuon_mat: body.ma_khuon_mat ? String(body.ma_khuon_mat).trim() : undefined,
    tep_embedding: body.tep_embedding || body.embedding_path || body.duong_dan_embedding,
    anh_dai_dien: body.anh_dai_dien || body.face_image || body.avatar,
    ma_thiet_bi: body.ma_thiet_bi || body.device_id ? String(body.ma_thiet_bi || body.device_id).trim() : undefined,
    du_lieu_mau: {
      ...sampleData,
      avg_embedding: embeddingPayload.avg_embedding,
      embeddings: embeddingPayload.embeddings,
    },
    ghi_chu: body.ghi_chu,
  };
};

const validateKiemTraTrung = (body: any) => ({
  cccd_nv: requireCccd(body.cccd_nv || body.ma_nhan_vien || body.cccd),
  ...validateEmbeddingPayload(body),
});

const validateNhanDien = (body: any) => {
  const cccd_nv = requireCccd(body.cccd_nv || body.ma_nhan_vien || body.cccd);
  const rawTime = body.thoi_gian_nhan_dien || body.thoi_gian || body.timestamp || body.scanned_at;
  if (!rawTime) throw new Error("THOI_GIAN_NHAN_DIEN_REQUIRED");
  const thoi_gian_nhan_dien = new Date(rawTime);
  if (Number.isNaN(thoi_gian_nhan_dien.getTime())) throw new Error("THOI_GIAN_NHAN_DIEN_INVALID");
  return {
    cccd_nv,
    thoi_gian_nhan_dien,
    ma_thiet_bi: body.ma_thiet_bi || body.device_id ? String(body.ma_thiet_bi || body.device_id).trim() : undefined,
    diem_tin_cay: body.diem_tin_cay ?? body.score,
    anh_minh_chung: body.anh_minh_chung || body.capture_image,
    nguon_sync: body.nguon_sync || body.sync_source || "ONLINE",
    ma_su_kien_thiet_bi: body.ma_su_kien_thiet_bi || body.event_id,
  };
};

const validateSyncNhanDien = (body: any) => {
  const events = Array.isArray(body) ? body : Array.isArray(body.events) ? body.events : [body];
  if (!events.length) throw new Error("NHAT_KY_NHAN_DIEN_EMPTY");
  return events.map(validateNhanDien);
};

export const khuonmatValidation = {
  requireCccd,
  validateDangKy,
  validateKiemTraTrung,
  validateNhanDien,
  validateSyncNhanDien,
};

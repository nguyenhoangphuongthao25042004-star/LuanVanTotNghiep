const validateCreateBaoHiem = (body: any) => {
  const {
    id_bao_hiem,

    ten_bao_hiem,

    phan_tram_nld,

    phan_tram_cong_ty,

    ngay_ap_dung,

    id_loai_khau_tru,
  } = body;

  // =========================
  // REQUIRED
  // =========================

  if (!id_bao_hiem) {
    throw new Error("Mã bảo hiểm không được để trống");
  }

  if (!ten_bao_hiem) {
    throw new Error("Tên bảo hiểm không được để trống");
  }

  if (phan_tram_nld === undefined || phan_tram_nld === null) {
    throw new Error("Phần trăm NLĐ không được để trống");
  }

  if (phan_tram_cong_ty === undefined || phan_tram_cong_ty === null) {
    throw new Error("Phần trăm công ty không được để trống");
  }

  if (!ngay_ap_dung) {
    throw new Error("Ngày áp dụng không được để trống");
  }

  if (!id_loai_khau_tru) {
    throw new Error("Loại khấu trừ không được để trống");
  }

  // =========================
  // FORMAT ID
  // =========================

  const regexID = /^[A-Z0-9_]+$/;

  if (!regexID.test(id_bao_hiem)) {
    throw new Error(
      "Mã bảo hiểm chỉ được chứa chữ in hoa, số và dấu gạch dưới",
    );
  }

  // =========================
  // TÊN KHÔNG CHỨA SỐ
  // =========================

  const regexTen = /^[A-Za-zÀ-ỹ\s]+$/;

  if (!regexTen.test(ten_bao_hiem)) {
    throw new Error("Tên bảo hiểm không được chứa số");
  }

  // =========================
  // PHẦN TRĂM
  // =========================

  if (Number(phan_tram_nld) < 0) {
    throw new Error("Phần trăm NLĐ không hợp lệ");
  }

  if (Number(phan_tram_cong_ty) < 0) {
    throw new Error("Phần trăm công ty không hợp lệ");
  }

  if (Number(phan_tram_nld) > 100) {
    throw new Error("Phần trăm NLĐ không được lớn hơn 100");
  }

  if (Number(phan_tram_cong_ty) > 100) {
    throw new Error("Phần trăm công ty không được lớn hơn 100");
  }
};

const validateUpdateBaoHiem = (body: any) => {
  const {
    ten_bao_hiem,

    phan_tram_nld,

    phan_tram_cong_ty,

    ngay_ap_dung,

    id_loai_khau_tru,

    trang_thai,
  } = body;

  // =========================
  // REQUIRED
  // =========================

  if (!ten_bao_hiem) {
    throw new Error("Tên bảo hiểm không được để trống");
  }

  if (phan_tram_nld === undefined || phan_tram_nld === null) {
    throw new Error("Phần trăm NLĐ không được để trống");
  }

  if (phan_tram_cong_ty === undefined || phan_tram_cong_ty === null) {
    throw new Error("Phần trăm công ty không được để trống");
  }

  if (!ngay_ap_dung) {
    throw new Error("Ngày áp dụng không được để trống");
  }

  if (!id_loai_khau_tru) {
    throw new Error("Loại khấu trừ không được để trống");
  }

  // =========================
  // TÊN KHÔNG CHỨA SỐ
  // =========================

  const regexTen = /^[A-Za-zÀ-ỹ\s]+$/;

  if (!regexTen.test(ten_bao_hiem)) {
    throw new Error("Tên bảo hiểm không được chứa số");
  }

  // =========================
  // PHẦN TRĂM
  // =========================

  if (Number(phan_tram_nld) < 0) {
    throw new Error("Phần trăm NLĐ không hợp lệ");
  }

  if (Number(phan_tram_cong_ty) < 0) {
    throw new Error("Phần trăm công ty không hợp lệ");
  }

  if (Number(phan_tram_nld) > 100) {
    throw new Error("Phần trăm NLĐ không được lớn hơn 100");
  }

  if (Number(phan_tram_cong_ty) > 100) {
    throw new Error("Phần trăm công ty không được lớn hơn 100");
  }

  // =========================
  // TRẠNG THÁI
  // =========================

  const validTrangThai = ["AP_DUNG", "NGUNG_AP_DUNG"];

  if (trang_thai && !validTrangThai.includes(trang_thai)) {
    throw new Error("Trạng thái không hợp lệ");
  }
};

export const baohiemValidation = {
  validateCreateBaoHiem,

  validateUpdateBaoHiem,
};

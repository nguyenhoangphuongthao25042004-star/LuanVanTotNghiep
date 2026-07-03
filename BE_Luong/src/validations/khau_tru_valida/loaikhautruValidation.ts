const validateCreateLoaiKT = (
  body: any,
) => {
  const {
    id_loai_khau_tru,

    ma_loai,

    ten_loai,
  } = body;

  // =========================
  // REQUIRED
  // =========================

  if (!id_loai_khau_tru) {
    throw new Error(
      "Mã loại khấu trừ không được để trống",
    );
  }

  if (!ma_loai) {
    throw new Error(
      "Mã loại không được để trống",
    );
  }

  if (!ten_loai) {
    throw new Error(
      "Tên loại khấu trừ không được để trống",
    );
  }

  // =========================
  // ID FORMAT
  // =========================

  const regexID =
    /^[A-Z0-9_]+$/;

  if (
    !regexID.test(
      id_loai_khau_tru,
    )
  ) {
    throw new Error(
      "Mã loại khấu trừ chỉ được chứa chữ in hoa, số và dấu gạch dưới",
    );
  }

  // =========================
  // MA LOAI
  // =========================

  const validMaLoai = [
    "BAO_HIEM",

    "THUE_TNCN",

    "KHAC",
  ];

  if (
    !validMaLoai.includes(
      ma_loai,
    )
  ) {
    throw new Error(
      "Mã loại không hợp lệ",
    );
  }

  // =========================
  // TÊN KHÔNG CHỨA SỐ
  // =========================

  const regexTen =
    /^[A-Za-zÀ-ỹ\s]+$/;

  if (
    !regexTen.test(
      ten_loai,
    )
  ) {
    throw new Error(
      "Tên loại khấu trừ không được chứa số",
    );
  }
};

const validateUpdateLoaiKT = (
  body: any,
) => {
  const {
    ma_loai,

    ten_loai,

    trang_thai,
  } = body;

  // =========================
  // REQUIRED
  // =========================

  if (!ma_loai) {
    throw new Error(
      "Mã loại không được để trống",
    );
  }

  if (!ten_loai) {
    throw new Error(
      "Tên loại khấu trừ không được để trống",
    );
  }

  // =========================
  // MA LOAI
  // =========================

  const validMaLoai = [
    "BAO_HIEM",

    "THUE_TNCN",

    "KHAC",
  ];

  if (
    !validMaLoai.includes(
      ma_loai,
    )
  ) {
    throw new Error(
      "Mã loại không hợp lệ",
    );
  }

  // =========================
  // TÊN KHÔNG CHỨA SỐ
  // =========================

  const regexTen =
    /^[A-Za-zÀ-ỹ\s]+$/;

  if (
    !regexTen.test(
      ten_loai,
    )
  ) {
    throw new Error(
      "Tên loại khấu trừ không được chứa số",
    );
  }

  // =========================
  // TRẠNG THÁI
  // =========================

  const validTrangThai = [
    "HOAT_DONG",

    "NGUNG_HOAT_DONG",
  ];

  if (
    trang_thai &&
    !validTrangThai.includes(
      trang_thai,
    )
  ) {
    throw new Error(
      "Trạng thái không hợp lệ",
    );
  }
};

export const loaikhautruValidation =
  {
    validateCreateLoaiKT,

    validateUpdateLoaiKT,
  };


const validateCreateKhauTruKhac = (
  body: any,
) => {
  const {
    id_khau_tru,

    ten_khau_tru,

    id_loai_khau_tru,

    kieu_tinh,

    gia_tri,
  } = body;

  // =========================
  // REQUIRED
  // =========================

  if (!id_khau_tru) {
    throw new Error(
      "Mã khấu trừ không được để trống",
    );
  }

  if (!ten_khau_tru) {
    throw new Error(
      "Tên khấu trừ không được để trống",
    );
  }

  if (!id_loai_khau_tru) {
    throw new Error(
      "Loại khấu trừ không được để trống",
    );
  }

  if (!kieu_tinh) {
    throw new Error(
      "Kiểu tính không được để trống",
    );
  }

  if (
    gia_tri === undefined ||
    gia_tri === null
  ) {
    throw new Error(
      "Giá trị không được để trống",
    );
  }

  // =========================
  // FORMAT ID
  // =========================

  const regexID =
    /^[A-Z0-9_]+$/;

  if (
    !regexID.test(
      id_khau_tru,
    )
  ) {
    throw new Error(
      "Mã khấu trừ chỉ được chứa chữ in hoa, số và dấu gạch dưới",
    );
  }

  // =========================
  // TÊN KHẤU TRỪ
  // =========================

  const regexTen =
    /^[A-Za-zÀ-ỹ0-9\s]+$/;

  if (
    !regexTen.test(
      ten_khau_tru,
    )
  ) {
    throw new Error(
      "Tên khấu trừ không hợp lệ",
    );
  }

  // =========================
  // KIỂU TÍNH
  // =========================

  const validKieuTinh = [
    "SO_TIEN",

    "PHAN_TRAM",
  ];

  if (
    !validKieuTinh.includes(
      kieu_tinh,
    )
  ) {
    throw new Error(
      "Kiểu tính không hợp lệ",
    );
  }

  // =========================
  // GIÁ TRỊ
  // =========================

  if (
    Number(gia_tri) < 0
  ) {
    throw new Error(
      "Giá trị không hợp lệ",
    );
  }

  if (
    kieu_tinh ===
      "PHAN_TRAM" &&
    Number(gia_tri) > 100
  ) {
    throw new Error(
      "Phần trăm không được lớn hơn 100",
    );
  }
};

const validateUpdateKhauTruKhac = (
  body: any,
) => {
  const {
    ten_khau_tru,

    id_loai_khau_tru,

    kieu_tinh,

    gia_tri,

    trang_thai,
  } = body;

  // =========================
  // REQUIRED
  // =========================

  if (!ten_khau_tru) {
    throw new Error(
      "Tên khấu trừ không được để trống",
    );
  }

  if (!id_loai_khau_tru) {
    throw new Error(
      "Loại khấu trừ không được để trống",
    );
  }

  if (!kieu_tinh) {
    throw new Error(
      "Kiểu tính không được để trống",
    );
  }

  if (
    gia_tri === undefined ||
    gia_tri === null
  ) {
    throw new Error(
      "Giá trị không được để trống",
    );
  }

  // =========================
  // TÊN KHẤU TRỪ
  // =========================

  const regexTen =
    /^[A-Za-zÀ-ỹ0-9\s]+$/;

  if (
    !regexTen.test(
      ten_khau_tru,
    )
  ) {
    throw new Error(
      "Tên khấu trừ không hợp lệ",
    );
  }

  // =========================
  // KIỂU TÍNH
  // =========================

  const validKieuTinh = [
    "SO_TIEN",

    "PHAN_TRAM",
  ];

  if (
    !validKieuTinh.includes(
      kieu_tinh,
    )
  ) {
    throw new Error(
      "Kiểu tính không hợp lệ",
    );
  }

  // =========================
  // GIÁ TRỊ
  // =========================

  if (
    Number(gia_tri) < 0
  ) {
    throw new Error(
      "Giá trị không hợp lệ",
    );
  }

  if (
    kieu_tinh ===
      "PHAN_TRAM" &&
    Number(gia_tri) > 100
  ) {
    throw new Error(
      "Phần trăm không được lớn hơn 100",
    );
  }

  // =========================
  // TRẠNG THÁI
  // =========================

  const validTrangThai = [
    "AP_DUNG",

    "NGUNG_AP_DUNG",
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

export const khautrukhacValidation =
  {
    validateCreateKhauTruKhac,

    validateUpdateKhauTruKhac,
  };


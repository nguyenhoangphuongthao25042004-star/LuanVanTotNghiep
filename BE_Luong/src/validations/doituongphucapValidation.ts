const validateCreate = (body: any) => {
  const {
    id_doi_tuong,

    ten_doi_tuong,
  } = body;

  // =========================
  // REQUIRED
  // =========================

  if (!id_doi_tuong) {
    throw new Error("Mã đối tượng không được để trống");
  }

  if (!ten_doi_tuong) {
    throw new Error("Tên đối tượng không được để trống");
  }

  // =========================
  // ID CHỈ CHO CHỮ HOA
  // =========================

  const regexID = /^[A-Z]+$/;

  if (!regexID.test(id_doi_tuong)) {
    throw new Error("Mã đối tượng chỉ được chứa chữ in hoa");
  }

  // =========================
  // TÊN KHÔNG ĐƯỢC CÓ SỐ
  // =========================

  const regexTen = /^[A-Za-zÀ-ỹ\s]+$/;

  if (!regexTen.test(ten_doi_tuong)) {
    throw new Error("Tên đối tượng không được chứa số");
  }
};

const validateUpdate = (body: any) => {
  const {
    ten_doi_tuong,

    trang_thai,
  } = body;

  // =========================
  // REQUIRED
  // =========================

  if (!ten_doi_tuong) {
    throw new Error("Tên đối tượng không được để trống");
  }

  // =========================
  // TÊN KHÔNG ĐƯỢC CÓ SỐ
  // =========================

  const regexTen = /^[A-Za-zÀ-ỹ\s]+$/;

  if (!regexTen.test(ten_doi_tuong)) {
    throw new Error("Tên đối tượng không được chứa số");
  }

  // =========================
  // TRẠNG THÁI
  // =========================

  const validTrangThai = ["HOAT_DONG", "NGUNG_HOAT_DONG"];

  if (trang_thai && !validTrangThai.includes(trang_thai)) {
    throw new Error("Trạng thái không hợp lệ");
  }
};

export const doituongpcValidation = {
  validateCreate,
  validateUpdate,
};
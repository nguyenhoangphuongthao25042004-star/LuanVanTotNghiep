const validateCreatePhuCap = (body: any) => {
  const {
    ten_pc,

    id_loai_pc,

    gia_tri,

    pham_vi_ap_dung,

    id_pban,

    id_chuc_vu,

    id_doi_tuong,
  } = body;

  // =========================
  // VALIDATE REQUIRED
  // =========================

  if (!ten_pc || !id_loai_pc || !gia_tri || !pham_vi_ap_dung) {
    throw new Error("Thiếu thông tin phụ cấp");
  }

  // =========================
  // VALIDATE PHẠM VI
  // =========================

  switch (pham_vi_ap_dung) {
    case "PHONG_BAN":
      if (!id_pban) {
        throw new Error("Vui lòng chọn phòng ban");
      }
      break;

    case "CHUC_VU":
      if (!id_chuc_vu) {
        throw new Error("Vui lòng chọn chức vụ");
      }
      break;

    case "DOI_TUONG":
      if (!id_doi_tuong) {
        throw new Error("Vui lòng chọn đối tượng");
      }
      break;
  }
};

const validateUpdatePhuCap = (body: any) => {
  const {
    gia_tri,
    pham_vi_ap_dung,
    id_loai_pc,
    id_pban,
    id_chuc_vu,
    id_doi_tuong,
  } = body;
  if (!gia_tri || !pham_vi_ap_dung || !id_loai_pc) {
    throw new Error("Thiếu thông tin cập nhật");
  }
  if (Number(gia_tri) <= 0) {
    throw new Error("Giá trị phụ cấp phải lớn hơn 0");
  }
  switch (pham_vi_ap_dung) {
    case "PHONG_BAN":
      if (!id_pban) {
        throw new Error("Vui lòng chọn phòng ban");
      }
      break;
    case "CHUC_VU":
      if (!id_chuc_vu) {
        throw new Error("Vui lòng chọn chức vụ");
      }
      break;
    case "DOI_TUONG":
      if (!id_doi_tuong) {
        throw new Error("Vui lòng chọn đối tượng");
      }
      break;
  }
};

export default {
  validateCreatePhuCap,
  validateUpdatePhuCap
};

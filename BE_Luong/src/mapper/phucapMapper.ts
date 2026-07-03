const mapPhamViApDung = (item: any) => {
  switch (item.pham_vi_ap_dung) {
    case "TOAN_CONG_TY":
      return "Toàn công ty";
    case "PHONG_BAN":
      return item.phong_ban?.ten_pb || "";
    case "CHUC_VU":
      return item.chuc_vu?.ten_chuc_vu || "";
    case "DOI_TUONG":
      return item.doi_tuong_phu_cap?.ten_doi_tuong || "";
    default:
      return "";
  }
};
const toPhuCapResponse = (item: any) => {
  return {
    id_pc: item.id_pc,
    ten_pc: item.ten_pc,
    pham_vi_ap_dung: mapPhamViApDung(item),
    gia_tri: Number(item.gia_tri),
    co_tinh_thue: Boolean(item.co_tinh_thue),
    co_tinh_bhxh: Boolean(item.co_tinh_bhxh),
    trang_thai: item.trang_thai,
  };
};

const toCreatePhuCap = (body: any) => {
  const {
    ten_pc,
    id_loai_pc,
    gia_tri,
    pham_vi_ap_dung,
    mo_ta,
    id_pban,
    id_chuc_vu,
    id_doi_tuong,
    co_tinh_thue,
    co_tinh_bhxh,
  } = body;
  return {
    id_pc: `PC${String(Math.floor(Math.random() * 9999)).padStart(4, "0")}`,
    ten_pc,
    id_loai_pc,
    pham_vi_ap_dung,
    id_pban: pham_vi_ap_dung === "PHONG_BAN" ? id_pban : null,
    id_chuc_vu: pham_vi_ap_dung === "CHUC_VU" ? id_chuc_vu : null,
    id_doi_tuong: pham_vi_ap_dung === "DOI_TUONG" ? id_doi_tuong : null,
    kieu_tinh: "SO_TIEN",
    gia_tri,
    co_tinh_thue: Boolean(co_tinh_thue),
    co_tinh_bhxh: Boolean(co_tinh_bhxh),
    mo_ta,
    trang_thai: "AP_DUNG",
  };
};

const mapPhamViChiTiet = (item: any) => {
  switch (item.pham_vi_ap_dung) {
    case "TOAN_CONG_TY":
      return { loai: "TOAN_CONG_TY", ten_hien_thi: "Toàn công ty" };
    case "PHONG_BAN":
      return {
        loai: "PHONG_BAN",
        id_pban: item.phong_ban?.id_pb,
        ten_hien_thi: item.phong_ban?.ten_pb,
      };
    case "CHUC_VU":
      return {
        loai: "CHUC_VU",
        id_chuc_vu: item.chuc_vu?.id_chuc_vu,
        ten_hien_thi: item.chuc_vu?.ten_chuc_vu,
      };
    case "DOI_TUONG":
      return {
        loai: "DOI_TUONG",
        id_doi_tuong: item.doi_tuong_phu_cap?.id_doi_tuong,
        id_doi_tuong_nghi: item.doi_tuong_phu_cap?.id_doi_tuong_nghi,
        ma_doi_tuong_nghi: item.doi_tuong_phu_cap?.doi_tuong_nghi_phep?.ma_doi_tuong,
        ten_hien_thi: item.doi_tuong_phu_cap?.ten_doi_tuong,
      };
    default:
      return null;
  }
};
const toDetailPhuCapResponse = (item: any) => {
  return {
    id_pc: item.id_pc,
    ten_pc: item.ten_pc,
    gia_tri: Number(item.gia_tri),
    co_tinh_thue: Boolean(item.co_tinh_thue),
    co_tinh_bhxh: Boolean(item.co_tinh_bhxh),
    mo_ta: item.mo_ta,
    trang_thai: item.trang_thai,
    pham_vi_ap_dung: mapPhamViChiTiet(item),
    loai_phu_cap: {
      id_loai_pc: item.loai_phu_cap?.id_loai_pc,
      ten_loai: item.loai_phu_cap?.ten_loai,
    },
  };
};

const toUpdatePhuCap = (body: any) => {
  const {
    gia_tri,
    mo_ta,
    trang_thai,
    pham_vi_ap_dung,
    id_loai_pc,
    id_pban,
    id_chuc_vu,
    id_doi_tuong,
    co_tinh_thue,
    co_tinh_bhxh,
  } = body;
  return {
    gia_tri,
    mo_ta,
    trang_thai,
    id_loai_pc,
    pham_vi_ap_dung,
    co_tinh_thue: Boolean(co_tinh_thue),
    co_tinh_bhxh: Boolean(co_tinh_bhxh),
    id_pban: pham_vi_ap_dung === "PHONG_BAN" ? id_pban : null,
    id_chuc_vu: pham_vi_ap_dung === "CHUC_VU" ? id_chuc_vu : null,
    id_doi_tuong: pham_vi_ap_dung === "DOI_TUONG" ? id_doi_tuong : null,
  };
};
export const phucapMapper = {
  toPhuCapResponse,
  toCreatePhuCap,
  toDetailPhuCapResponse,
  toUpdatePhuCap
};

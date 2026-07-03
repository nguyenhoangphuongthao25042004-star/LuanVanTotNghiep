import dayjs from "dayjs";

const formatDate = (value: any) => value ? dayjs(value).format("DD/MM/YYYY") : null;

const formatGender = (value: any) => {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "boolean") return value ? "Nam" : "Nữ";
  const normalized = String(value).trim().toLowerCase();
  if (["true", "1", "nam", "male"].includes(normalized)) return "Nam";
  if (["false", "0", "nu", "nữ", "female"].includes(normalized)) return "Nữ";
  return value;
};

const mapEmployeeList = (emp: any) => {

  const luong_hien_tai =
    emp.quyet_dinh_luong?.[0]?.bang_luong_chuc_vu?.luong || 0;

  return {
    cccd: emp.cccd,
    ho_ten: emp.ho_ten,
    vi_tri: emp.quyet_dinh_nhan_su?.[0]?.chuc_vu?.ten_chuc_vu,
    phong_ban: emp.quyet_dinh_nhan_su?.[0]?.phong_ban?.ten_pb,
    email: emp.email,
    sdt: emp.sdt,
    ngay_sinh: emp.ngay_sinh ? dayjs(emp.ngay_sinh).format('DD/MM/YYYY') : null,
    ngay_vao_lam: emp.ngay_vao_lam ? dayjs(emp.ngay_vao_lam).format('DD/MM/YYYY') : null,
    luong_p1: Number(luong_hien_tai),
    trang_thai: emp.trang_thai,
  };
};

const mapEmployeeDetail = (emp: any) => {
  // Mapping danh sách thân nhân, có sử dụng fallback [] nếu mảng undefined
  const than_nhan = emp.tnhan_nvien?.map((tn: any) => ({
    ma_dinh_danh: tn.than_nhan?.ma_dinh_danh,
    ho_ten: tn.than_nhan?.ten_tn,
    quan_he: tn.moi_quan_he?.ten_quan_he,
    ngay_sinh: tn.than_nhan?.ngay_sinh ? dayjs(tn.than_nhan.ngay_sinh).format('DD/MM/YYYY') : null,
  })) || [];

  // Mapping lịch sử quyết định nhân sự
  const lich_su_nhan_su =
    emp.quyet_dinh_nhan_su?.map((qd: any) => ({
      so_quyet_dinh: qd.so_quyet_dinh,
      loai_quyet_dinh: qd.loai_qd_nhan_su?.ten_loai_qd_ns,
      vi_tri_moi: qd.chuc_vu?.ten_chuc_vu,
      phong_ban_moi: qd.phong_ban?.ten_pb,
      ngay_hieu_luc: qd.ngay_hieu_luc ? dayjs(qd.ngay_hieu_luc).format("DD/MM/YYYY"): null,
      ngay_het_han: qd.ngay_het_han? dayjs(qd.ngay_het_han).format("DD/MM/YYYY"): "Chưa rõ",
      trang_thai: qd.trang_thai,
      nguoi_ky: qd.nguoi_ky,
    })) ?? [];

  const lich_su_luong =
    emp.quyet_dinh_luong?.map((qd: any) => ({
      so_quyet_dinh: qd.so_quyet_dinh,
      loai_quyet_dinh: qd.loai_qd_luong ?.ten_loai_qd_luong,
      ngay_ap_dung: qd.ngay_ap_dung ? dayjs(qd.ngay_ap_dung).format("DD/MM/YYYY"): null,
      ngay_het_han: qd.ngay_ket_thuc? dayjs(qd.ngay_ket_thuc).format("DD/MM/YYYY"): "Chưa rõ",
      id_bang_luong_cv: qd.bang_luong_chuc_vu?.id_bang_luong_cv,
      bac: qd.bang_luong_chuc_vu?.bac,
      ty_le: Number(qd.bang_luong_chuc_vu?.ty_le) || 0,
      ten_chuc_vu:
        qd.bang_luong_chuc_vu?.cau_hinh_luong_p1_chuc_vu?.chuc_vu?.ten_chuc_vu,
      luong_p1: Number(qd.bang_luong_chuc_vu?.luong) || 0,
    })) ?? [];

  const tai_khoan_ngan_hang =
    emp.tai_khoan_ngan_hang?.map((tknh: any) => ({
        stk: tknh.stk,
        ten_ngan_hang:tknh.ngan_hang?.ten_ngan_hang,
        ten_chi_nhanh:tknh.chi_nhanh,
        ngay_mo_the: tknh.ngay_mo_the? dayjs(tknh.ngay_mo_the).format("DD/MM/YYYY"): null,
        trang_thai: tknh.trang_thai,
      })
    ) ?? [];

  const phu_cap_duoc_huong =
    emp.phu_cap_duoc_huong?.map((pc: any) => ({
      id_pc: pc.id_pc,
      ten_pc: pc.ten_pc,
      loai_phu_cap: pc.loai_phu_cap?.ten_loai,
      pham_vi_ap_dung: pc.pham_vi_ap_dung,
      phong_ban: pc.phong_ban?.ten_pb || null,
      chuc_vu: pc.chuc_vu?.ten_chuc_vu || null,
      doi_tuong: pc.doi_tuong_phu_cap?.ten_doi_tuong || null,
      kieu_tinh: pc.kieu_tinh,
      gia_tri: Number(pc.gia_tri) || 0,
      chu_ky_chi_tra: pc.chu_ky_chi_tra,
      co_tinh_thue: pc.co_tinh_thue,
      mo_ta: pc.mo_ta,
      trang_thai: pc.trang_thai,
    })) ?? [];

  const quyetDinhThuongPhat =
    emp.quyet_dinh_thuong_phat?.map((qd: any) => ({
      id_qd_tp: qd.id_qd_tp,
      so_quyet_dinh: qd.so_quyet_dinh,
      id_muc_tp: qd.id_muc_tp,
      ten_muc: qd.muc_thuong_phat?.ten_muc,
      loai_thuong_phat: qd.muc_thuong_phat?.loai_thuong_phat?.ten_loai,
      loai_ap_dung: qd.loai_ap_dung,
      gia_tri_ap_dung: Number(qd.gia_tri_ap_dung) || 0,
      hinh_thuc_ap_dung: qd.hinh_thuc_ap_dung,
      co_tinh_thue: qd.co_tinh_thue,
      ngay_ban_hanh: formatDate(qd.ngay_ban_hanh),
      ngay_hieu_luc: formatDate(qd.ngay_hieu_luc),
      ngay_het_han: formatDate(qd.ngay_het_han),
      nguoi_ky: qd.nguoi_ky,
      ghi_chu: qd.ghi_chu,
      trang_thai: qd.trang_thai,
    })) ?? [];

  const lich_su_thuong = quyetDinhThuongPhat.filter((qd: any) => qd.loai_ap_dung === "THUONG");
  const lich_su_phat = quyetDinhThuongPhat.filter((qd: any) => qd.loai_ap_dung === "PHAT");
  const tong_tien_thuong = lich_su_thuong.reduce((total: number, qd: any) => total + qd.gia_tri_ap_dung, 0);
  const tong_tien_phat = lich_su_phat.reduce((total: number, qd: any) => total + qd.gia_tri_ap_dung, 0);

  const doi_tuong_dac_biet =
    emp.nv_doi_tuong?.map((item: any) => ({
      id_nv_doi_tuong: item.id_nv_doi_tuong,
      id_doi_tuong_nghi: item.id_doi_tuong_nghi,
      ma_doi_tuong: item.doi_tuong_nghi_phep?.ma_doi_tuong,
      ten_doi_tuong: item.doi_tuong_nghi_phep?.ten_doi_tuong,
      ngay_bat_dau: formatDate(item.ngay_bat_dau),
      ngay_ket_thuc: formatDate(item.ngay_ket_thuc),
      id_chinh_sach: item.id_chinh_sach,
      id_don_nghi: item.id_don_nghi,
      ghi_chu: item.ghi_chu,
      trang_thai: item.trang_thai,
    })) ?? [];

  const lich_su_nghi_phep =
    emp.don_nghi_phep?.map((don: any) => ({
      id_don_nghi: don.id_don_nghi,
      loai_nghi_phep: don.loai_nghi_phep?.ten_loai,
      ma_loai_nghi: don.loai_nghi_phep?.ma_loai,
      doi_tuong_nghi_phep: don.doi_tuong_nghi_phep
        ? {
            id_doi_tuong_nghi: don.doi_tuong_nghi_phep.id_doi_tuong_nghi,
            ma_doi_tuong: don.doi_tuong_nghi_phep.ma_doi_tuong,
            ten_doi_tuong: don.doi_tuong_nghi_phep.ten_doi_tuong,
          }
        : null,
      tu_ngay: formatDate(don.tu_ngay),
      den_ngay: formatDate(don.den_ngay),
      so_ngay_yeu_cau: Number(don.so_ngay_yeu_cau) || 0,
      so_ngay_duyet:
        don.so_ngay_duyet === null || don.so_ngay_duyet === undefined
          ? null
          : Number(don.so_ngay_duyet),
      ly_do: don.ly_do,
      ngay_duyet: formatDate(don.ngay_duyet),
      ghi_chu_duyet: don.ghi_chu_duyet,
      trang_thai: don.trang_thai,
      id_nv_doi_tuong: don.nv_doi_tuong?.id_nv_doi_tuong || null,
    })) ?? [];

  const lich_su_thue_tncn =
    emp.lich_su_thue_tncn?.map((item: any) => ({
      id_lich_su_thue: item.id_lich_su_thue,
      thang: item.thang,
      nam: item.nam,
      tong_thu_nhap: Number(item.tong_thu_nhap) || 0,
      thu_nhap_chiu_thue: Number(item.thu_nhap_chiu_thue) || 0,
      tong_giam_tru: Number(item.tong_giam_tru) || 0,
      thu_nhap_tinh_thue: Number(item.thu_nhap_tinh_thue) || 0,
      so_thue_phai_nop: Number(item.so_thue_phai_nop) || 0,
      giam_tru_ban_than: Number(item.giam_tru_gia_canh?.giam_tru_ban_than) || 0,
      giam_tru_nguoi_phu_thuoc:
        Number(item.giam_tru_gia_canh?.giam_tru_nguoi_phu_thuoc) || 0,
    })) ?? [];

  const lich_su_bao_hiem =
    emp.lich_su_bao_hiem_nv?.map((item: any) => ({
      id_lich_su_bh: item.id_lich_su_bh,
      ten_bao_hiem: item.bao_hiem?.ten_bao_hiem,
      thang: item.thang,
      nam: item.nam,
      so_tien_nld: Number(item.so_tien_nld) || 0,
      so_tien_cong_ty: Number(item.so_tien_cong_ty) || 0,
    })) ?? [];

  const lich_su_khau_tru_khac =
    emp.lich_su_khau_tru_khac_nv?.map((item: any) => ({
      id_lich_su_khau_tru: item.id_lich_su_khau_tru,
      ten_khau_tru: item.khau_tru_khac?.ten_khau_tru,
      thang: item.thang,
      nam: item.nam,
      so_tien_ap_dung: Number(item.so_tien_ap_dung) || 0,
      ghi_chu: item.ghi_chu,
    })) ?? [];

  const han_muc_nghi_phep =
    emp.han_muc_nghi_phep_nv?.map((item: any) => ({
      id_han_muc: item.id_han_muc,
      loai_nghi_phep: item.loai_nghi_phep?.ten_loai,
      nam: item.nam,
      so_ngay_duoc_nghi: Number(item.so_ngay_duoc_nghi) || 0,
      so_ngay_da_nghi: Number(item.so_ngay_da_nghi) || 0,
      so_ngay_con_lai: Number(item.so_ngay_con_lai) || 0,
      ghi_chu: item.ghi_chu,
    })) ?? [];

  return {
    thong_tin_chung: {
      cccd: emp.cccd,
      ho_ten: emp.ho_ten,
      gioi_tinh:
        emp.gioi_tinh === null || emp.gioi_tinh === undefined
          ? null
          : emp.gioi_tinh
            ? "Nam"
            : "Nữ",
      sdt: emp.sdt,
      email: emp.email,
      ngay_sinh: emp.ngay_sinh ? dayjs(emp.ngay_sinh).format('DD/MM/YYYY') : null,
      dan_toc: emp.dan_toc,
      dia_chi: emp.dia_chi,
      chuyen_nganh: emp.chuyen_nganh,
      loai_cong_viec: emp.loai_cong_viec,
      so_nam_bhxh: Number(emp.so_nam_bhxh) || 0,
      khuyet_tat: emp.khuyet_tat,
      ngay_nghi_viec: emp.ngay_nghi_viec ? dayjs(emp.ngay_nghi_viec).format('DD/MM/YYYY') : null,
      trang_thai: emp.trang_thai,
      so_bhyt: emp.so_bhyt,
      ngay_vao_lam: emp.ngay_vao_lam ? dayjs(emp.ngay_vao_lam).format('DD/MM/YYYY') : null,
      phong_ban: emp.quyet_dinh_nhan_su?.[0]?.phong_ban?.ten_pb || "Chưa phân bổ",
      chuc_vu: emp.quyet_dinh_nhan_su?.[0]?.chuc_vu?.ten_chuc_vu || "Chưa phân bổ",
    },
    tai_khoan_ngan_hang,
    than_nhan,
    lich_su_nhan_su,
    lich_su_luong,
    phu_cap_duoc_huong,
    lich_su_thuong,
    lich_su_phat,
    tong_ket_thuong_phat: {
      tong_so_lan_thuong: lich_su_thuong.length,
      tong_tien_thuong,
      tong_so_lan_phat: lich_su_phat.length,
      tong_tien_phat,
    },
    doi_tuong_dac_biet,
    lich_su_nghi_phep,
    lich_su_thue_tncn,
    lich_su_bao_hiem,
    lich_su_khau_tru_khac,
    han_muc_nghi_phep,

  };
};

const getCurrentNhanSu = (emp: any) => emp.quyet_dinh_nhan_su?.[0];
const getCurrentLuong = (emp: any) => emp.quyet_dinh_luong?.[0];

const mapBasicHomeEmployee = (emp: any) => {
  const qdNhanSu = getCurrentNhanSu(emp);
  const qdLuong = getCurrentLuong(emp);

  return {
    cccd: emp.cccd,
    ho_ten: emp.ho_ten,
    gioi_tinh: formatGender(emp.gioi_tinh),
    email: emp.email,
    sdt: emp.sdt,
    role: emp.tai_khoan?.vai_tro?.ten_vai_tro,
    phong_ban: qdNhanSu?.phong_ban
      ? {
          id_pb: qdNhanSu.phong_ban.id_pb,
          ten_pb: qdNhanSu.phong_ban.ten_pb,
        }
      : null,
    chuc_vu: qdNhanSu?.chuc_vu
      ? {
          id_chuc_vu: qdNhanSu.chuc_vu.id_chuc_vu,
          ten_chuc_vu: qdNhanSu.chuc_vu.ten_chuc_vu,
        }
      : null,
    luong_p1: Number(qdLuong?.bang_luong_chuc_vu?.luong || 0),
    trang_thai: emp.trang_thai,
  };
};

const mapAllowance = (pc: any) => ({
  id_pc: pc.id_pc,
  ten_pc: pc.ten_pc,
  loai_phu_cap: pc.loai_phu_cap?.ten_loai,
  pham_vi_ap_dung: pc.pham_vi_ap_dung,
  phong_ban: pc.phong_ban?.ten_pb || null,
  chuc_vu: pc.chuc_vu?.ten_chuc_vu || null,
  doi_tuong: pc.doi_tuong_phu_cap?.ten_doi_tuong || null,
  kieu_tinh: pc.kieu_tinh,
  gia_tri: Number(pc.gia_tri) || 0,
  chu_ky_chi_tra: pc.chu_ky_chi_tra,
  co_tinh_thue: pc.co_tinh_thue,
});

const mapRewardPenalty = (qd: any) => ({
  id_qd_tp: qd.id_qd_tp,
  so_quyet_dinh: qd.so_quyet_dinh,
  ten_muc: qd.muc_thuong_phat?.ten_muc,
  loai_thuong_phat: qd.muc_thuong_phat?.loai_thuong_phat?.ten_loai,
  loai_ap_dung: qd.loai_ap_dung,
  gia_tri_ap_dung: Number(qd.gia_tri_ap_dung) || 0,
  hinh_thuc_ap_dung: qd.hinh_thuc_ap_dung,
  ngay_hieu_luc: formatDate(qd.ngay_hieu_luc),
  ngay_het_han: formatDate(qd.ngay_het_han),
  trang_thai: qd.trang_thai,
});

const mapHomeProfile = (
  emp: any,
  phuCap: any[] = [],
  nhanVienCungPhong: any[] = [],
  truongPhong: any[] = [],
) => {
  const thuongPhat = emp.quyet_dinh_thuong_phat?.map(mapRewardPenalty) || [];
  const lich_su_thuong = thuongPhat.filter((item: any) => item.loai_ap_dung === "THUONG");
  const lich_su_phat = thuongPhat.filter((item: any) => item.loai_ap_dung === "PHAT");

  return {
    ca_nhan: mapBasicHomeEmployee(emp),
    phu_cap: phuCap.map(mapAllowance),
    thuong: lich_su_thuong,
    phat: lich_su_phat,
    tong_ket_thuong_phat: {
      tong_tien_thuong: lich_su_thuong.reduce(
        (sum: number, item: any) => sum + item.gia_tri_ap_dung,
        0,
      ),
      tong_tien_phat: lich_su_phat.reduce(
        (sum: number, item: any) => sum + item.gia_tri_ap_dung,
        0,
      ),
    },
    nhan_vien_trong_phong: nhanVienCungPhong.map(mapBasicHomeEmployee),
    truong_phong: truongPhong.map(mapBasicHomeEmployee),
  };
};

export const nhanVienMapper = {
  mapEmployeeList,
  mapEmployeeDetail,
  mapBasicHomeEmployee,
  mapHomeProfile,
};

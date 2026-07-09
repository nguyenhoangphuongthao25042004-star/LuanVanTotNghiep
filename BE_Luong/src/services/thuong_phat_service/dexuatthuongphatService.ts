import { dexuatthuongphatMapper } from "../../mapper/thuong_phat_map/dexuatthuongphatMapper";
import { dexuatthuongphatRepository } from "../../repositories/thuong_phat_repo/dexuatthuongphatRepository";
import { dexuatthuongphatValidation } from "../../validations/thuong_phat_valida/dexuatthuongphatValidation";
import { tonghopthunhapRepository } from "../../repositories/tonghopthunhapRepository";

const currentNhanSu = (employee: any) => employee?.quyet_dinh_nhan_su?.[0];
const generateId = (prefix: string, count: number, length = 18) =>
  `${prefix}${String(count + 1).padStart(length - prefix.length, "0")}`.slice(0, length);
const generateDecisionId = (count: number) => `QDTP${String(count + 1).padStart(6, "0")}`.slice(0, 10);

const getManagerDepartment = async (cccd: string) => {
  const manager = await dexuatthuongphatRepository.getEmployee(cccd);
  const idPb = currentNhanSu(manager)?.id_pban_moi;
  if (!manager || !idPb) throw new Error("MANAGER_DEPARTMENT_NOT_FOUND");
  return idPb;
};

const assertEmployeeInDepartment = async (cccd: string, idPb: string) => {
  const employee = await dexuatthuongphatRepository.getEmployee(cccd);
  if (!employee) throw new Error("EMPLOYEE_NOT_FOUND");
  if (currentNhanSu(employee)?.id_pban_moi !== idPb) throw new Error("EMPLOYEE_NOT_IN_DEPARTMENT");
  return employee;
};

const buildDetails = async (idDeXuat: string, idPb: string, details: any[]) => {
  const rows = [];
  for (let i = 0; i < details.length; i += 1) {
    const item = details[i];
    await assertEmployeeInDepartment(item.cccd_nv, idPb);
    const muc = await dexuatthuongphatRepository.getMucThuongPhat(item.id_muc_tp);
    if (!muc || muc.trang_thai !== "AP_DUNG") throw new Error("MUC_THUONG_PHAT_NOT_FOUND");
    rows.push({
      id_chi_tiet: `CT${idDeXuat.slice(-12)}${String(i + 1).padStart(6, "0")}`.slice(0, 20),
      id_de_xuat: idDeXuat,
      cccd_nv: item.cccd_nv,
      id_muc_tp: item.id_muc_tp,
      gia_tri_de_xuat: Number(muc.gia_tri),
      hinh_thuc_de_xuat: item.hinh_thuc_de_xuat || muc.hinh_thuc,
      loai_ap_dung: muc.loai_thuong_phat?.loai,
      co_tinh_thue: item.co_tinh_thue ?? muc.co_tinh_thue,
      ly_do: item.ly_do,
    });
  }
  return rows;
};

const createProposal = async (body: any, user: any = {}) => {
  dexuatthuongphatValidation.validateCreate(body);
  if (!user.cccd) throw new Error("UNAUTHENTICATED");
  const idPb = await getManagerDepartment(user.cccd);
  const idDeXuat = body.id_de_xuat || generateId("DXTP", await dexuatthuongphatRepository.countProposals());
  const details = await buildDetails(idDeXuat, idPb, body.chi_tiet);
  const data = await dexuatthuongphatRepository.createProposal(
    {
      id_de_xuat: idDeXuat,
      id_pb: idPb,
      tieu_de: String(body.tieu_de).trim(),
      thang: body.thang ? Number(body.thang) : null,
      nam: body.nam ? Number(body.nam) : null,
      ly_do_chung: body.ly_do_chung,
      trang_thai: body.trang_thai === "SUBMITTED_HR" ? "SUBMITTED_HR" : "DRAFT",
      cccd_truong_phong_lap: user.cccd,
      ngay_nop_hr: body.trang_thai === "SUBMITTED_HR" ? new Date() : null,
    },
    details,
  );
  return dexuatthuongphatMapper.toResponse(data);
};

const getMyDepartmentProposals = async (user: any, filters: any = {}) => {
  const idPb = await getManagerDepartment(user.cccd);
  const data = await dexuatthuongphatRepository.getProposals({ ...filters, id_pb: idPb });
  return data.map(dexuatthuongphatMapper.toResponse);
};

const getAllProposals = async (filters: any = {}) => {
  const data = await dexuatthuongphatRepository.getProposals(filters);
  return data.map(dexuatthuongphatMapper.toResponse);
};

const getProposalDetail = async (id: string) => {
  const data = await dexuatthuongphatRepository.getProposalById(id);
  if (!data) throw new Error("PROPOSAL_NOT_FOUND");
  return dexuatthuongphatMapper.toResponse(data);
};

const submitToHr = async (id: string, user: any = {}) => {
  const proposal = await dexuatthuongphatRepository.getProposalById(id);
  if (!proposal) throw new Error("PROPOSAL_NOT_FOUND");
  const idPb = await getManagerDepartment(user.cccd);
  if (proposal.id_pb !== idPb) throw new Error("FORBIDDEN");
  if (!["DRAFT", "HR_REJECTED", "DIRECTOR_REJECTED"].includes(proposal.trang_thai)) {
    throw new Error("INVALID_STATUS");
  }
  const data = await dexuatthuongphatRepository.updateProposal(id, {
    trang_thai: "SUBMITTED_HR",
    ngay_nop_hr: new Date(),
  });
  return dexuatthuongphatMapper.toResponse(data);
};

const hrSubmitToDirector = async (id: string, user: any = {}) => {
  const proposal = await dexuatthuongphatRepository.getProposalById(id);
  if (!proposal) throw new Error("PROPOSAL_NOT_FOUND");
  if (proposal.trang_thai !== "SUBMITTED_HR") throw new Error("INVALID_STATUS");
  const data = await dexuatthuongphatRepository.updateProposal(id, {
    trang_thai: "SUBMITTED_DIRECTOR",
    cccd_hr_xu_ly: user.cccd,
    ngay_hr_gui_duyet: new Date(),
    phan_hoi_hr: null,
  });
  return dexuatthuongphatMapper.toResponse(data);
};

const hrReject = async (id: string, body: any, user: any = {}) => {
  dexuatthuongphatValidation.validateReject(body, "phan_hoi_hr");
  const proposal = await dexuatthuongphatRepository.getProposalById(id);
  if (!proposal) throw new Error("PROPOSAL_NOT_FOUND");
  if (proposal.trang_thai !== "SUBMITTED_HR") throw new Error("INVALID_STATUS");
  const data = await dexuatthuongphatRepository.updateProposal(id, {
    trang_thai: "HR_REJECTED",
    cccd_hr_xu_ly: user.cccd,
    phan_hoi_hr: body.phan_hoi_hr,
  });
  return dexuatthuongphatMapper.toResponse(data);
};

const directorReject = async (id: string, body: any, user: any = {}) => {
  dexuatthuongphatValidation.validateReject(body, "phan_hoi_giam_doc");
  const proposal = await dexuatthuongphatRepository.getProposalById(id);
  if (!proposal) throw new Error("PROPOSAL_NOT_FOUND");
  if (proposal.trang_thai !== "SUBMITTED_DIRECTOR") throw new Error("INVALID_STATUS");
  const data = await dexuatthuongphatRepository.updateProposal(id, {
    trang_thai: "DIRECTOR_REJECTED",
    cccd_giam_doc_duyet: user.cccd,
    ngay_giam_doc_duyet: new Date(),
    phan_hoi_giam_doc: body.phan_hoi_giam_doc,
  });
  return dexuatthuongphatMapper.toResponse(data);
};

const directorApproveAndApply = async (id: string, body: any = {}, user: any = {}) => {
  const proposal = await dexuatthuongphatRepository.getProposalById(id);
  if (!proposal) throw new Error("PROPOSAL_NOT_FOUND");
  if (proposal.trang_thai !== "SUBMITTED_DIRECTOR") throw new Error("INVALID_STATUS");
  const baseCount = await dexuatthuongphatRepository.countDecisions();
  const today = new Date();
  const decisions = proposal.chi_tiet.map((detail: any, index: number) => {
    const idQd = generateDecisionId(baseCount + index);
    return {
      id_chi_tiet: detail.id_chi_tiet,
      data: {
        id_qd_tp: idQd,
        so_quyet_dinh: `QDTP-${proposal.id_de_xuat}-${String(index + 1).padStart(3, "0")}`.slice(0, 50),
        cccd_nv: detail.cccd_nv,
        id_muc_tp: detail.id_muc_tp,
        gia_tri_ap_dung: Number(detail.gia_tri_de_xuat),
        hinh_thuc_ap_dung: detail.hinh_thuc_de_xuat,
        loai_ap_dung: detail.loai_ap_dung,
        co_tinh_thue: detail.co_tinh_thue,
        ngay_ban_hanh: body.ngay_ban_hanh ? new Date(body.ngay_ban_hanh) : today,
        ngay_hieu_luc: body.ngay_hieu_luc ? new Date(body.ngay_hieu_luc) : today,
        nguoi_ky: body.nguoi_ky || user.ho_ten || user.username || user.cccd,
        ghi_chu: detail.ly_do || proposal.ly_do_chung,
        trang_thai: "HIEU_LUC",
      },
    };
  });
  const data = await dexuatthuongphatRepository.applyProposal(
    {
      ...proposal,
      cccd_giam_doc_duyet: user.cccd,
      phan_hoi_giam_doc: body.phan_hoi_giam_doc,
    },
    decisions,
  );

  // Business: thuong/phat da duyet phai chay vao bang luong cuoi thang — tu dong dua vao
  // tong_hop_thu_nhap cua thang hieu luc (tao container DRAFT neu chua co). Neu thang do
  // da PUBLICIZED/LOCKED thi bo qua (khong sua du lieu da chot), HR se can nhap bu thu cong.
  for (const decision of decisions) {
    const detail = proposal.chi_tiet.find((item: any) => item.id_chi_tiet === decision.id_chi_tiet);
    const ngayHieuLuc: Date = decision.data.ngay_hieu_luc;
    const thang = ngayHieuLuc.getMonth() + 1;
    const nam = ngayHieuLuc.getFullYear();
    await tonghopthunhapRepository.addApprovedThuongPhat({
      thang,
      nam,
      idTongHopMacDinh: `THTN${nam}${String(thang).padStart(2, "0")}`,
      tenDanhSachMacDinh: `Tong hop thu nhap thang ${thang}/${nam}`,
      cccdHrTao: user.cccd || null,
      chiTiet: {
        id_chi_tiet: `CTTP${decision.data.id_qd_tp}`.slice(0, 22),
        cccd_nv: decision.data.cccd_nv,
        nhom_du_lieu: decision.data.loai_ap_dung === "PHAT" ? "PHAT" : "THUONG",
        id_nguon: decision.data.id_qd_tp,
        ten_khoan: detail?.muc_thuong_phat?.ten_muc || (decision.data.loai_ap_dung === "PHAT" ? "Phat" : "Thuong"),
        so_tien: Number(decision.data.gia_tri_ap_dung),
        co_tinh_thue: Boolean(decision.data.co_tinh_thue),
      },
    });
  }

  return dexuatthuongphatMapper.toResponse(data);
};

export const dexuatthuongphatService = {
  createProposal,
  getMyDepartmentProposals,
  getAllProposals,
  getProposalDetail,
  submitToHr,
  hrSubmitToDirector,
  hrReject,
  directorReject,
  directorApproveAndApply,
};

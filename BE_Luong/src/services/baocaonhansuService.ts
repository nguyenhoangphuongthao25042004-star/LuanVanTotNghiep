import dayjs from "dayjs";
import { baocaonhansuMapper } from "../mapper/baocaonhansuMapper";
import { baocaonhansuRepository } from "../repositories/baocaonhansuRepository";
import { baocaonhansuValidation } from "../validations/baocaonhansuValidation";

const toNumber = (value: any) =>
  value === null || value === undefined ? 0 : Number(value);

const getMonthRange = (thang: number, nam: number) => {
  const from = new Date(nam, thang - 1, 1);
  const to = new Date(nam, thang, 1);
  return { from, to };
};

const getPhuCapReport = async () => {
  const [totalEmployees, phuCaps] = await Promise.all([
    baocaonhansuRepository.getTotalEmployees(),
    baocaonhansuRepository.getPhuCaps(),
  ]);

  const items = await Promise.all(
    phuCaps.map((pc) =>
      baocaonhansuMapper.toPhuCapResponse(
        pc,
        totalEmployees,
        baocaonhansuRepository.countEmployeesByAssignment,
      ),
    ),
  );

  return {
    summary: {
      tong_phu_cap: items.length,
      tong_phu_cap_ap_dung: items.filter(
        (item) => item.trang_thai === "AP_DUNG",
      ).length,
      tong_nhan_vien: totalEmployees,
    },
    items,
  };
};

const getBaoHiemItems = async (thang: number, nam: number) => {
  const baoHiems = await baocaonhansuRepository.getBaoHiems();

  return Promise.all(
    baoHiems.map(async (bh) => {
      const [count, aggregate] =
        await baocaonhansuRepository.getBaoHiemHistoryTotals(
          bh.id_bao_hiem,
          thang,
          nam,
        );

      return baocaonhansuMapper.toBaoHiemReportItem(bh, count, aggregate);
    }),
  );
};

const getKhauTruKhacItems = async (thang: number, nam: number) => {
  const khauTrus = await baocaonhansuRepository.getKhauTruKhacs();

  return Promise.all(
    khauTrus.map(async (kt) => {
      const [count, aggregate] =
        await baocaonhansuRepository.getKhauTruKhacHistoryTotals(
          kt.id_khau_tru,
          thang,
          nam,
        );

      return baocaonhansuMapper.toKhauTruKhacReportItem(kt, count, aggregate);
    }),
  );
};

const getTaxSummary = async (thang: number, nam: number) => {
  const [
    totalEmployees,
    totalDependents,
    employeesWithDependents,
    employeeTaxRows,
    payingTaxCount,
    noTaxCount,
    taxAggregate,
  ] = await baocaonhansuRepository.getTaxSummaryData(thang, nam);

  return {
    tong_nhan_vien: totalEmployees,
    so_nhan_vien_co_du_lieu_thue: employeeTaxRows.length,
    so_nhan_vien_phai_dong_thue: payingTaxCount,
    so_nhan_vien_khong_phai_dong_thue: noTaxCount,
    so_nhan_vien_co_than_nhan: employeesWithDependents.length,
    tong_than_nhan: totalDependents,
    tong_thu_nhap: toNumber(taxAggregate._sum.tong_thu_nhap),
    tong_thu_nhap_chiu_thue: toNumber(taxAggregate._sum.thu_nhap_chiu_thue),
    tong_giam_tru: toNumber(taxAggregate._sum.tong_giam_tru),
    tong_thu_nhap_tinh_thue: toNumber(taxAggregate._sum.thu_nhap_tinh_thue),
    tong_thue_phai_nop: toNumber(taxAggregate._sum.so_thue_phai_nop),
  };
};

const getKhauTruReport = async (query: any) => {
  const { thang, nam } = baocaonhansuValidation.validatePeriod(query);
  const [baoHiem, khauTruKhac, thueTncn] = await Promise.all([
    getBaoHiemItems(thang, nam),
    getKhauTruKhacItems(thang, nam),
    getTaxSummary(thang, nam),
  ]);

  return {
    period: { thang, nam },
    summary: {
      tong_bao_hiem: baoHiem.length,
      tong_khau_tru_khac: khauTruKhac.length,
      tong_tien_bao_hiem_nhan_vien: baoHiem.reduce(
        (sum, item) => sum + item.tong_nhan_vien_dong,
        0,
      ),
      tong_tien_bao_hiem_cong_ty: baoHiem.reduce(
        (sum, item) => sum + item.tong_cong_ty_dong,
        0,
      ),
      tong_tien_khau_tru_khac: khauTruKhac.reduce(
        (sum, item) => sum + item.tong_tien_khau_tru,
        0,
      ),
      tong_thue_tncn: thueTncn.tong_thue_phai_nop,
    },
    thue_tncn: thueTncn,
    bao_hiem: baoHiem,
    khau_tru_khac: khauTruKhac,
  };
};

const getOTReport = async () => {
  const items = await baocaonhansuRepository.getCauHinhOTs();

  return {
    summary: {
      tong_cau_hinh_ot: items.length,
      dang_ap_dung: items.filter((item) => item.trang_thai === "AP_DUNG")
        .length,
    },
    items: items.map(baocaonhansuMapper.toOTResponse),
  };
};

const resolveLatestYear = async (
  requestedYear: number | null,
  fallback: () => Promise<number | null>,
) => {
  if (requestedYear !== null) {
    return requestedYear;
  }

  const latestYear = await fallback();
  return latestYear || dayjs().year();
};

const getNgayNghiLeReport = async (query: any) => {
  const requestedYear = baocaonhansuValidation.validateYear(query.nam);
  const nam = await resolveLatestYear(
    requestedYear,
    baocaonhansuRepository.getLatestNgayNghiLeYear,
  );
  const items = await baocaonhansuRepository.getNgayNghiLeByYear(nam);

  return {
    nam,
    summary: {
      tong_ngay_le: items.length,
      tong_so_ngay_nghi: items.reduce(
        (sum, item) => sum + toNumber(item.so_ngay),
        0,
      ),
      dang_hoat_dong: items.filter((item) => item.trang_thai === "HOAT_DONG")
        .length,
    },
    items: items.map(baocaonhansuMapper.toNgayNghiLeResponse),
  };
};

const getNghiPhepNamReport = async (query: any) => {
  const requestedYear = baocaonhansuValidation.validateYear(query.nam);
  const nam = await resolveLatestYear(
    requestedYear,
    baocaonhansuRepository.getLatestNghiPhepNamYear,
  );
  const items = await baocaonhansuRepository.getNghiPhepNamByYear(nam);
  const mapped = items.map(baocaonhansuMapper.toNghiPhepNamResponse);

  return {
    nam,
    summary: {
      tong_han_muc: mapped.length,
      tong_ngay_duoc_nghi: mapped.reduce(
        (sum, item) => sum + item.so_ngay_duoc_nghi,
        0,
      ),
      tong_ngay_da_nghi: mapped.reduce(
        (sum, item) => sum + item.so_ngay_da_nghi,
        0,
      ),
      tong_ngay_con_lai: mapped.reduce(
        (sum, item) => sum + item.so_ngay_con_lai,
        0,
      ),
    },
    items: mapped,
  };
};

const getThuongPhatReport = async (query: any) => {
  const { thang, nam } = baocaonhansuValidation.validatePeriod(query);
  const { from, to } = getMonthRange(thang, nam);
  const loai = query.loai ? String(query.loai).toUpperCase() : undefined;

  const items = await baocaonhansuRepository.getQuyetDinhThuongPhat(from, to, loai);
  const mapped = items.map(baocaonhansuMapper.toThuongPhatResponse);

  const employeeSet = new Set(mapped.map((item) => item.nhan_vien.cccd));
  const totalThuong = mapped
    .filter((item) => item.loai_ap_dung === "THUONG")
    .reduce((sum, item) => sum + item.gia_tri_ap_dung, 0);
  const totalPhat = mapped
    .filter((item) => item.loai_ap_dung === "PHAT")
    .reduce((sum, item) => sum + item.gia_tri_ap_dung, 0);

  return {
    period: { thang, nam },
    summary: {
      tong_quyet_dinh: mapped.length,
      so_nhan_vien: employeeSet.size,
      tong_thuong: totalThuong,
      tong_phat: totalPhat,
      chen_lech: totalThuong - totalPhat,
    },
    items: mapped,
  };
};

export const baocaonhansuService = {
  getPhuCapReport,
  getKhauTruReport,
  getOTReport,
  getNgayNghiLeReport,
  getNghiPhepNamReport,
  getThuongPhatReport,
};

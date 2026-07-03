import { Card, Typography } from "antd";

const { Text } = Typography;

type PayrollRow = {
  label: string;
  formula?: string;
  amount?: any;
  strong?: boolean;
};

const money = (value: any) => `${Number(value || 0).toLocaleString("vi-VN")} VND`;
const rawMoney = (value: any) => Number(value || 0).toLocaleString("vi-VN");
const amount = (value: any) => Number(value || 0);
const ratioText = (value: any) => {
  const number = Number(value || 0);
  if (!number) return "";
  return Number.isInteger(number) ? String(number) : String(number).replace(/0+$/, "").replace(/\.$/, "");
};

const rows = (value: any) => {
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
};

const text = (...values: any[]) => {
  for (const value of values) {
    if (value === null || value === undefined) continue;
    const next = String(value).trim();
    if (next) return next;
  }
  return "";
};

const detailName = (item: any) =>
  text(
    item.ten,
    item.name,
    item.ten_khoan,
    item.ten_pc,
    item.ten_phu_cap,
    item.ten_khau_tru,
    item.ten_bao_hiem,
    item.loai_phu_cap?.ten_loai,
    item.loai_khau_tru?.ten_loai,
    item.loai_ap_dung,
    item.id_qd_tp,
  ) || "--";

const detailAmount = (item: any) =>
  amount(item.so_tien ?? item.amount ?? item.gia_tri ?? item.gia_tri_ap_dung ?? item.so_tien_ap_dung ?? item.muc_tien);

const hasDetailContent = (item: any) =>
  detailAmount(item) !== 0 ||
  Boolean(
    text(
      item.ten,
      item.name,
      item.ten_khoan,
      item.ten_pc,
      item.ten_phu_cap,
      item.ten_khau_tru,
      item.ten_bao_hiem,
      item.loai_phu_cap?.ten_loai,
      item.loai_khau_tru?.ten_loai,
      item.cong_thuc,
      item.nguon,
      item.nguon_du_lieu,
      item.ghi_chu,
      item.ly_do,
      item.note,
      item.bac_thue,
    ),
  );

const allowanceSource = (item: any) => {
  const source = text(
    item.cong_thuc,
    item.nguon,
    item.pham_vi_ap_dung,
    item.doi_tuong_ap_dung?.ten,
    item.loai_phu_cap?.ten_loai,
    item.ghi_chu,
    item.ghi_chu_he_thong,
  );
  const parts = [];
  if (source) parts.push(source);
  if (item.ty_le_huong !== undefined && item.ty_le_huong !== null) {
    const percent = Number(item.ty_le_huong) <= 1 ? Number(item.ty_le_huong) * 100 : Number(item.ty_le_huong);
    parts.push(`Tỷ lệ hưởng ${ratioText(percent)}%`);
  }
  if (item.co_tinh_thue !== undefined) parts.push(item.co_tinh_thue ? "Chịu thuế" : "Không chịu thuế");
  if (item.co_tinh_bhxh !== undefined) parts.push(item.co_tinh_bhxh ? "Tính BHXH" : "Không tính BHXH");
  return parts.join(" · ") || rawMoney(detailAmount(item));
};

const bonusSource = (item: any) =>
  text(item.ly_do, item.ghi_chu, item.note, item.nguon_du_lieu, item.id_qd_tp, item.loai_ap_dung) || rawMoney(detailAmount(item));

const deductionSource = (item: any) =>
  text(item.cong_thuc, item.nguon_du_lieu, item.loai_khau_tru?.ten_loai, item.ghi_chu, item.note) || rawMoney(detailAmount(item));

const insuranceRate = (item: any) => {
  const rate = Number(item.ty_le ?? item.rate ?? item.ty_le_nv ?? 0);
  if (!rate) return "";
  return rate <= 1 ? `${ratioText(rate * 100)}%` : `${ratioText(rate)}%`;
};

const leaveDays = (item: any) =>
  amount(item.so_ngay ?? item.so_ngay_nghi ?? item.ngay_nghi ?? item.so_ngay_huong_luong ?? item.days);

const leaveName = (item: any) =>
  text(item.ten_loai_nghi, item.loai_nghi, item.loai, item.ten, item.name, item.ma_loai_nghi) || "Nghỉ hưởng lương";

const leaveFormula = (item: any) =>
  text(item.ghi_chu, item.ly_do, item.nguon, item.cong_thuc, item.trang_thai) || `${leaveDays(item)} ngày`;

const joinMoneyFormula = (values: any[]) => {
  const parts = values.map(amount).filter((value) => value > 0).map(rawMoney);
  return parts.length ? parts.join(" + ") : "0";
};

const netSalary = (payslip: any) =>
  payslip?.luong_thuc_nhan ?? payslip?.luong_thuc_linh ?? payslip?.netSalary;

function SectionRow({ title }: { title: string }) {
  return (
    <tr className="section-row">
      <td colSpan={3}>{title}</td>
    </tr>
  );
}

function PayRow({ row }: { row: PayrollRow }) {
  return (
    <tr className={row.strong ? "strong-row" : undefined}>
      <td>{row.label}</td>
      <td>{row.formula || "--"}</td>
      <td>{row.amount === undefined || row.amount === "" ? "--" : row.amount}</td>
    </tr>
  );
}

export default function Employee3PPayslipBreakdown({ payslip }: { payslip: any }) {
  const p1 = amount(payslip?.p1 ?? payslip?.luong_p1);
  const p2 = amount(payslip?.p2 ?? payslip?.luong_p2);
  const p3 = amount(payslip?.p3 ?? payslip?.luong_p3);
  const p2IsRate = p2 > 0 && p2 <= 5;
  const p3IsRate = p3 > 0 && p3 <= 5;
  const salary3p = amount(payslip?.luong_3p ?? payslip?.tong_luong_3p ?? (p2IsRate || p3IsRate ? p1 * (p2 || 1) * (p3 || 1) : p1 + p2 + p3));
  const standardDays = amount(payslip?.so_ngay_cong_chuan) || 26;
  const paidDays = amount(payslip?.ngay_duoc_tinh_luong ?? payslip?.so_ngay_cong_thuc_te);
  const leavePaidDays = amount(payslip?.so_ngay_nghi_huong_luong ?? payslip?.ngay_nghi_huong_luong);
  const timeSalary = amount(payslip?.luong_thoi_gian);
  const insuranceBase = amount(payslip?.luong_dong_bao_hiem);
  const insuranceTotal = amount(payslip?.tien_bao_hiem);
  const tax = amount(payslip?.thue_tncn);
  const otherDeduction = amount(payslip?.tong_khau_tru);
  const penalty = amount(payslip?.tong_tien_phat);
  const previousDecrease = amount(payslip?.dieu_chinh_ky_truoc_giam);
  const previousIncrease = amount(payslip?.dieu_chinh_ky_truoc_tang);
  const gross = amount(payslip?.tong_thu_nhap);
  const preTaxIncome = amount(payslip?.thu_nhap_chiu_thue) || Math.max(gross - insuranceTotal, 0);
  const personalDeduction = amount(payslip?.giam_tru_ban_than);
  const dependentDeduction = amount(payslip?.giam_tru_nguoi_phu_thuoc);
  const taxableIncome = amount(payslip?.thu_nhap_tinh_thue) || Math.max(preTaxIncome - personalDeduction - dependentDeduction, 0);

  const allowances = rows(payslip?.chi_tiet_phu_cap).filter(hasDetailContent);
  const bonuses = rows(payslip?.chi_tiet_thuong).filter((item) => item.loai_ap_dung !== "PHAT" && hasDetailContent(item));
  const penalties = rows(payslip?.chi_tiet_thuong).filter((item) => item.loai_ap_dung === "PHAT" && hasDetailContent(item));
  const insurances = rows(payslip?.chi_tiet_bao_hiem).filter(hasDetailContent);
  const deductions = rows(payslip?.chi_tiet_khau_tru).filter(hasDetailContent);
  const taxDetails = rows(payslip?.chi_tiet_thue).filter(hasDetailContent);
  const leaveDetails = rows(
    payslip?.chi_tiet_nghi ??
      payslip?.chi_tiet_nghi_phep ??
      payslip?.chi_tiet_ngay_nghi ??
      payslip?.nghi_phep,
  ).filter((item) => leaveDays(item) > 0 || Boolean(text(item.ten_loai_nghi, item.loai_nghi, item.loai, item.ten, item.name, item.ghi_chu, item.ly_do)));
  const maternityDays = amount(payslip?.so_ngay_nghi_thai_san);
  const fallbackLeaveRows: PayrollRow[] = [];
  if (leavePaidDays > 0 && !leaveDetails.length) {
    fallbackLeaveRows.push({
      label: "Nghỉ hưởng lương / đặc biệt",
      formula: "Tính vào ngày được trả lương theo dữ liệu chấm công",
      amount: `${leavePaidDays} ngày`,
    });
  }
  if (maternityDays > 0 && !leaveDetails.length) {
    fallbackLeaveRows.push({
      label: "Nghỉ thai sản",
      formula: "Theo đơn nghỉ thai sản đã duyệt",
      amount: `${maternityDays} ngày`,
    });
  }

  const incomeRows: PayrollRow[] = [
    { label: "P1 - Lương theo vị trí", formula: text(payslip?.salary_band, payslip?.bac_luong_p1, "Theo salary band / vị trí"), amount: money(p1) },
    { label: "P2 - Hệ số năng lực", formula: p2IsRate ? ratioText(p2) : "Theo đánh giá năng lực", amount: p2IsRate ? `x ${ratioText(p2)}` : money(p2) },
    { label: "P3 - Hệ số hiệu suất", formula: p3IsRate ? ratioText(p3) : "Theo KPI / hiệu suất", amount: p3IsRate ? `x ${ratioText(p3)}` : money(p3) },
    {
      label: "Lương 3P",
      formula: p2IsRate || p3IsRate ? `${rawMoney(p1)} x ${ratioText(p2 || 1)} x ${ratioText(p3 || 1)}` : `${rawMoney(p1)} + ${rawMoney(p2)} + ${rawMoney(p3)}`,
      amount: money(salary3p),
    },
    {
      label: "Lương thời gian",
      formula: `${rawMoney(salary3p)} x ${paidDays || 0} / ${standardDays}`,
      amount: money(timeSalary),
    },
    ...leaveDetails.map((item) => ({
      label: leaveName(item),
      formula: leaveFormula(item),
      amount: `${leaveDays(item)} ngày`,
    })),
    ...fallbackLeaveRows,
    ...allowances.map((item) => ({
      label: detailName(item),
      formula: allowanceSource(item),
      amount: money(detailAmount(item)),
    })),
    { label: `Tăng ca (${payslip?.so_gio_ot_thuc_te || 0} giờ)`, formula: text(payslip?.cong_thuc_ot, "Theo giờ OT đã duyệt"), amount: money(payslip?.tong_tien_ot) },
    ...bonuses.map((item) => ({
      label: detailName(item),
      formula: bonusSource(item),
      amount: money(detailAmount(item)),
    })),
    ...(previousIncrease > 0 ? [{ label: "Điều chỉnh kỳ trước tăng", formula: text(payslip?.ly_do_dieu_chinh_ky_truoc, "Điều chỉnh kỳ trước"), amount: money(previousIncrease) }] : []),
    {
      label: "Tổng thu nhập",
      formula: joinMoneyFormula([timeSalary, payslip?.tong_tien_ot, payslip?.tong_phu_cap, payslip?.tong_thuong, previousIncrease]),
      amount: money(gross),
      strong: true,
    },
  ];

  const insuranceRows: PayrollRow[] = insurances.length
    ? insurances.map((item) => ({
        label: detailName(item),
        formula: `${insuranceRate(item) || "--"} x ${rawMoney(insuranceBase)}`,
        amount: money(detailAmount(item)),
      }))
    : [{ label: "Bảo hiểm người lao động", formula: `Theo tỷ lệ BH x ${rawMoney(insuranceBase)}`, amount: money(insuranceTotal) }];

  const taxRows: PayrollRow[] = [
    { label: "Thu nhập trước thuế", formula: `${rawMoney(gross)} - ${rawMoney(insuranceTotal)}`, amount: money(preTaxIncome) },
    {
      label: "Trừ giảm trừ gia cảnh",
      formula: joinMoneyFormula([personalDeduction, dependentDeduction]),
      amount: money(personalDeduction + dependentDeduction),
    },
    { label: "Tính thuế TNCN phải đóng", formula: `${rawMoney(preTaxIncome)} - ${rawMoney(personalDeduction + dependentDeduction)}`, amount: money(taxableIncome) },
    ...taxDetails.map((item) => ({
      label: detailName(item),
      formula: text(item.cong_thuc, item.bac_thue, item.ty_le ? `${insuranceRate(item)} x phần thu nhập tính thuế` : ""),
      amount: money(detailAmount(item)),
    })),
    { label: "Tổng thuế TNCN phải đóng", formula: taxDetails.length ? joinMoneyFormula(taxDetails.map(detailAmount)) : "Theo biểu thuế lũy tiến", amount: money(tax), strong: true },
  ];

  const deductionRows: PayrollRow[] = [
    ...deductions.map((item) => ({ label: detailName(item), formula: deductionSource(item), amount: money(detailAmount(item)) })),
    ...penalties.map((item) => ({ label: detailName(item), formula: bonusSource(item), amount: money(detailAmount(item)) })),
    ...(previousDecrease > 0 ? [{ label: "Điều chỉnh kỳ trước giảm", formula: text(payslip?.ly_do_dieu_chinh_ky_truoc, "Điều chỉnh kỳ trước"), amount: money(previousDecrease) }] : []),
  ];

  return (
    <Card title="Phiếu lương 3P chi tiết" size="small" style={{ borderRadius: 8 }}>
      <div style={{ overflowX: "auto" }}>
        <table className="employee-3p-payslip">
          <thead>
            <tr>
              <th>Khoản mục</th>
              <th>Công thức / Nguồn</th>
              <th>Số tiền (VNĐ)</th>
            </tr>
          </thead>
          <tbody>
            <SectionRow title="THU NHẬP" />
            {incomeRows.map((row, index) => <PayRow key={`income-${index}`} row={row} />)}
            <SectionRow title="KHẤU TRỪ" />
            {insuranceRows.map((row, index) => <PayRow key={`insurance-${index}`} row={row} />)}
            <PayRow row={{ label: "Tổng bảo hiểm", formula: joinMoneyFormula(insurances.length ? insurances.map(detailAmount) : [insuranceTotal]), amount: money(insuranceTotal), strong: true }} />
            {deductionRows.map((row, index) => <PayRow key={`deduction-${index}`} row={row} />)}
            {otherDeduction > 0 && !deductions.length ? <PayRow row={{ label: "Khấu trừ khác", formula: "Theo cấu hình khấu trừ", amount: money(otherDeduction) }} /> : null}
            {penalty > 0 && !penalties.length ? <PayRow row={{ label: "Phạt", formula: "Theo quyết định thưởng/phạt", amount: money(penalty) }} /> : null}
            <SectionRow title="THUẾ TNCN" />
            {taxRows.map((row, index) => <PayRow key={`tax-${index}`} row={row} />)}
            <SectionRow title="THỰC LĨNH" />
            <PayRow
              row={{
                label: "Thực lĩnh",
                formula: `Tổng thu nhập - Bảo hiểm - Thuế TNCN - Khấu trừ - Phạt (${rawMoney(gross)} - ${rawMoney(insuranceTotal)} - ${rawMoney(tax)} - ${rawMoney(otherDeduction)} - ${rawMoney(penalty + previousDecrease)})`,
                amount: money(netSalary(payslip)),
                strong: true,
              }}
            />
          </tbody>
        </table>
      </div>
      <style>
        {`
          .employee-3p-payslip {
            width: 100%;
            min-width: 760px;
            border-collapse: collapse;
            table-layout: fixed;
            font-size: 13px;
          }
          .employee-3p-payslip th {
            background: #1f3f6d;
            color: #ffffff;
            border: 1px solid #a9bdd8;
            padding: 8px;
            text-align: center;
            font-weight: 700;
          }
          .employee-3p-payslip td {
            border: 1px solid #a9bdd8;
            padding: 8px;
            vertical-align: middle;
            white-space: normal;
            word-break: break-word;
          }
          .employee-3p-payslip td:nth-child(1) { width: 36%; }
          .employee-3p-payslip td:nth-child(2) { width: 40%; }
          .employee-3p-payslip td:nth-child(3) { width: 24%; font-weight: 600; }
          .employee-3p-payslip tbody tr:nth-child(odd):not(.section-row):not(.strong-row) {
            background: #f4f7fb;
          }
          .employee-3p-payslip .section-row td {
            background: #c5dcef;
            color: #102a43;
            font-weight: 700;
            text-transform: uppercase;
          }
          .employee-3p-payslip .strong-row td {
            background: #d8e9f7;
            font-weight: 700;
          }
        `}
      </style>
      <Text type="secondary">
        Các dòng phụ cấp/trợ cấp, thưởng, phạt, bảo hiểm và thuế lấy trực tiếp từ chi tiết phiếu lương backend trả về; nhân viên thuộc đối tượng nào thì dòng đó hiện theo đúng đối tượng/phạm vi áp dụng.
      </Text>
    </Card>
  );
}

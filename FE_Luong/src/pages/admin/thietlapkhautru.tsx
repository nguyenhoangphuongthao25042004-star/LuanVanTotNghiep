import {
  CalendarOutlined,
  DownOutlined,
  EditOutlined,
  FileProtectOutlined,
  GiftOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import {
  Button,
  Card,
  Col,
  Dropdown,
  Form,
  Input,
  InputNumber,
  Row,
  Select,
  Space,
  Statistic,
  Switch,
  Table,
  Tabs,
  Tag,
  Typography,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { useEffect, useMemo, useState } from "react";

import { useTheme } from "../../context/giaodiencontext";
import FormModalLayout from "../../components/common/bocucmodalbieumau";
import {
  CauHinhLuongAPI,
  type CrudEndpoint,
} from "../../services/api.cauhinhluong";

const { Title, Text } = Typography;
const { TextArea } = Input;

type FieldType = "text" | "number" | "select" | "switch" | "textarea";

type FieldConfig = {
  name: string;
  label: string;
  type?: FieldType;
  required?: boolean;
  createOnly?: boolean;
  options?: { label: string; value: string | boolean }[];
  relation?: {
    endpoint: CrudEndpoint;
    valueField: string;
    labelField: string;
    fallbackLabelField?: string;
  };
  placeholder?: string;
};

type PageConfig = {
  key: string;
  title: string;
  endpoint: CrudEndpoint;
  idField: string;
  timkiemFields: string[];
  fields: FieldConfig[];
  columns: ColumnsType<Record<string, any>>;
};

const statusColor: Record<string, string> = {
  HOAT_DONG: "green",
  NGUNG_HOAT_DONG: "default",
  AP_DUNG: "green",
  NGUNG_AP_DUNG: "default",
};

const statusLabel: Record<string, string> = {
  HOAT_DONG: "Hoạt động",
  NGUNG_HOAT_DONG: "Ngưng hoạt động",
  AP_DUNG: "Áp dụng",
  NGUNG_AP_DUNG: "Ngưng áp dụng",
 };

const money = (value: number) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const statusTag = (value?: string) => (
  <Tag color={statusColor[value || ""] || "blue"}>
    {statusLabel[value || ""] || value || "Chưa có"}
  </Tag>
);

const boolTag = (value: boolean, yes = "Có", no = "Không") => (
  <Tag color={value ? "green" : "default"}>{value ? yes : no}</Tag>
);

const isActiveStatus = (value?: string) =>
  ["AP_DUNG", "HOAT_DONG"].includes(value || "");

const getActiveStatus = (value?: string) =>
  value === "NGUNG_HOAT_DONG" || value === "HOAT_DONG"
    ? "HOAT_DONG"
    : "AP_DUNG";

const getSoftDeletedStatus = (value?: string) =>
  value === "HOAT_DONG" || value === "NGUNG_HOAT_DONG"
    ? "NGUNG_HOAT_DONG"
    : "NGUNG_AP_DUNG";

const typeOptions = [
  { label: "Hoạt động", value: "HOAT_DONG" },
  { label: "Ngưng hoạt động", value: "NGUNG_HOAT_DONG" },
];

const applyOptions = [
  { label: "Áp dụng", value: "AP_DUNG" },
  { label: "Ngưng áp dụng", value: "NGUNG_AP_DUNG" },
];

const configs: PageConfig[] = [
  {
    key: "loai-khau-tru",
    title: "Loại khấu trừ",
    endpoint: "loai-khau-tru",
    idField: "id_loai_khau_tru",
    timkiemFields: ["ma_loai", "ten_loai"],
    fields: [
      { name: "id_loai_khau_tru", label: "Mã loại", required: true, createOnly: true },
      { name: "ma_loai", label: "Mã hiển thị", required: true },
      { name: "ten_loai", label: "Tên loại", required: true },
      { name: "mo_ta", label: "Mô tả", type: "textarea" },
      { name: "trang_thai", label: "Trạng thái", type: "select", options: typeOptions },
    ],
    columns: [
      { title: "Mã", dataIndex: "ma_loai" },
      { title: "Tên loại", dataIndex: "ten_loai" },
      { title: "Bảo hiểm", dataIndex: "so_luong_bao_hiem" },
      { title: "Khấu trừ khác", dataIndex: "so_luong_khau_tru_khac" },
      { title: "Trạng thái", dataIndex: "trang_thai", render: statusTag },
    ],
  },
  {
    key: "bao-hiem",
    title: "Bảo hiểm",
    endpoint: "bao-hiem",
    idField: "id_bao_hiem",
    timkiemFields: ["id_bao_hiem", "ten_bao_hiem", "loai_khau_tru.ten_loai"],
    fields: [
      { name: "id_bao_hiem", label: "Mã bảo hiểm", required: true, createOnly: true },
      { name: "ten_bao_hiem", label: "Tên bảo hiểm", required: true },
      {
        name: "id_loai_khau_tru",
        label: "Loại khấu trừ",
        type: "select",
        required: true,
        relation: {
          endpoint: "loai-khau-tru",
          valueField: "id_loai_khau_tru",
          labelField: "ten_loai",
          fallbackLabelField: "ma_loai",
        },
      },
      { name: "phan_tram_nld", label: "Tỷ lệ NLĐ (%)", type: "number", required: true },
      { name: "phan_tram_cong_ty", label: "Tỷ lệ công ty (%)", type: "number", required: true },
      { name: "ngay_ap_dung", label: "Ngày áp dụng", required: true, placeholder: "dd/mm/yyyy" },
      { name: "ngay_ket_thuc", label: "Ngày kết thúc", placeholder: "dd/mm/yyyy" },
      { name: "trang_thai", label: "Trạng thái", type: "select", options: applyOptions },
    ],
    columns: [
      { title: "Mã", dataIndex: "id_bao_hiem" },
      { title: "Tên bảo hiểm", dataIndex: "ten_bao_hiem" },
      { title: "Loại", render: (_, r) => r.loai_khau_tru?.ten_loai || "-" },
      { title: "NLD", dataIndex: "phan_tram_nld", render: (v) => `${v}%` },
      { title: "Công ty", dataIndex: "phan_tram_cong_ty", render: (v) => `${v}%` },
      { title: "Áp dụng", dataIndex: "ngay_ap_dung" },
      { title: "Trạng thái", dataIndex: "trang_thai", render: statusTag },
    ],
  },
  {
    key: "khau-tru-khac",
    title: "Khấu trừ khác",
    endpoint: "khau-tru-khac",
    idField: "id_khau_tru",
    timkiemFields: ["id_khau_tru", "ten_khau_tru", "loai_khau_tru.ten_loai"],
    fields: [
      { name: "id_khau_tru", label: "Mã khấu trừ", required: true, createOnly: true },
      { name: "ten_khau_tru", label: "Tên khấu trừ", required: true },
      {
        name: "id_loai_khau_tru",
        label: "Loại khấu trừ",
        type: "select",
        required: true,
        relation: {
          endpoint: "loai-khau-tru",
          valueField: "id_loai_khau_tru",
          labelField: "ten_loai",
          fallbackLabelField: "ma_loai",
        },
      },
      {
        name: "kieu_tinh",
        label: "Kiểu tính",
        type: "select",
        required: true,
        options: [
          { label: "Số tiền", value: "SO_TIEN" },
          { label: "Phần trăm lương", value: "PHAN_TRAM_LUONG" },
        ],
      },
      { name: "gia_tri", label: "Giá trị", type: "number", required: true },
      { name: "bat_buoc", label: "Bắt buộc", type: "switch" },
      { name: "mo_ta", label: "Mô tả", type: "textarea" },
      { name: "trang_thai", label: "Trạng thái", type: "select", options: applyOptions },
    ],
    columns: [
      { title: "Mã", dataIndex: "id_khau_tru" },
      { title: "Tên khấu trừ", dataIndex: "ten_khau_tru" },
      { title: "Kiểu tính", dataIndex: "kieu_tinh" },
      { title: "Giá trị", dataIndex: "gia_tri", render: money },
      { title: "Bắt buộc", dataIndex: "bat_buoc", render: (v) => boolTag(v) },
      { title: "Trạng thái", dataIndex: "trang_thai", render: statusTag },
    ],
  },
  {
    key: "bac-thue-tncn",
    title: "Bậc thuế TNCN",
    endpoint: "bac-thue-tncn",
    idField: "id_bac_thue",
    timkiemFields: ["id_bac_thue", "ten_bac_thue"],
    fields: [
      { name: "id_bac_thue", label: "Mã bậc thuế", required: true, createOnly: true },
      { name: "ten_bac_thue", label: "Tên bậc thuế", required: true },
      { name: "thu_nhap_tu", label: "Thu nhập từ", type: "number", required: true },
      { name: "thu_nhap_den", label: "Thu nhập đến", type: "number", required: true },
      { name: "phan_tram_thue", label: "Phần trăm thuế", type: "number", required: true },
      { name: "ngay_ap_dung", label: "Ngày áp dụng", required: true, placeholder: "dd/mm/yyyy" },
      { name: "ngay_ket_thuc", label: "Ngày kết thúc", placeholder: "dd/mm/yyyy" },
    ],
    columns: [
      { title: "Tên bậc", dataIndex: "ten_bac_thue" },
      { title: "Từ", dataIndex: "thu_nhap_tu", render: money },
      { title: "Đến", dataIndex: "thu_nhap_den", render: money },
      { title: "Thuế", dataIndex: "phan_tram_thue", render: (v) => `${v}%` },
      { title: "Áp dụng", dataIndex: "ngay_ap_dung" },
    ],
  },
  {
    key: "giam-tru-gia-canh",
    title: "Giảm trừ gia cảnh",
    endpoint: "giam-tru-gia-canh",
    idField: "id_giam_tru",
    timkiemFields: ["id_giam_tru"],
    fields: [
      { name: "id_giam_tru", label: "Mã giảm trừ", required: true, createOnly: true },
      { name: "giam_tru_ban_than", label: "Giảm trừ bản thân", type: "number", required: true },
      { name: "giam_tru_nguoi_phu_thuoc", label: "Giảm trừ người phụ thuộc", type: "number", required: true },
      { name: "ngay_ap_dung", label: "Ngày áp dụng", required: true, placeholder: "dd/mm/yyyy" },
      { name: "ngay_ket_thuc", label: "Ngày kết thúc", placeholder: "dd/mm/yyyy" },
    ],
    columns: [
      { title: "Mã", dataIndex: "id_giam_tru" },
      { title: "Bản thân", dataIndex: "giam_tru_ban_than", render: money },
      { title: "Người phụ thuộc", dataIndex: "giam_tru_nguoi_phu_thuoc", render: money },
      { title: "Áp dụng", dataIndex: "ngay_ap_dung" },
    ],
  },
  {
    key: "loai-thuong-phat",
    title: "Loại thưởng/phạt",
    endpoint: "loai-thuong-phat",
    idField: "id_loai_tp",
    timkiemFields: ["id_loai_tp", "ten_loai", "loai"],
    fields: [
      { name: "id_loai_tp", label: "Mã loại", required: true, createOnly: true },
      { name: "ten_loai", label: "Tên loại", required: true },
      {
        name: "loai",
        label: "Loại",
        type: "select",
        required: true,
        options: [
          { label: "Thưởng", value: "THUONG" },
          { label: "Phạt", value: "PHAT" },
        ],
      },
      { name: "mo_ta", label: "Mô tả", type: "textarea" },
      { name: "trang_thai", label: "Trạng thái", type: "select", options: typeOptions },
    ],
    columns: [
      { title: "Mã", dataIndex: "id_loai_tp" },
      { title: "Tên loại", dataIndex: "ten_loai" },
      { title: "Loại", dataIndex: "loai", render: (v) => <Tag color={v === "THUONG" ? "green" : "red"}>{v === "THUONG" ? "Thưởng" : "Phạt"}</Tag> },
      { title: "Số mức", dataIndex: "so_luong_muc" },
      { title: "Trạng thái", dataIndex: "trang_thai", render: statusTag },
    ],
  },
  {
    key: "muc-thuong-phat",
    title: "Mức thưởng/phạt",
    endpoint: "muc-thuong-phat",
    idField: "id_muc_tp",
    timkiemFields: ["id_muc_tp", "ten_muc", "loai_thuong_phat.ten_loai"],
    fields: [
      { name: "id_muc_tp", label: "Mã mức", required: true, createOnly: true },
      {
        name: "id_loai_tp",
        label: "Loại thưởng/phạt",
        type: "select",
        required: true,
        relation: {
          endpoint: "loai-thuong-phat",
          valueField: "id_loai_tp",
          labelField: "ten_loai",
          fallbackLabelField: "loai",
        },
      },
      { name: "ten_muc", label: "Tên mức", required: true },
      { name: "gia_tri", label: "Giá trị", type: "number", required: true },
      {
        name: "hinh_thuc",
        label: "Hình thức",
        type: "select",
        required: true,
        options: [
          { label: "Cộng tiền", value: "CONG_TIEN" },
          { label: "Trừ tiền", value: "TRU_TIEN" },
          { label: "Phần trăm lương", value: "PHAN_TRAM_LUONG" },
        ],
      },
      { name: "co_tinh_thue", label: "Có tính thuế", type: "switch" },
      { name: "ngay_ap_dung", label: "Ngày áp dụng", required: true, placeholder: "dd/mm/yyyy" },
      { name: "ngay_ket_thuc", label: "Ngày kết thúc", placeholder: "dd/mm/yyyy" },
      { name: "mo_ta", label: "Mô tả", type: "textarea" },
      { name: "trang_thai", label: "Trạng thái", type: "select", options: applyOptions },
    ],
    columns: [
      { title: "Mã", dataIndex: "id_muc_tp" },
      { title: "Tên mức", dataIndex: "ten_muc" },
      { title: "Loại", render: (_, r) => r.loai_thuong_phat?.ten_loai || "-" },
      { title: "Giá trị", dataIndex: "gia_tri", render: money },
      { title: "Hình thức", dataIndex: "hinh_thuc" },
      { title: "Trạng thái", dataIndex: "trang_thai", render: statusTag },
    ],
  },
  {
    key: "loai-nghi-phep",
    title: "Loại nghỉ phép",
    endpoint: "loai-nghi-phep",
    idField: "id_loai_nghi",
    timkiemFields: ["id_loai_nghi", "ma_loai", "ten_loai"],
    fields: [
      { name: "id_loai_nghi", label: "Mã loại nghỉ", required: true, createOnly: true },
      { name: "ma_loai", label: "Mã hiển thị", required: true },
      { name: "ten_loai", label: "Tên loại", required: true },
      { name: "huong_luong", label: "Hưởng lương", type: "switch" },
      { name: "mo_ta", label: "Mô tả", type: "textarea" },
      { name: "trang_thai", label: "Trạng thái", type: "select", options: typeOptions },
    ],
    columns: [
      { title: "Mã", dataIndex: "ma_loai" },
      { title: "Tên loại", dataIndex: "ten_loai" },
      { title: "Hưởng lương", dataIndex: "huong_luong", render: (v) => boolTag(v) },
      { title: "Chính sách", dataIndex: "so_luong_chinh_sach" },
      { title: "Trạng thái", dataIndex: "trang_thai", render: statusTag },
    ],
  },
  {
    key: "doi-tuong-nghi-phep",
    title: "Đối tượng nghỉ phép",
    endpoint: "doi-tuong-nghi-phep",
    idField: "id_doi_tuong_nghi",
    timkiemFields: ["id_doi_tuong_nghi", "ma_doi_tuong", "ten_doi_tuong", "loai_nghi_phep.ten_loai"],
    fields: [
      { name: "id_doi_tuong_nghi", label: "Mã đối tượng", required: true, createOnly: true },
      {
        name: "id_loai_nghi",
        label: "Loại nghỉ phép",
        type: "select",
        required: true,
        relation: {
          endpoint: "loai-nghi-phep",
          valueField: "id_loai_nghi",
          labelField: "ten_loai",
          fallbackLabelField: "ma_loai",
        },
      },
      { name: "ma_doi_tuong", label: "Mã hiển thị", required: true },
      { name: "ten_doi_tuong", label: "Tên đối tượng", required: true },
      { name: "mo_ta", label: "Mô tả", type: "textarea" },
      { name: "trang_thai", label: "Trạng thái", type: "select", options: typeOptions },
    ],
    columns: [
      { title: "Mã", dataIndex: "ma_doi_tuong" },
      { title: "Tên đối tượng", dataIndex: "ten_doi_tuong" },
      { title: "Loại nghỉ", render: (_, r) => r.loai_nghi_phep?.ten_loai || "-" },
      { title: "Mô tả", dataIndex: "mo_ta" },
      { title: "Trạng thái", dataIndex: "trang_thai", render: statusTag },
    ],
  },
  {
    key: "chinh-sach-nghi-phep",
    title: "Chính sách nghỉ phép",
    endpoint: "chinh-sach-nghi-phep",
    idField: "id_chinh_sach",
    timkiemFields: [
      "id_chinh_sach",
      "loai_nghi_phep.ten_loai",
      "doi_tuong_nghi_phep.ten_doi_tuong",
      "doi_tuong_ap_dung",
    ],
    fields: [
      { name: "id_chinh_sach", label: "Mã chính sách", required: true, createOnly: true },
      {
        name: "id_loai_nghi",
        label: "Loại nghỉ phép",
        type: "select",
        required: true,
        relation: {
          endpoint: "loai-nghi-phep",
          valueField: "id_loai_nghi",
          labelField: "ten_loai",
          fallbackLabelField: "ma_loai",
        },
      },
      { name: "nam", label: "Năm", type: "number", required: true },
      {
        name: "doi_tuong_ap_dung",
        label: "Đối tượng áp dụng",
        type: "select",
        required: true,
        options: ["TOAN_CONG_TY", "GIOI_TINH", "CHUC_VU", "PHONG_BAN", "DOI_TUONG"].map((v) => ({
          label: v,
          value: v,
        })),
      },
      {
        name: "id_doi_tuong_nghi",
        label: "Đối tượng nghỉ phép",
        type: "select",
        relation: {
          endpoint: "doi-tuong-nghi-phep",
          valueField: "id_doi_tuong_nghi",
          labelField: "ten_doi_tuong",
          fallbackLabelField: "ma_doi_tuong",
        },
      },
      { name: "so_ngay", label: "Số ngày", type: "number", required: true },
      { name: "ngay_ap_dung", label: "Ngày áp dụng", required: true, placeholder: "dd/mm/yyyy" },
      { name: "ngay_ket_thuc", label: "Ngày kết thúc", placeholder: "dd/mm/yyyy" },
      { name: "trang_thai", label: "Trạng thái", type: "select", options: applyOptions },
    ],
    columns: [
      { title: "Mã", dataIndex: "id_chinh_sach" },
      { title: "Loại nghỉ", render: (_, r) => r.loai_nghi_phep?.ten_loai || "-" },
      { title: "Năm", dataIndex: "nam" },
      { title: "Đối tượng", dataIndex: "doi_tuong_ap_dung" },
      {
        title: "Đối tượng nghỉ phép",
        render: (_, r) => r.doi_tuong_nghi_phep?.ten_doi_tuong || "-",
      },
      { title: "Số ngày", dataIndex: "so_ngay" },
      { title: "Trạng thái", dataIndex: "trang_thai", render: statusTag },
    ],
  },
  {
    key: "ngay-nghi-le",
    title: "Ngày nghỉ lễ",
    endpoint: "ngay-nghi-le",
    idField: "id_ngay_nghi",
    timkiemFields: ["id_ngay_nghi", "ten_ngay_nghi"],
    fields: [
      { name: "id_ngay_nghi", label: "Mã ngày nghỉ", required: true, createOnly: true },
      { name: "ten_ngay_nghi", label: "Tên ngày nghỉ", required: true },
      { name: "ngay_bat_dau", label: "Ngày bắt đầu", required: true, placeholder: "dd/mm/yyyy" },
      { name: "ngay_ket_thuc", label: "Ngày kết thúc", required: true, placeholder: "dd/mm/yyyy" },
      { name: "so_ngay", label: "Số ngày", type: "number", required: true },
      { name: "nam", label: "Năm", type: "number", required: true },
      { name: "huong_luong", label: "Hưởng lương", type: "switch" },
      { name: "mo_ta", label: "Mô tả", type: "textarea" },
      { name: "trang_thai", label: "Trạng thái", type: "select", options: typeOptions },
    ],
    columns: [
      { title: "Mã", dataIndex: "id_ngay_nghi" },
      { title: "Tên ngày nghỉ", dataIndex: "ten_ngay_nghi" },
      { title: "Từ ngày", dataIndex: "ngay_bat_dau" },
      { title: "Đến ngày", dataIndex: "ngay_ket_thuc" },
      { title: "Số ngày", dataIndex: "so_ngay" },
      { title: "Trạng thái", dataIndex: "trang_thai", render: statusTag },
    ],
  },
  {
    key: "cau-hinh-ot",
    title: "Cấu hình OT",
    endpoint: "cau-hinh-ot",
    idField: "id_cau_hinh_ot",
    timkiemFields: ["id_cau_hinh_ot", "ten_cau_hinh", "loai_ot"],
    fields: [
      { name: "id_cau_hinh_ot", label: "Mã cấu hình", required: true, createOnly: true },
      { name: "ten_cau_hinh", label: "Tên cấu hình", required: true },
      {
        name: "loai_ot",
        label: "Loại OT",
        type: "select",
        required: true,
        options: [
          { label: "Ngày thường", value: "NGAY_THUONG" },
          { label: "Ngày nghỉ", value: "NGAY_NGHI" },
          { label: "Ngày lễ", value: "NGAY_LE" },
          { label: "Đêm", value: "DEM" },
        ],
      },
      { name: "he_so", label: "Hệ số", type: "number", required: true },
      { name: "gio_bat_dau", label: "Giờ bắt đầu" },
      { name: "gio_ket_thuc", label: "Giờ kết thúc" },
      { name: "co_tinh_thue", label: "Có tính thuế", type: "switch" },
      { name: "ngay_ap_dung", label: "Ngày áp dụng", required: true, placeholder: "dd/mm/yyyy" },
      { name: "ngay_ket_thuc", label: "Ngày kết thúc", placeholder: "dd/mm/yyyy" },
      { name: "mo_ta", label: "Mô tả", type: "textarea" },
      { name: "trang_thai", label: "Trạng thái", type: "select", options: applyOptions },
    ],
    columns: [
      { title: "Mã", dataIndex: "id_cau_hinh_ot" },
      { title: "Tên cấu hình", dataIndex: "ten_cau_hinh" },
      { title: "Loại OT", dataIndex: "loai_ot" },
      { title: "Hệ số", dataIndex: "he_so" },
      { title: "Tính thuế", dataIndex: "co_tinh_thue", render: (v) => boolTag(v) },
      { title: "Trạng thái", dataIndex: "trang_thai", render: statusTag },
    ],
  },
];

const defaultKhauTruKeys = [
  "loai-khau-tru",
  "bao-hiem",
  "khau-tru-khac",
  "bac-thue-tncn",
  "giam-tru-gia-canh",
];

const getNested = (record: Record<string, any>, path: string) =>
  path.split(".").reduce((acc, key) => acc?.[key], record);

const normalizeSubmitValues = (
  values: Record<string, any>,
  fields: FieldConfig[],
) => {
  const payload: Record<string, any> = {};

  fields.forEach((field) => {
    const value = values[field.name];
    if (value !== undefined) payload[field.name] = value === "" ? null : value;
  });

  return payload;
};

type CauHinhLuongPageProps = {
  configKeys?: string[];
  pageTitle?: string;
  pageDescription?: string;
};

export default function ThietLapKhauTru({
  configKeys = defaultKhauTruKeys,
  pageTitle = "Cấu hình khấu trừ và thuế",
  pageDescription = "Quản lý loại khấu trừ, bảo hiểm, khấu trừ khác, bậc thuế và giảm trừ gia cảnh",
}: CauHinhLuongPageProps) {
  const { isDark } = useTheme();
  const [form] = Form.useForm();
  const availableConfigs = useMemo(
    () => configs.filter((item) => configKeys.includes(item.key)),
    [configKeys],
  );
  const firstConfig = availableConfigs[0] || configs[0];
  const [activeKey, setActiveKey] = useState(firstConfig.key);
  const [rows, setRows] = useState<Record<string, any[]>>({});
  const [relationRows, setRelationRows] = useState<Record<string, any[]>>({});
  const [loading, setLoading] = useState(false);
  const [timkiem, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Record<string, any> | null>(null);
  const [messageApi, contextHolder] = message.useMessage();

  const config =
    availableConfigs.find((item) => item.key === activeKey) || firstConfig;
  const data = rows[config.key] || [];
  const activeCount = data.filter((item) => isActiveStatus(item.trang_thai)).length;
  const inactiveCount = data.filter(
    (item) => item.trang_thai && !isActiveStatus(item.trang_thai),
  ).length;

  const colors = {
    bg: isDark ? "#020617" : "#f6f8fb",
    card: isDark ? "#0f172a" : "#ffffff",
    soft: isDark ? "#111827" : "#f8fafc",
    text: isDark ? "#f8fafc" : "#0f172a",
    sub: isDark ? "#94a3b8" : "#64748b",
    border: isDark ? "rgba(148,163,184,0.18)" : "#e2e8f0",
  };

  const fetchData = async (target = config) => {
    setLoading(true);
    try {
      const res = await CauHinhLuongAPI.getList(target.endpoint);
      setRows((prev) => ({ ...prev, [target.key]: res.data?.data || [] }));
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Khong tai duoc du lieu");
    } finally {
      setLoading(false);
    }
  };

  const fetchRelations = async (target = config) => {
    const endpoints = Array.from(
      new Set(
        target.fields
          .map((field) => field.relation?.endpoint)
          .filter(Boolean) as CrudEndpoint[],
      ),
    );

    await Promise.all(
      endpoints.map(async (endpoint) => {
        if (relationRows[endpoint]) return;
        const res = await CauHinhLuongAPI.getList(endpoint);
        setRelationRows((prev) => ({ ...prev, [endpoint]: res.data?.data || [] }));
      }),
    );
  };

  useEffect(() => {
    void fetchData(config);
    void fetchRelations(config);
  }, [activeKey]);

  useEffect(() => {
    if (!availableConfigs.some((item) => item.key === activeKey)) {
      setActiveKey(firstConfig.key);
    }
  }, [activeKey, availableConfigs, firstConfig.key]);

  const filteredData = useMemo(() => {
    const keyword = timkiem.trim().toLowerCase();
    if (!keyword) return data;

    return data.filter((record) =>
      config.timkiemFields.some((field) =>
        String(getNested(record, field) || "")
          .toLowerCase()
          .includes(keyword),
      ),
    );
  }, [config, data, timkiem]);

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({
      co_tinh_thue: true,
      huong_luong: true,
      bat_buoc: false,
      trang_thai: config.fields.some((field) => field.options === applyOptions)
        ? "AP_DUNG"
        : "HOAT_DONG",
    });
    setOpen(true);
  };

  const openCreateByKey = (key: string) => {
    setActiveKey(key);
    const selectedConfig =
      availableConfigs.find((item) => item.key === key) || firstConfig;
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({
      co_tinh_thue: true,
      huong_luong: true,
      bat_buoc: false,
      trang_thai: selectedConfig.fields.some((field) => field.options === applyOptions)
        ? "AP_DUNG"
        : "HOAT_DONG",
    });
    void fetchData(selectedConfig);
    void fetchRelations(selectedConfig);
    setOpen(true);
  };

  const openEdit = (record: Record<string, any>) => {
    setEditing(record);
    form.setFieldsValue({
      ...record,
      id_loai_khau_tru: record.id_loai_khau_tru || record.loai_khau_tru?.id_loai_khau_tru,
      id_loai_tp: record.id_loai_tp || record.loai_thuong_phat?.id_loai_tp,
      id_loai_nghi: record.id_loai_nghi || record.loai_nghi_phep?.id_loai_nghi,
      id_doi_tuong_nghi:
        record.id_doi_tuong_nghi ||
        record.doi_tuong_nghi_phep?.id_doi_tuong_nghi,
    });
    setOpen(true);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    const payload = normalizeSubmitValues(values, config.fields);

    if (config.key === "chinh-sach-nghi-phep") {
      payload.gia_tri_doi_tuong =
        values.doi_tuong_ap_dung === "DOI_TUONG"
          ? null
          : editing?.gia_tri_doi_tuong || null;
    }

    try {
      if (editing) {
        await CauHinhLuongAPI.updateItem(
          config.endpoint,
          editing[config.idField],
          payload,
        );
        messageApi.success("Cap nhat thanh cong");
      } else {
        await CauHinhLuongAPI.createItem(config.endpoint, payload);
        messageApi.success("Them moi thanh cong");
      }

      setOpen(false);
      setEditing(null);
      form.resetFields();
      await fetchData(config);
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Luu du lieu that bai");
    }
  };

  const handleStatusChange = async (record: Record<string, any>) => {
    const currentlyActive = isActiveStatus(record.trang_thai);
    const nextStatus = currentlyActive
      ? getSoftDeletedStatus(record.trang_thai)
      : getActiveStatus(record.trang_thai);
    const payload = normalizeSubmitValues(
      {
        ...record,
        id_loai_khau_tru:
          record.id_loai_khau_tru || record.loai_khau_tru?.id_loai_khau_tru,
        id_loai_tp: record.id_loai_tp || record.loai_thuong_phat?.id_loai_tp,
        id_loai_nghi: record.id_loai_nghi || record.loai_nghi_phep?.id_loai_nghi,
        id_doi_tuong_nghi:
          record.id_doi_tuong_nghi ||
          record.doi_tuong_nghi_phep?.id_doi_tuong_nghi,
        trang_thai: nextStatus,
      },
      config.fields,
    );

    if (config.key === "chinh-sach-nghi-phep") {
      payload.gia_tri_doi_tuong =
        record.doi_tuong_ap_dung === "DOI_TUONG"
          ? null
          : record.gia_tri_doi_tuong || null;
    }

    try {
      const response = currentlyActive
        ? await CauHinhLuongAPI.deleteItem(config.endpoint, record[config.idField])
        : await CauHinhLuongAPI.updateItem(
            config.endpoint,
            record[config.idField],
            payload,
          );
      const updatedRecord = response.data?.data || { ...record, trang_thai: nextStatus };

      setRows((prev) => ({
        ...prev,
        [config.key]: (prev[config.key] || []).map((item) =>
          item[config.idField] === record[config.idField] ? updatedRecord : item,
        ),
      }));

      messageApi.success("Cập nhật trạng thái thành công");
    } catch (error: any) {
      messageApi.error(error.response?.data?.message || "Cập nhật trạng thái thất bại");
    }
  };

  const columns: ColumnsType<Record<string, any>> = [
    ...config.columns,
    {
      title: "Thao tác",
      key: "actions",
      fixed: "right",
      width: 150,
      render: (_, record) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => openEdit(record)} />
          {record.trang_thai ? (
            <Switch
              checked={isActiveStatus(record.trang_thai)}
              onChange={() => handleStatusChange(record)}
            />
          ) : null}
        </Space>
      ),
    },
  ];

  const renderField = (field: FieldConfig) => {
    if (editing && field.createOnly) return null;

    const rules = field.required
      ? [{ required: true, message: `Vui long nhap ${field.label.toLowerCase()}` }]
      : undefined;

    if (field.type === "textarea") {
      return (
        <Col xs={24} key={field.name}>
          <Form.Item name={field.name} label={field.label} rules={rules}>
            <TextArea rows={3} placeholder={field.placeholder} />
          </Form.Item>
        </Col>
      );
    }

    if (field.type === "number") {
      return (
        <Col xs={24} md={12} key={field.name}>
          <Form.Item name={field.name} label={field.label} rules={rules}>
            <InputNumber style={{ width: "100%" }} min={0} placeholder={field.placeholder} />
          </Form.Item>
        </Col>
      );
    }

    if (field.type === "select") {
      const relationOptions = field.relation
        ? (relationRows[field.relation.endpoint] || []).map((item) => ({
            value: item[field.relation!.valueField],
            label: `${item[field.relation!.labelField] || ""}${
              field.relation!.fallbackLabelField &&
              item[field.relation!.fallbackLabelField]
                ? ` (${item[field.relation!.fallbackLabelField]})`
                : ""
            }`,
          }))
        : field.options;

      return (
        <Col xs={24} md={12} key={field.name}>
          <Form.Item name={field.name} label={field.label} rules={rules}>
            <Select
              allowClear
              showSearch
              optionFilterProp="label"
              options={relationOptions as any}
              placeholder={field.placeholder || `Chọn ${field.label.toLowerCase()}`}
            />
          </Form.Item>
        </Col>
      );
    }

    if (field.type === "switch") {
      return (
        <Col xs={24} md={12} key={field.name}>
          <Form.Item name={field.name} label={field.label} valuePropName="checked">
            <Switch />
          </Form.Item>
        </Col>
      );
    }

    return (
      <Col xs={24} md={12} key={field.name}>
        <Form.Item name={field.name} label={field.label} rules={rules}>
          <Input placeholder={field.placeholder} />
        </Form.Item>
      </Col>
    );
  };

  return (
    <div
      className="payroll-config-page"
      style={{ minHeight: "100vh", padding: 24, background: colors.bg }}
    >
      {contextHolder}
      <style>{`
        .payroll-config-page .ant-card {
          border-radius: 24px !important;
          box-shadow: ${isDark ? "0 18px 45px rgba(0,0,0,0.22)" : "0 16px 40px rgba(15,23,42,0.07)"};
        }

        .payroll-config-page .ant-tabs-nav {
          margin-bottom: 18px;
        }

        .payroll-config-page .ant-tabs-tab {
          padding: 11px 16px;
          border-radius: 16px;
          transition: all 0.2s ease;
        }

        .payroll-config-page .ant-tabs-tab-active {
          background: ${isDark ? "rgba(37,99,235,0.18)" : "rgba(37,99,235,0.08)"};
        }

        .payroll-config-page .ant-input-affix-wrapper,
        .payroll-config-page .ant-select-selector,
        .payroll-config-page .ant-input-number {
          border-radius: 14px !important;
        }

        .payroll-config-page .ant-table-wrapper {
          border: 1px solid ${colors.border};
          border-radius: 20px;
          overflow: hidden;
        }

        .payroll-config-page .ant-table-thead > tr > th {
          background: ${isDark ? "#111827" : "#f8fafc"} !important;
          color: ${isDark ? "#cbd5e1" : "#334155"} !important;
          font-weight: 700;
        }

        .payroll-config-page .config-row-inactive > td {
          background: ${isDark ? "rgba(148,163,184,0.06)" : "#f8fafc"} !important;
          color: ${isDark ? "#94a3b8" : "#64748b"};
        }
      `}</style>

      <Card
        style={{
          marginBottom: 20,
          background: isDark
            ? "linear-gradient(135deg,#0f172a 0%,#111827 100%)"
            : "linear-gradient(135deg,#ffffff 0%,#f8fafc 100%)",
          borderColor: colors.border,
          borderRadius: 24,
          overflow: "hidden",
        }}
      >
        <Row align="middle" justify="space-between" gutter={[16, 16]}>
          <Col>
            <Space size={16}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 18,
                  display: "grid",
                  placeItems: "center",
                  background: "linear-gradient(135deg,#2563eb,#4f46e5)",
                  color: "#fff",
                  fontSize: 24,
                }}
              >
                <SettingOutlined />
              </div>
              <Space direction="vertical" size={0}>
                <Title level={3} style={{ margin: 0, color: colors.text }}>
                  {pageTitle}
                </Title>
                <Text style={{ color: colors.sub }}>
                  {pageDescription}
                </Text>
              </Space>
            </Space>
          </Col>
          <Col>
            <Space>
              <Button
                icon={<ReloadOutlined />}
                onClick={() => fetchData(config)}
                style={{ height: 44, borderRadius: 16, fontWeight: 600, paddingInline: 18 }}
              >
                Tải lại
              </Button>
              {availableConfigs.length > 1 ? (
                <Dropdown
                  menu={{
                    items: availableConfigs.map((item) => ({
                      key: item.key,
                      label: `Thêm ${item.title.toLowerCase()}`,
                    })),
                    onClick: ({ key }) => openCreateByKey(String(key)),
                  }}
                >
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    style={{ height: 44, borderRadius: 16, fontWeight: 700, paddingInline: 20 }}
                  >
                    Thêm mới <DownOutlined />
                  </Button>
                </Dropdown>
              ) : (
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={openCreate}
                  style={{ height: 44, borderRadius: 16, fontWeight: 700, paddingInline: 20 }}
                >
                  Thêm mới
                </Button>
              )}
            </Space>
          </Col>
        </Row>
      </Card>

      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        <Col xs={24} md={8}>
          <Card
            style={{
              background: colors.card,
              borderColor: colors.border,
              borderRadius: 24,
            }}
          >
            <Statistic title="Tổng cấu hình" value={data.length} prefix={<FileProtectOutlined />} />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card
            style={{
              background: colors.card,
              borderColor: colors.border,
              borderRadius: 24,
            }}
          >
            <Statistic
              title="Đang áp dụng"
              value={activeCount}
              prefix={<GiftOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card
            style={{
              background: colors.card,
              borderColor: colors.border,
              borderRadius: 24,
            }}
          >
            <Statistic title="Tạm ngưng" value={inactiveCount} prefix={<CalendarOutlined />} />
          </Card>
        </Col>
      </Row>

      <Card
        style={{
          background: colors.card,
          borderColor: colors.border,
          borderRadius: 24,
        }}
      >
        <Tabs
          activeKey={activeKey}
          onChange={(key) => {
            setActiveKey(key);
            setSearch("");
          }}
          items={availableConfigs.map((item) => ({ key: item.key, label: item.title }))}
        />

        <Space style={{ width: "100%", justifyContent: "space-between", marginBottom: 16 }}>
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder={`Tìm kiếm ${config.title.toLowerCase()}`}
            value={timkiem}
            onChange={(event) => setSearch(event.target.value)}
            style={{ width: 340, height: 42 }}
          />
          <Text style={{ color: colors.sub }}>{filteredData.length} dòng</Text>
        </Space>

        <Table
          rowKey={(record) => record[config.idField]}
          loading={loading}
          columns={columns}
          dataSource={filteredData}
          size="middle"
          rowClassName={(record) =>
            record.trang_thai && !isActiveStatus(record.trang_thai)
              ? "config-row-inactive"
              : ""
          }
          scroll={{ x: 1100 }}
          pagination={{ pageSize: 8, showSizeChanger: true }}
        />
      </Card>

      <FormModalLayout
        open={open}
        setOpen={setOpen}
        isDark={isDark}
        title={editing ? `Cập nhật ${config.title}` : `Thêm ${config.title}`}
        subtitle="Form chỉ hiển thị các thông tin đúng với loại cấu hình đang chọn"
        onSubmit={handleSubmit}
        submitText={editing ? "Cập nhật" : "Thêm mới"}
        width={820}
      >
        <Form form={form} layout="vertical" initialValues={{ co_tinh_thue: true, huong_luong: true }}>
          <Row gutter={16}>{config.fields.map(renderField)}</Row>
        </Form>
      </FormModalLayout>
    </div>
  );
}

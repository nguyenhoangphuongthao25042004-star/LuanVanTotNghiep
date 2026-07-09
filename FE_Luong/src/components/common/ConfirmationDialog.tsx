import { Typography } from "antd";
import FormModalLayout from "./bocucmodalbieumau";

const { Paragraph } = Typography;

interface Props {
  open: boolean;
  setOpen: (v: boolean) => void;
  isDark: boolean;
  title: string;
  message: string;
  confirmText?: string;
  loading?: boolean;
  onConfirm: () => void;
}

// Thin wrapper around the existing FormModalLayout shell so every lifecycle
// confirmation (Generate/Submit/Publish/Lock/...) looks and behaves
// identically without introducing a second dialog primitive. Originated in
// the Evaluation module, promoted here so Attendance/Leave/Payroll reuse it.
export default function ConfirmationDialog({
  open,
  setOpen,
  isDark,
  title,
  message,
  confirmText = "Xác nhận",
  loading = false,
  onConfirm,
}: Props) {
  return (
    <FormModalLayout
      open={open}
      setOpen={setOpen}
      isDark={isDark}
      title={title}
      width={520}
      loading={loading}
      submitText={confirmText}
      onSubmit={onConfirm}
    >
      <Paragraph style={{ margin: 0, fontSize: 15 }}>{message}</Paragraph>
    </FormModalLayout>
  );
}

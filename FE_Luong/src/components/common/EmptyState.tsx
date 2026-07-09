import { Empty, Button } from "antd";
import type { ReactNode } from "react";

interface Props {
  message: string;
  description?: ReactNode;
  actionText?: string;
  onAction?: () => void;
}

// Standard "no data" placeholder so lists/tables never show a bare white
// table when empty — used across modules instead of each page rolling its own.
export default function EmptyState({ message, description, actionText, onAction }: Props) {
  return (
    <Empty
      description={
        <div>
          <div>{message}</div>
          {description && <div style={{ fontSize: 12.5, opacity: 0.7 }}>{description}</div>}
        </div>
      }
    >
      {actionText && onAction && (
        <Button type="primary" onClick={onAction}>
          {actionText}
        </Button>
      )}
    </Empty>
  );
}

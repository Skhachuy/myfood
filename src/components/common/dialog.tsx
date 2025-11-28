import React from "react";
import { Box, Text, Button, Modal } from "zmp-ui";

interface DialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  type?: "info" | "warning" | "error" | "success";
}

const Dialog: React.FC<DialogProps> = ({
  visible,
  title,
  message,
  confirmText = "Xác nhận",
  cancelText = "Huỷ",
  onConfirm,
  onCancel,
  type = "info",
}) => {
  const getIconColor = () => {
    switch (type) {
      case "warning":
        return "text-yellow-500";
      case "error":
        return "text-red-500";
      case "success":
        return "text-green-500";
      default:
        return "text-blue-500";
    }
  };

  return (
    <Modal visible={visible} onClose={onCancel}>
      <Box className="p-6 bg-white rounded-lg">
        <Text.Title size="large" className="mb-3 text-center">
          {title}
        </Text.Title>
        <Text size="small" className="text-gray-600 text-center mb-6">
          {message}
        </Text>
        <Box className="flex gap-3">
          <Button fullWidth variant="secondary" onClick={onCancel}>
            {cancelText}
          </Button>
          <Button fullWidth onClick={onConfirm}>
            {confirmText}
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default Dialog;

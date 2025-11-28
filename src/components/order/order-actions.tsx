import React, { useState } from "react";
import { Box, Text, Button, Input, Sheet } from "zmp-ui";
import { Order } from "@/types";
import { orderService } from "@/services/order.service";

interface OrderActionsProps {
  order: Order;
  onCancel: () => void;
  onRefund: () => void;
  onReorder: () => void;
}

const OrderActions: React.FC<OrderActionsProps> = ({
  order,
  onCancel,
  onRefund,
  onReorder,
}) => {
  const [showCancelSheet, setShowCancelSheet] = useState(false);
  const [showRefundSheet, setShowRefundSheet] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [refundReason, setRefundReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const canCancel = orderService.canCancelOrder(order);
  const canRefund = orderService.canRequestRefund(order);
  const canReorder = ["COMPLETED", "CANCELLED"].includes(order.orderStatus);

  const handleCancelOrder = async () => {
    if (!cancelReason.trim()) {
      return;
    }

    setSubmitting(true);
    try {
      const success = await orderService.cancelOrder(order.id, cancelReason);
      if (success) {
        setShowCancelSheet(false);
        onCancel();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestRefund = async () => {
    if (!refundReason.trim()) {
      return;
    }

    setSubmitting(true);
    try {
      const success = await orderService.requestRefund(order.id, refundReason);
      if (success) {
        setShowRefundSheet(false);
        onRefund();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const cancelReasons = [
    "Đặt nhầm món",
    "Thay đổi địa chỉ giao hàng",
    "Thay đổi phương thức thanh toán",
    "Tìm được giá rẻ hơn",
    "Không muốn đặt nữa",
    "Khác",
  ];

  const refundReasons = [
    "Món không đúng như mô tả",
    "Chất lượng không tốt",
    "Giao hàng quá chậm",
    "Món bị thiếu",
    "Không liên hệ được tài xế",
    "Khác",
  ];

  return (
    <Box className="space-y-2">
      {/* Cancel Order */}
      {canCancel && (
        <Button
          fullWidth
          variant="secondary"
          onClick={() => setShowCancelSheet(true)}
        >
          Hủy đơn hàng
        </Button>
      )}

      {/* Request Refund */}
      {canRefund && (
        <Button
          fullWidth
          variant="secondary"
          onClick={() => setShowRefundSheet(true)}
        >
          Yêu cầu hoàn tiền
        </Button>
      )}

      {/* Reorder */}
      {canReorder && (
        <Button fullWidth onClick={onReorder}>
          Đặt lại
        </Button>
      )}

      {/* Contact Support */}
      {order.orderStatus !== "CANCELLED" && (
        <Button fullWidth variant="tertiary">
          Liên hệ hỗ trợ
        </Button>
      )}

      {/* Cancel Sheet */}
      <Sheet
        visible={showCancelSheet}
        onClose={() => setShowCancelSheet(false)}
        autoHeight
        title="Hủy đơn hàng"
      >
        <Box className="p-4">
          {/* FIX: Thay Text.Title bằng Text */}
          <Text size="large" className="font-semibold mb-3">
            Vui lòng chọn lý do hủy đơn
          </Text>

          <Box className="space-y-2 mb-4">
            {cancelReasons.map((reason) => (
              <Box
                key={reason}
                className={`p-3 rounded-lg border-2 cursor-pointer transition-colors ${
                  cancelReason === reason
                    ? "border-blue-600 bg-blue-50"
                    : "border-gray-200 bg-white"
                }`}
                onClick={() => setCancelReason(reason)}
              >
                <Text size="small">{reason}</Text>
              </Box>
            ))}
          </Box>

          {cancelReason === "Khác" && (
            <Input.TextArea
              placeholder="Nhập lý do khác..."
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              rows={3}
              className="mb-4"
            />
          )}

          <Box className="flex gap-2">
            <Button
              fullWidth
              variant="secondary"
              onClick={() => setShowCancelSheet(false)}
            >
              Đóng
            </Button>
            <Button
              fullWidth
              onClick={handleCancelOrder}
              disabled={!cancelReason || submitting}
              loading={submitting}
            >
              Xác nhận hủy
            </Button>
          </Box>
        </Box>
      </Sheet>

      {/* Refund Sheet */}
      <Sheet
        visible={showRefundSheet}
        onClose={() => setShowRefundSheet(false)}
        autoHeight
        title="Yêu cầu hoàn tiền"
      >
        <Box className="p-4">
          {/* FIX: Thay Text.Title bằng Text */}
          <Text size="large" className="font-semibold mb-3">
            Vui lòng chọn lý do hoàn tiền
          </Text>

          <Box className="space-y-2 mb-4">
            {refundReasons.map((reason) => (
              <Box
                key={reason}
                className={`p-3 rounded-lg border-2 cursor-pointer transition-colors ${
                  refundReason === reason
                    ? "border-blue-600 bg-blue-50"
                    : "border-gray-200 bg-white"
                }`}
                onClick={() => setRefundReason(reason)}
              >
                <Text size="small">{reason}</Text>
              </Box>
            ))}
          </Box>

          {refundReason === "Khác" && (
            <Input.TextArea
              placeholder="Nhập lý do khác..."
              value={refundReason}
              onChange={(e) => setRefundReason(e.target.value)}
              rows={3}
              className="mb-4"
            />
          )}

          <Box className="flex gap-2">
            <Button
              fullWidth
              variant="secondary"
              onClick={() => setShowRefundSheet(false)}
            >
              Đóng
            </Button>
            <Button
              fullWidth
              onClick={handleRequestRefund}
              disabled={!refundReason || submitting}
              loading={submitting}
            >
              Gửi yêu cầu
            </Button>
          </Box>
        </Box>
      </Sheet>
    </Box>
  );
};

export default OrderActions;

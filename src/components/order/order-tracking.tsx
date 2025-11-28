import React from "react";
import { Box, Text, Icon } from "zmp-ui";
import { OrderStatus } from "@/types";

interface TimelineStep {
  status: OrderStatus;
  label: string;
  time?: string;
  active: boolean;
  completed: boolean;
}

interface OrderTrackingProps {
  currentStatus: OrderStatus;
  createdAt: string;
  confirmedAt?: string;
  shippingAt?: string;
  completedAt?: string;
  cancelledAt?: string;
}

const OrderTracking: React.FC<OrderTrackingProps> = ({
  currentStatus,
  createdAt,
  confirmedAt,
  shippingAt,
  completedAt,
  cancelledAt,
}) => {
  const isCancelled = currentStatus === "CANCELLED";
  const isRefunded =
    currentStatus === "REFUNDED" || currentStatus === "REFUND_REQUESTED";

  if (isCancelled || isRefunded) {
    return (
      <Box className="bg-red-50 rounded-lg p-4">
        <Box className="flex items-center">
          <Box className="w-10 h-10 rounded-full bg-red-500 flex items-center justify-center mr-3">
            <Icon icon="zi-close" size={24} className="text-white" />
          </Box>
          <Box className="flex-1">
            <Text size="small" className="font-semibold text-red-700">
              {isCancelled ? "Đơn hàng đã bị hủy" : "Yêu cầu hoàn tiền"}
            </Text>
            <Text size="xSmall" className="text-red-600">
              {cancelledAt || new Date().toLocaleString("vi-VN")}
            </Text>
          </Box>
        </Box>
      </Box>
    );
  }

  const statusOrder: OrderStatus[] = [
    "PENDING",
    "CONFIRMED",
    "PREPARING",
    "SHIPPING",
    "COMPLETED",
  ];
  const currentIndex = statusOrder.indexOf(currentStatus);

  const steps: TimelineStep[] = [
    {
      status: "PENDING",
      label: "Đơn hàng đã đặt",
      time: createdAt,
      active: currentIndex >= 0,
      completed: currentIndex > 0,
    },
    {
      status: "CONFIRMED",
      label: "Đã xác nhận",
      time: confirmedAt,
      active: currentIndex >= 1,
      completed: currentIndex > 1,
    },
    {
      status: "PREPARING",
      label: "Đang chuẩn bị",
      time: undefined,
      active: currentIndex >= 2,
      completed: currentIndex > 2,
    },
    {
      status: "SHIPPING",
      label: "Đang giao hàng",
      time: shippingAt,
      active: currentIndex >= 3,
      completed: currentIndex > 3,
    },
    {
      status: "COMPLETED",
      label: "Hoàn thành",
      time: completedAt,
      active: currentIndex >= 4,
      completed: currentIndex >= 4,
    },
  ];

  return (
    <Box className="bg-white rounded-lg p-4">
      <Text.Title size="small" className="mb-4">
        Trạng thái đơn hàng
      </Text.Title>

      <Box className="relative">
        {steps.map((step, index) => (
          <Box key={step.status} className="flex items-start mb-6 last:mb-0">
            {/* Timeline line */}
            {index < steps.length - 1 && (
              <Box
                className={`absolute left-4 top-10 w-0.5 h-10 ${
                  step.completed ? "bg-green-500" : "bg-gray-200"
                }`}
                style={{ marginTop: "-2px" }}
              />
            )}

            {/* Icon */}
            <Box className="relative z-10 mr-3">
              <Box
                className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  step.completed
                    ? "bg-green-500"
                    : step.active
                    ? "bg-blue-500"
                    : "bg-gray-200"
                }`}
              >
                {step.completed ? (
                  <Icon icon="zi-check" size={16} className="text-white" />
                ) : (
                  <Box
                    className={`w-3 h-3 rounded-full ${
                      step.active ? "bg-white" : "bg-gray-400"
                    }`}
                  />
                )}
              </Box>
            </Box>

            {/* Content */}
            <Box className="flex-1">
              <Text
                size="small"
                className={`font-medium ${
                  step.active ? "text-gray-900" : "text-gray-400"
                }`}
              >
                {step.label}
              </Text>
              {step.time && (
                <Text size="xSmall" className="text-gray-500 mt-0.5">
                  {new Date(step.time).toLocaleString("vi-VN", {
                    hour: "2-digit",
                    minute: "2-digit",
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                  })}
                </Text>
              )}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default OrderTracking;

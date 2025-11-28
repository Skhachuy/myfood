import React from "react";
import { Box, Text, Icon } from "zmp-ui";
import { Order } from "@/types";
import { orderService } from "@/services/order.service";
import { formatCurrency } from "@/utils/format";

interface OrderCardProps {
  order: Order;
  onClick: (order: Order) => void;
}

const OrderCard: React.FC<OrderCardProps> = ({ order, onClick }) => {
  const statusInfo = orderService.getOrderStatusInfo(order.orderStatus);

  return (
    <Box
      className="bg-white rounded-lg overflow-hidden shadow-sm mb-3 cursor-pointer active:opacity-80"
      onClick={() => onClick(order)}
    >
      {/* Header with status */}
      <Box
        className={`${statusInfo.bgColor} px-4 py-3 flex items-center justify-between`}
      >
        <Box className="flex items-center">
          <Icon
            icon={statusInfo.icon}
            size={20}
            className={`${statusInfo.color} mr-2`}
          />
          <Text size="small" className={`${statusInfo.color} font-semibold`}>
            {statusInfo.label}
          </Text>
        </Box>
        <Text size="xSmall" className="text-gray-600">
          {new Date(order.createdAt).toLocaleDateString("vi-VN")}
        </Text>
      </Box>

      {/* Content */}
      <Box className="px-4 py-3">
        {/* Order code & store */}
        <Box className="flex items-start justify-between mb-2">
          <Box className="flex-1">
            <Text size="small" className="text-gray-500 mb-1">
              Mã đơn:{" "}
              <span className="font-semibold text-gray-800">{order.code}</span>
            </Text>
          </Box>
          <Icon icon="zi-chevron-right" size={20} className="text-gray-400" />
        </Box>

        {/* Delivery method */}
        <Box className="flex items-center mb-2">
          <Icon
            icon={
              order.deliveryMethod === "DELIVERY"
                ? "zi-call-forwarding"
                : "zi-location"
            }
            size={16}
            className="text-gray-400 mr-2"
          />
          <Text size="xSmall" className="text-gray-600">
            {order.deliveryMethod === "DELIVERY" ? "Giao tận nơi" : "Tự lấy"}
          </Text>
        </Box>

        {/* Payment info */}
        <Box className="flex items-center justify-between pt-3 border-t border-gray-100">
          <Box className="flex items-center">
            <Icon icon="zi-invoice" size={16} className="text-gray-400 mr-2" />
            <Text size="xSmall" className="text-gray-600">
              {order.paymentMethod === "COD" ? "Tiền mặt" : "ZaloPay"}
            </Text>
            <Box
              className={`ml-2 px-2 py-0.5 rounded text-xs ${
                order.paymentStatus === "PAID"
                  ? "bg-green-100 text-green-700"
                  : order.paymentStatus === "FAILED"
                  ? "bg-red-100 text-red-700"
                  : "bg-yellow-100 text-yellow-700"
              }`}
            >
              {order.paymentStatus === "PAID"
                ? "Đã thanh toán"
                : order.paymentStatus === "FAILED"
                ? "Thất bại"
                : "Chưa thanh toán"}
            </Box>
          </Box>

          <Text size="small" className="font-bold text-blue-600">
            {formatCurrency(order.totalAmount)}
          </Text>
        </Box>
      </Box>
    </Box>
  );
};

export default OrderCard;

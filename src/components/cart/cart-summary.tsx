import React from "react";
import { Box, Text, Icon } from "zmp-ui";
import { formatCurrency } from "@/utils/format";

interface CartSummaryProps {
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  voucherCode?: string;
  onRemoveVoucher?: () => void;
}

const CartSummary: React.FC<CartSummaryProps> = ({
  subtotal,
  discount,
  shippingFee,
  total,
  voucherCode,
  onRemoveVoucher,
}) => {
  return (
    <Box className="bg-white rounded-lg p-4">
      <Text.Title size="small" className="mb-3">
        Chi tiết thanh toán
      </Text.Title>

      {/* Subtotal */}
      <Box className="flex items-center justify-between mb-2">
        <Text size="small" className="text-gray-600">
          Tạm tính
        </Text>
        <Text size="small" className="font-medium">
          {formatCurrency(subtotal)}
        </Text>
      </Box>

      {/* Discount */}
      {discount > 0 && (
        <Box className="flex items-center justify-between mb-2">
          <Box className="flex items-center">
            <Text size="small" className="text-gray-600">
              Giảm giá
            </Text>
            {voucherCode && (
              <Box className="flex items-center ml-2 px-2 py-0.5 bg-primary/10 rounded">
                <Text size="xSmall" className="text-primary font-medium mr-1">
                  {voucherCode}
                </Text>
                {onRemoveVoucher && (
                  <Icon
                    icon="zi-close"
                    size={12}
                    className="text-primary cursor-pointer"
                    onClick={onRemoveVoucher}
                  />
                )}
              </Box>
            )}
          </Box>
          <Text size="small" className="font-medium text-green-600">
            -{formatCurrency(discount)}
          </Text>
        </Box>
      )}

      {/* Shipping Fee */}
      <Box className="flex items-center justify-between mb-3 pb-3 border-b border-gray-100">
        <Text size="small" className="text-gray-600">
          Phí giao hàng
        </Text>
        <Text size="small" className="font-medium">
          {shippingFee > 0 ? formatCurrency(shippingFee) : "Miễn phí"}
        </Text>
      </Box>

      {/* Total */}
      <Box className="flex items-center justify-between">
        <Text size="large" className="font-semibold">
          Tổng cộng
        </Text>
        <Text size="large" className="font-bold text-primary">
          {formatCurrency(total)}
        </Text>
      </Box>
    </Box>
  );
};

export default CartSummary;

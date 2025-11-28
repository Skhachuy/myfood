import React from "react";
import { Box, Text, Icon } from "zmp-ui";
import { CartItem as CartItemType, Product } from "@/types";
import { formatCurrency } from "@/utils/format";

interface CartItemProps {
  item: CartItemType;
  product?: Product;
  variantName?: string;
  onUpdateQuantity: (itemId: number, quantity: number) => void;
  onRemove: (itemId: number) => void;
}

const CartItem: React.FC<CartItemProps> = ({
  item,
  product,
  variantName,
  onUpdateQuantity,
  onRemove,
}) => {
  const handleDecrease = () => {
    if (item.quantity > 1) {
      onUpdateQuantity(item.id, item.quantity - 1);
    }
  };

  const handleIncrease = () => {
    onUpdateQuantity(item.id, item.quantity + 1);
  };

  const lineTotal = item.unitPrice * item.quantity;

  return (
    <Box className="flex bg-white rounded-lg p-3 mb-3 border border-gray-100">
      {/* Image */}
      <Box className="w-20 h-20 bg-gray-200 rounded-lg flex-shrink-0 mr-3">
        {product?.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover rounded-lg"
          />
        ) : (
          <Box className="w-full h-full flex items-center justify-center">
            <Icon icon="zi-food" size={32} className="text-gray-400" />
          </Box>
        )}
      </Box>

      {/* Content */}
      <Box className="flex-1">
        <Box className="flex items-start justify-between mb-2">
          <Box className="flex-1">
            <Text.Title size="small" className="line-clamp-1 mb-1">
              {product?.name || "Sản phẩm"}
            </Text.Title>
            {variantName && (
              <Text size="xSmall" className="text-gray-500">
                {variantName}
              </Text>
            )}
          </Box>
          <Icon
            icon="zi-close"
            size={20}
            className="text-gray-400 cursor-pointer ml-2"
            onClick={() => onRemove(item.id)}
          />
        </Box>

        {/* Addons */}
        {item.addonsJson && item.addonsJson.length > 0 && (
          <Box className="mb-2">
            {item.addonsJson.map((addon, idx) => (
              <Text key={idx} size="xSmall" className="text-gray-600">
                + {addon.addonName}
                {addon.priceDelta > 0 &&
                  ` (+${formatCurrency(addon.priceDelta)})`}
              </Text>
            ))}
          </Box>
        )}

        {/* Note */}
        {item.note && (
          <Text size="xSmall" className="text-gray-500 italic mb-2">
            Ghi chú: {item.note}
          </Text>
        )}

        {/* Price & Quantity */}
        <Box className="flex items-center justify-between">
          <Text size="small" className="font-semibold text-primary">
            {formatCurrency(lineTotal)}
          </Text>

          {/* Quantity selector */}
          <Box className="flex items-center space-x-2">
            <Box
              className={`w-7 h-7 rounded-full flex items-center justify-center border cursor-pointer ${
                item.quantity <= 1
                  ? "border-gray-200 bg-gray-100"
                  : "border-primary bg-white active:bg-primary/10"
              }`}
              onClick={handleDecrease}
            >
              <Icon
                icon="zi-minus"
                size={14}
                className={
                  item.quantity <= 1 ? "text-gray-400" : "text-primary"
                }
              />
            </Box>

            <Text size="small" className="font-medium min-w-[24px] text-center">
              {item.quantity}
            </Text>

            <Box
              className="w-7 h-7 rounded-full flex items-center justify-center border border-primary bg-white cursor-pointer active:bg-primary/10"
              onClick={handleIncrease}
            >
              <Icon icon="zi-plus" size={14} className="text-primary" />
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default CartItem;

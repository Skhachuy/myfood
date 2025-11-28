import React from "react";
import { Box, Text, Icon } from "zmp-ui";
import { Product } from "@/types";
import { formatCurrency } from "@/utils/format";

interface ProductCardProps {
  product: Product;
  onClick: (product: Product) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onClick }) => {
  return (
    <Box
      className="flex bg-white rounded-lg overflow-hidden mb-3 cursor-pointer active:opacity-80 border border-gray-100"
      onClick={() => onClick(product)}
    >
      {/* Image */}
      <Box className="relative w-24 h-24 bg-gray-200 flex-shrink-0">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <Box className="w-full h-full flex items-center justify-center">
            <Icon icon="zi-food" size={32} className="text-gray-400" />
          </Box>
        )}
        {!product.isAvailable && (
          <Box className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <Text size="xSmall" className="text-white font-medium">
              Hết hàng
            </Text>
          </Box>
        )}
      </Box>

      {/* Content */}
      <Box className="flex-1 p-3 flex flex-col justify-between">
        <Box>
          <Text.Title size="small" className="line-clamp-2 mb-1">
            {product.name}
          </Text.Title>
          {product.description && (
            <Text size="xSmall" className="text-gray-500 line-clamp-1">
              {product.description}
            </Text>
          )}
        </Box>

        <Box className="flex items-center justify-between mt-2">
          <Text size="small" className="font-semibold text-primary">
            {formatCurrency(product.basePrice)}
          </Text>
          <Box className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
            <Icon icon="zi-plus" size={16} className="text-white" />
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default ProductCard;

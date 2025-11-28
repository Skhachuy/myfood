import React, { useState } from "react";
import { Box, Text, Icon } from "zmp-ui";
import { ProductVariant, ProductAddon } from "@/types";
import { formatCurrency } from "@/utils/format";

interface ProductOptionsProps {
  variants: ProductVariant[];
  addons: ProductAddon[];
  selectedVariantId?: number;
  selectedAddonIds: number[];
  onVariantChange: (variantId: number) => void;
  onAddonToggle: (addonId: number) => void;
}

const ProductOptions: React.FC<ProductOptionsProps> = ({
  variants,
  addons,
  selectedVariantId,
  selectedAddonIds,
  onVariantChange,
  onAddonToggle,
}) => {
  return (
    <Box>
      {/* Variants (Size) */}
      {variants.length > 0 && (
        <Box className="mb-6">
          <Text.Title size="small" className="mb-3">
            Chọn size
          </Text.Title>
          <Box className="flex flex-wrap gap-2">
            {variants.map((variant) => {
              const isSelected = selectedVariantId === variant.id;
              return (
                <Box
                  key={variant.id}
                  className={`flex-1 min-w-[100px] px-4 py-3 rounded-lg border-2 cursor-pointer transition-all ${
                    isSelected
                      ? "border-primary bg-primary/10"
                      : "border-gray-200 bg-white"
                  }`}
                  onClick={() => onVariantChange(variant.id)}
                >
                  <Text
                    size="small"
                    className={`font-medium ${
                      isSelected ? "text-primary" : "text-gray-700"
                    }`}
                  >
                    {variant.variantName}
                  </Text>
                  <Text size="xSmall" className="text-gray-600 mt-1">
                    {formatCurrency(variant.price)}
                  </Text>
                  {variant.isDefault && !isSelected && (
                    <Text size="xxSmall" className="text-gray-400 mt-0.5">
                      Mặc định
                    </Text>
                  )}
                </Box>
              );
            })}
          </Box>
        </Box>
      )}

      {/* Addons (Toppings) */}
      {addons.length > 0 && (
        <Box className="mb-6">
          <Text.Title size="small" className="mb-3">
            Tuỳ chọn thêm
          </Text.Title>
          <Box className="space-y-2">
            {addons.map((addon) => {
              const isSelected = selectedAddonIds.includes(addon.id);
              return (
                <Box
                  key={addon.id}
                  className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all ${
                    isSelected
                      ? "border-primary bg-primary/5"
                      : "border-gray-200 bg-white"
                  }`}
                  onClick={() => onAddonToggle(addon.id)}
                >
                  <Box className="flex items-center flex-1">
                    <Box
                      className={`w-5 h-5 rounded border-2 flex items-center justify-center mr-3 ${
                        isSelected
                          ? "border-primary bg-primary"
                          : "border-gray-300 bg-white"
                      }`}
                    >
                      {isSelected && (
                        <Icon
                          icon="zi-check"
                          size={14}
                          className="text-white"
                        />
                      )}
                    </Box>
                    <Box className="flex-1">
                      <Text size="small" className="text-gray-800">
                        {addon.addonName}
                      </Text>
                    </Box>
                  </Box>
                  <Text
                    size="small"
                    className={`font-medium ${
                      addon.priceDelta > 0 ? "text-primary" : "text-gray-500"
                    }`}
                  >
                    {addon.priceDelta > 0
                      ? `+${formatCurrency(addon.priceDelta)}`
                      : "Miễn phí"}
                  </Text>
                </Box>
              );
            })}
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default ProductOptions;

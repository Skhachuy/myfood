import React from "react";
import { Box, Text, Icon } from "zmp-ui";
import { Voucher, VoucherDiscountType } from "@/types";
import { formatCurrency } from "@/utils/format";
import { voucherService } from "@/services/voucher.service";

interface VoucherCardProps {
  voucher: Voucher;
  selected?: boolean;
  onSelect?: (voucher: Voucher) => void;
  onCopy?: (code: string) => void;
  showCopyButton?: boolean;
}

const VoucherCard: React.FC<VoucherCardProps> = ({
  voucher,
  selected = false,
  onSelect,
  onCopy,
  showCopyButton = false,
}) => {
  const getDiscountText = () => {
    if (voucher.discountType === VoucherDiscountType.PERCENT) {
      return `Giảm ${voucher.discountValue}%`;
    } else if (voucher.discountType === VoucherDiscountType.FIXED) {
      return `Giảm ${formatCurrency(voucher.discountValue)}`;
    } else if (voucher.discountType === VoucherDiscountType.FREESHIP) {
      return `Miễn phí ship`;
    }
    return "";
  };

  const getConditionText = () => {
    const parts: string[] = [];

    if (voucher.minOrderTotal) {
      parts.push(`Đơn tối thiểu ${formatCurrency(voucher.minOrderTotal)}`);
    }

    if (
      voucher.discountType === VoucherDiscountType.PERCENT &&
      voucher.maxDiscount
    ) {
      parts.push(`Giảm tối đa ${formatCurrency(voucher.maxDiscount)}`);
    }

    if (voucher.discountType === VoucherDiscountType.FREESHIP) {
      parts.push(`Tối đa ${formatCurrency(voucher.discountValue)}`);
    }

    return parts.join(" • ");
  };

  const getExpiryText = () => {
    const endDate = new Date(voucher.endAt);
    const now = new Date();
    const daysLeft = Math.ceil(
      (endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysLeft < 0) {
      return "Đã hết hạn";
    } else if (daysLeft === 0) {
      return "Hết hạn hôm nay";
    } else if (daysLeft <= 3) {
      return `Còn ${daysLeft} ngày`;
    } else {
      return `HSD: ${endDate.toLocaleDateString("vi-VN")}`;
    }
  };

  const getBackgroundGradient = () => {
    if (voucher.discountType === VoucherDiscountType.FREESHIP) {
      return "from-blue-500 to-cyan-500";
    } else if (voucher.discountType === VoucherDiscountType.PERCENT) {
      return "from-purple-500 to-pink-500";
    } else {
      return "from-orange-500 to-red-500";
    }
  };

  const handleClick = () => {
    if (onSelect) {
      onSelect(voucher);
    }
  };

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onCopy) {
      onCopy(voucher.code);
    }
  };

  return (
    <Box
      className={`relative overflow-hidden rounded-lg cursor-pointer transition-all ${
        selected ? "ring-2 ring-blue-600 shadow-lg" : "shadow-sm"
      }`}
      onClick={handleClick}
    >
      {/* Background gradient */}
      <Box
        className={`absolute inset-0 bg-gradient-to-r ${getBackgroundGradient()} opacity-90`}
      />

      {/* Decorative circles */}
      <Box className="absolute -right-4 -top-4 w-24 h-24 bg-white opacity-10 rounded-full" />
      <Box className="absolute -left-4 -bottom-4 w-32 h-32 bg-white opacity-10 rounded-full" />

      {/* Content */}
      <Box className="relative p-4">
        <Box className="flex items-start justify-between mb-2">
          <Box className="flex-1">
            <Box className="flex items-center mb-2">
              <Icon
                icon={voucherService.getVoucherTypeIcon(voucher.discountType)}
                size={24}
                className="text-white mr-2"
              />
              <Text size="xLarge" className="font-bold text-white">
                {getDiscountText()}
              </Text>
            </Box>

            {/* Code */}
            <Box className="inline-flex items-center px-3 py-1 bg-white/20 rounded-full backdrop-blur-sm mb-2">
              <Text size="small" className="font-mono font-semibold text-white">
                {voucher.code}
              </Text>
            </Box>
          </Box>

          {/* Scope badge */}
          {voucher.scope === "GLOBAL" && (
            <Box className="px-2 py-1 bg-yellow-400 rounded text-xs font-semibold text-gray-800">
              Toàn bộ
            </Box>
          )}
        </Box>

        {/* Conditions */}
        {getConditionText() && (
          <Text size="xSmall" className="text-white/90 mb-2">
            {getConditionText()}
          </Text>
        )}

        {/* Footer */}
        <Box className="flex items-center justify-between">
          <Text size="xSmall" className="text-white/80">
            {getExpiryText()}
          </Text>

          {showCopyButton ? (
            <Box
              className="px-3 py-1 bg-white rounded-full flex items-center cursor-pointer active:scale-95 transition-transform"
              onClick={handleCopy}
            >
              <Icon icon="zi-copy" size={14} className="text-gray-700 mr-1" />
              <Text size="xSmall" className="font-semibold text-gray-700">
                Sao chép
              </Text>
            </Box>
          ) : (
            selected && (
              <Icon
                icon="zi-check-circle-solid"
                size={24}
                className="text-white"
              />
            )
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default VoucherCard;

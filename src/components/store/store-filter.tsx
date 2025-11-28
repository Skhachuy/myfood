import React from 'react';
import { Box, Text, Icon, Button, Sheet } from 'zmp-ui';
import { StoreType, StoreFilterParams } from '@/types';
import { PRICE_LEVELS } from '@/utils/constants';

interface StoreFilterProps {
  visible: boolean;
  onClose: () => void;
  filters: StoreFilterParams;
  onApply: (filters: StoreFilterParams) => void;
}

const StoreFilter: React.FC<StoreFilterProps> = ({
  visible,
  onClose,
  filters,
  onApply,
}) => {
  const [localFilters, setLocalFilters] = React.useState<StoreFilterParams>(filters);

  const handleApply = () => {
    onApply(localFilters);
    onClose();
  };

  const handleReset = () => {
    const resetFilters: StoreFilterParams = {};
    setLocalFilters(resetFilters);
    onApply(resetFilters);
    onClose();
  };

  return (
    <Sheet visible={visible} onClose={onClose} autoHeight>
      <Box className="p-4">
        <Text.Title className="mb-4">Bộ lọc</Text.Title>

        {/* Price Level */}
        <Box className="mb-4">
          <Text size="small" className="font-semibold mb-2">
            Mức giá
          </Text>
          <Box className="flex flex-wrap gap-2">
            {PRICE_LEVELS.map((level) => (
              <Box
                key={level.value}
                className={`px-4 py-2 rounded-lg cursor-pointer border ${
                  localFilters.priceLevel === level.value
                    ? 'border-primary bg-primary text-white'
                    : 'border-gray-300 bg-white text-gray-700'
                }`}
                onClick={() =>
                  setLocalFilters({
                    ...localFilters,
                    priceLevel:
                      localFilters.priceLevel === level.value
                        ? undefined
                        : level.value,
                  })
                }
              >
                <Text size="small">{level.label}</Text>
              </Box>
            ))}
          </Box>
        </Box>

        {/* Rating */}
        <Box className="mb-4">
          <Text size="small" className="font-semibold mb-2">
            Đánh giá tối thiểu
          </Text>
          <Box className="flex gap-2">
            {[3, 4, 5].map((rating) => (
              <Box
                key={rating}
                className={`flex items-center px-4 py-2 rounded-lg cursor-pointer border ${
                  localFilters.minRating === rating
                    ? 'border-primary bg-primary text-white'
                    : 'border-gray-300 bg-white text-gray-700'
                }`}
                onClick={() =>
                  setLocalFilters({
                    ...localFilters,
                    minRating:
                      localFilters.minRating === rating ? undefined : rating,
                  })
                }
              >
                <Icon icon="zi-star-solid" size={16} className="mr-1" />
                <Text size="small">{rating}+</Text>
              </Box>
            ))}
          </Box>
        </Box>

        {/* Only Open */}
        <Box className="mb-6">
          <Box
            className="flex items-center justify-between cursor-pointer"
            onClick={() =>
              setLocalFilters({
                ...localFilters,
                isOpen: !localFilters.isOpen,
              })
            }
          >
            <Text size="small" className="font-semibold">
              Chỉ hiển thị cửa hàng đang mở
            </Text>
            <Box
              className={`w-12 h-6 rounded-full flex items-center px-1 transition-colors ${
                localFilters.isOpen ? 'bg-primary' : 'bg-gray-300'
              }`}
            >
              <Box
                className={`w-4 h-4 rounded-full bg-white transition-transform ${
                  localFilters.isOpen ? 'translate-x-6' : ''
                }`}
              />
            </Box>
          </Box>
        </Box>

        {/* Actions */}
        <Box className="flex gap-2">
          <Button
            variant="secondary"
            fullWidth
            onClick={handleReset}
          >
            Đặt lại
          </Button>
          <Button
            variant="primary"
            fullWidth
            onClick={handleApply}
          >
            Áp dụng
          </Button>
        </Box>
      </Box>
    </Sheet>
  );
};

export default StoreFilter;
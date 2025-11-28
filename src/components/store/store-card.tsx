import React from 'react';
import { Box, Text, Icon } from 'zmp-ui';
import { Store } from '@/types';
import { formatCurrency, formatDistance, formatRating, getPriceLevelSymbol } from '@/utils/format';

interface StoreCardProps {
  store: Store;
  onClick: (store: Store) => void;
}

const StoreCard: React.FC<StoreCardProps> = ({ store, onClick }) => {
  return (
    <Box
      className="bg-white rounded-lg overflow-hidden shadow-sm mb-3 cursor-pointer active:opacity-80"
      onClick={() => onClick(store)}
    >
      {/* Image */}
      <Box className="relative h-40 bg-gray-200">
        {store.coverUrl ? (
          <img
            src={store.coverUrl}
            alt={store.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <Box className="w-full h-full flex items-center justify-center">
            <Icon icon="zi-restaurant" size={48} className="text-gray-400" />
          </Box>
        )}
        
        {/* Status badge */}
        <Box
          className={`absolute top-2 right-2 px-2 py-1 rounded ${
            store.isOpen ? 'bg-green-500' : 'bg-gray-500'
          } text-white text-xs`}
        >
          {store.isOpen ? 'Đang mở' : 'Đã đóng'}
        </Box>
      </Box>

      {/* Content */}
      <Box className="p-3">
        {/* Store name & logo */}
        <Box className="flex items-start mb-2">
          {store.logoUrl && (
            <img
              src={store.logoUrl}
              alt=""
              className="w-10 h-10 rounded-full mr-2 object-cover"
            />
          )}
          <Box className="flex-1">
            <Text.Title size="small" className="line-clamp-1 mb-1">
              {store.name}
            </Text.Title>
            <Text size="xSmall" className="text-gray-500 line-clamp-1">
              {store.addressLine}
            </Text>
          </Box>
        </Box>

        {/* Info row */}
        <Box className="flex items-center justify-between text-xs text-gray-600">
          <Box className="flex items-center space-x-3">
            {/* Rating */}
            <Box className="flex items-center">
              <Icon icon="zi-star-solid" size={14} className="text-yellow-400 mr-1" />
              <Text size="xSmall">
                {formatRating(store.avgRating)} ({store.ratingCount})
              </Text>
            </Box>

            {/* Distance */}
            {store.distance !== undefined && (
              <Box className="flex items-center">
                <Icon icon="zi-location" size={14} className="text-gray-400 mr-1" />
                <Text size="xSmall">{formatDistance(store.distance)}</Text>
              </Box>
            )}

            {/* Price level */}
            <Text size="xSmall" className="text-green-600 font-semibold">
              {getPriceLevelSymbol(store.priceLevel)}
            </Text>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default StoreCard;
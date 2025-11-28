import React from "react";
import { Box, Text, Icon } from "zmp-ui";
import { Store } from "@/types";
import { formatRating, formatTime, getPriceLevelSymbol } from "@/utils/format";

interface StoreDetailHeaderProps {
  store: Store;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onBack: () => void;
}

const StoreDetailHeader: React.FC<StoreDetailHeaderProps> = ({
  store,
  isFavorite,
  onToggleFavorite,
  onBack,
}) => {
  return (
    <Box>
      {/* Cover Image with Back & Favorite */}
      <Box className="relative h-48 bg-gray-200">
        {store.coverUrl ? (
          <img
            src={store.coverUrl}
            alt={store.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <Box className="w-full h-full flex items-center justify-center">
            <Icon icon="zi-restaurant" size={64} className="text-gray-400" />
          </Box>
        )}

        {/* Back button */}
        <Box
          className="absolute top-4 left-4 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center cursor-pointer shadow-md"
          onClick={onBack}
        >
          <Icon icon="zi-chevron-left" size={24} />
        </Box>

        {/* Favorite button */}
        <Box
          className="absolute top-4 right-4 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center cursor-pointer shadow-md"
          onClick={onToggleFavorite}
        >
          <Icon
            icon={isFavorite ? "zi-heart-solid" : "zi-heart"}
            size={24}
            className={isFavorite ? "text-red-500" : "text-gray-700"}
          />
        </Box>

        {/* Status badge */}
        <Box
          className={`absolute bottom-4 right-4 px-3 py-1 rounded-full ${
            store.isOpen ? "bg-green-500" : "bg-gray-500"
          } text-white text-sm font-medium`}
        >
          {store.isOpen ? "Đang mở cửa" : "Đã đóng cửa"}
        </Box>
      </Box>

      {/* Store Info */}
      <Box className="bg-white px-4 py-4">
        {/* Store name & logo */}
        <Box className="flex items-start mb-3">
          {store.logoUrl && (
            <img
              src={store.logoUrl}
              alt=""
              className="w-16 h-16 rounded-lg mr-3 object-cover border border-gray-200"
            />
          )}
          <Box className="flex-1">
            <Text.Title size="large" className="mb-1">
              {store.name}
            </Text.Title>
            <Text size="small" className="text-gray-500 mb-2">
              {getPriceLevelSymbol(store.priceLevel)} • {store.storeType}
            </Text>
          </Box>
        </Box>

        {/* Stats row */}
        <Box className="flex items-center justify-between py-3 border-t border-gray-100">
          {/* Rating */}
          <Box className="flex items-center">
            <Icon
              icon="zi-star-solid"
              size={18}
              className="text-yellow-400 mr-1"
            />
            <Text size="small" className="font-medium mr-1">
              {formatRating(store.avgRating)}
            </Text>
            <Text size="xSmall" className="text-gray-500">
              ({store.ratingCount}+)
            </Text>
          </Box>

          {/* Distance */}
          {store.distance !== undefined && (
            <Box className="flex items-center">
              <Icon
                icon="zi-location"
                size={18}
                className="text-gray-400 mr-1"
              />
              <Text size="small" className="text-gray-600">
                {store.distance.toFixed(1)} km
              </Text>
            </Box>
          )}

          {/* Hours */}
          <Box className="flex items-center">
            <Icon icon="zi-clock-1" size={18} className="text-gray-400 mr-1" />
            <Text size="small" className="text-gray-600">
              {formatTime(store.openTime)} - {formatTime(store.closeTime)}
            </Text>
          </Box>
        </Box>

        {/* Address */}
        <Box className="flex items-start pt-3 border-t border-gray-100">
          <Icon
            icon="zi-location"
            size={18}
            className="text-gray-400 mr-2 mt-0.5"
          />
          <Box className="flex-1">
            <Text size="small" className="text-gray-700">
              {store.addressLine}
            </Text>
            {store.ward && (
              <Text size="xSmall" className="text-gray-500 mt-0.5">
                {store.ward}, {store.district}, {store.province}
              </Text>
            )}
          </Box>
        </Box>

        {/* Phone */}
        {store.phone && (
          <Box className="flex items-center pt-3 border-t border-gray-100 mt-3">
            <Icon icon="zi-call" size={18} className="text-gray-400 mr-2" />
            <Text size="small" className="text-gray-700">
              {store.phone}
            </Text>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default StoreDetailHeader;

import React from "react";
import { Box, Text } from "zmp-ui";
import { StoreType, StoreCategory } from "@/types";

interface CategoryTabsProps {
  categories: StoreCategory[];
  activeCategory: StoreType | "ALL";
  onCategoryChange: (category: StoreType | "ALL") => void;
}

// Map category type to emoji
const getCategoryEmoji = (type: StoreType): string => {
  const emojiMap: { [key: string]: string } = {
    CAFE: "☕",
    FASTFOOD: "🍔",
    RICE: "🍚",
    TEA: "🧋",
    OTHER: "🍽️",
  };
  return emojiMap[type] || "🍽️";
};

const CategoryTabs: React.FC<CategoryTabsProps> = ({
  categories,
  activeCategory,
  onCategoryChange,
}) => {
  return (
    <Box className="bg-white py-3 sticky top-0 z-10 shadow-sm">
      <Box className="flex overflow-x-auto hide-scrollbar px-4 gap-4">
        {categories.map((category) => {
          const isActive = activeCategory === category.type;

          return (
            <Box
              key={category.type}
              className={`flex flex-col items-center min-w-[60px] cursor-pointer transition-all ${
                isActive ? "opacity-100" : "opacity-60"
              }`}
              onClick={() => onCategoryChange(category.type)}
            >
              {/* Emoji/Image */}
              <Box
                className={`w-12 h-12 rounded-lg flex items-center justify-center mb-2 transition-all ${
                  isActive ? "bg-blue-600 shadow-md scale-110" : "bg-gray-100"
                }`}
              >
                <Text size="xLarge" className={isActive ? "" : "grayscale"}>
                  {getCategoryEmoji(category.type)}
                </Text>
              </Box>

              {/* Label */}
              <Text
                size="xSmall"
                className={`text-center whitespace-nowrap ${
                  isActive ? "text-blue-600 font-semibold" : "text-gray-600"
                }`}
              >
                {category.label}
              </Text>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

export default CategoryTabs;

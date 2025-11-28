import { StoreCategory, StoreType } from "@/types";
import { MOCK_BANNERS } from "@/mock/banners.mock";

export const APP_CONFIG = {
  API_BASE_URL: process.env.REACT_APP_API_URL || "http://localhost:3000/api",
  DEFAULT_PAGE_SIZE: 20,
  MAX_DISTANCE_KM: 10,
  CURRENCY: "đ",
  USE_MOCK_DATA: true,
};

// Update: Đổi icon thành emoji hoặc có thể dùng image URL
export const STORE_CATEGORIES: StoreCategory[] = [
  { type: StoreType.CAFE, label: "Cà phê", icon: "zi-coffee-cup" },
  { type: StoreType.FASTFOOD, label: "Đồ ăn nhanh", icon: "zi-burger" },
  { type: StoreType.RICE, label: "Cơm", icon: "zi-restaurant" },
  { type: StoreType.TEA, label: "Trà sữa", icon: "zi-drink" },
  { type: StoreType.OTHER, label: "Khác", icon: "zi-more-grid" },
];

export const PRICE_LEVELS = [
  { value: 1, label: "$", description: "Bình dân" },
  { value: 2, label: "$$", description: "Trung bình" },
  { value: 3, label: "$$$", description: "Cao cấp" },
  { value: 4, label: "$$$$", description: "Sang trọng" },
];

export const BANNER_DATA = [
  {
    id: 1,
    imageUrl:
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&h=300&fit=crop",
    title: "Giảm giá 50% cho đơn đầu tiên",
    link: "/vouchers",
  },
  {
    id: 2,
    imageUrl:
      "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&h=300&fit=crop",
    title: "Free ship cho đơn từ 99k",
    link: "/vouchers",
  },
  {
    id: 3,
    imageUrl:
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&h=300&fit=crop",
    title: "Combo tiết kiệm - Chỉ từ 49k",
    link: "/vouchers",
  },
];

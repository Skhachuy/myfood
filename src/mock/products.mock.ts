import { Product, ProductVariant, ProductAddon } from "@/types";

export const MOCK_PRODUCT_VARIANTS: ProductVariant[] = [
  // The Coffee House - Cà phê đen
  {
    id: 1,
    productId: 1,
    variantName: "Nhỏ",
    price: 25000,
    isDefault: false,
    sortOrder: 1,
  },
  {
    id: 2,
    productId: 1,
    variantName: "Vừa",
    price: 35000,
    isDefault: true,
    sortOrder: 2,
  },
  {
    id: 3,
    productId: 1,
    variantName: "Lớn",
    price: 45000,
    isDefault: false,
    sortOrder: 3,
  },

  // The Coffee House - Bạc xỉu
  {
    id: 4,
    productId: 2,
    variantName: "Nhỏ",
    price: 29000,
    isDefault: false,
    sortOrder: 1,
  },
  {
    id: 5,
    productId: 2,
    variantName: "Vừa",
    price: 39000,
    isDefault: true,
    sortOrder: 2,
  },
  {
    id: 6,
    productId: 2,
    variantName: "Lớn",
    price: 49000,
    isDefault: false,
    sortOrder: 3,
  },

  // Trà sữa - variants
  {
    id: 7,
    productId: 4,
    variantName: "M",
    price: 35000,
    isDefault: true,
    sortOrder: 1,
  },
  {
    id: 8,
    productId: 4,
    variantName: "L",
    price: 45000,
    isDefault: false,
    sortOrder: 2,
  },
];

export const MOCK_PRODUCT_ADDONS: ProductAddon[] = [
  // Cà phê đen
  {
    id: 1,
    productId: 1,
    addonName: "Shot Espresso",
    priceDelta: 10000,
    sortOrder: 1,
  },
  { id: 2, productId: 1, addonName: "Thêm đường", priceDelta: 0, sortOrder: 2 },
  { id: 3, productId: 1, addonName: "Thêm đá", priceDelta: 0, sortOrder: 3 },

  // Bạc xỉu
  {
    id: 4,
    productId: 2,
    addonName: "Thêm trân châu",
    priceDelta: 8000,
    sortOrder: 1,
  },
  {
    id: 5,
    productId: 2,
    addonName: "Thêm thạch",
    priceDelta: 8000,
    sortOrder: 2,
  },
  { id: 6, productId: 2, addonName: "Ít đường", priceDelta: 0, sortOrder: 3 },

  // Bánh mì
  {
    id: 7,
    productId: 3,
    addonName: "Thêm trứng",
    priceDelta: 5000,
    sortOrder: 1,
  },
  {
    id: 8,
    productId: 3,
    addonName: "Thêm chả",
    priceDelta: 10000,
    sortOrder: 2,
  },
  {
    id: 9,
    productId: 3,
    addonName: "Không rau răm",
    priceDelta: 0,
    sortOrder: 3,
  },

  // Trà sữa
  {
    id: 10,
    productId: 4,
    addonName: "Trân châu đen",
    priceDelta: 10000,
    sortOrder: 1,
  },
  {
    id: 11,
    productId: 4,
    addonName: "Trân châu trắng",
    priceDelta: 10000,
    sortOrder: 2,
  },
  {
    id: 12,
    productId: 4,
    addonName: "Thạch dừa",
    priceDelta: 8000,
    sortOrder: 3,
  },
  { id: 13, productId: 4, addonName: "50% đường", priceDelta: 0, sortOrder: 4 },
];

export const MOCK_PRODUCTS: Product[] = [
  // Store 1: The Coffee House
  {
    id: 1,
    storeId: 1,
    categoryId: 1,
    name: "Cà Phê Đen Đá",
    description: "Cà phê đen truyền thống, đậm đà hương vị Việt",
    basePrice: 35000,
    imageUrl:
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&h=400&fit=crop",
    isAvailable: true,
    sortOrder: 1,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: 2,
    storeId: 1,
    categoryId: 1,
    name: "Bạc Xỉu",
    description: "Cà phê sữa ngọt ngào, êm dịu",
    basePrice: 39000,
    imageUrl:
      "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&h=400&fit=crop",
    isAvailable: true,
    sortOrder: 2,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: 3,
    storeId: 1,
    categoryId: 2,
    name: "Bánh Mì Pate",
    description: "Bánh mì giòn thơm, nhân pate đậm đà",
    basePrice: 20000,
    imageUrl:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&h=400&fit=crop",
    isAvailable: true,
    sortOrder: 1,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: 4,
    storeId: 1,
    categoryId: 1,
    name: "Trà Sữa Trân Châu Đường Đen",
    description: "Trà sữa ngọt thơm, trân châu dai mềm",
    basePrice: 45000,
    imageUrl:
      "https://images.unsplash.com/photo-1525385133512-2f3bdd039054?w=400&h=400&fit=crop",
    isAvailable: true,
    sortOrder: 3,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: 5,
    storeId: 1,
    categoryId: 1,
    name: "Cappuccino",
    description: "Espresso hòa quyện cùng sữa bọt mịn màng",
    basePrice: 49000,
    imageUrl:
      "https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=400&h=400&fit=crop",
    isAvailable: true,
    sortOrder: 4,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: 6,
    storeId: 1,
    categoryId: 2,
    name: "Bánh Croissant Bơ",
    description: "Bánh croissant Pháp nhiều lớp, bơ thơm ngậy",
    basePrice: 35000,
    imageUrl:
      "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&h=400&fit=crop",
    isAvailable: true,
    sortOrder: 2,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },

  // Store 2: Highlands Coffee
  {
    id: 7,
    storeId: 2,
    categoryId: 3,
    name: "Phin Sữa Đá",
    description: "Cà phê phin truyền thống Highlands",
    basePrice: 39000,
    imageUrl:
      "https://images.unsplash.com/photo-1517487881594-2787fef5ebf7?w=400&h=400&fit=crop",
    isAvailable: true,
    sortOrder: 1,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: 8,
    storeId: 2,
    categoryId: 3,
    name: "Freeze Trà Xanh",
    description: "Thức uống đá xay trà xanh mát lạnh",
    basePrice: 49000,
    imageUrl:
      "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&h=400&fit=crop",
    isAvailable: true,
    sortOrder: 2,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
];

export const MOCK_PRODUCT_CATEGORIES = [
  { id: 1, storeId: 1, name: "Đồ uống", sortOrder: 1 },
  { id: 2, storeId: 1, name: "Đồ ăn", sortOrder: 2 },
  { id: 3, storeId: 2, name: "Cà phê", sortOrder: 1 },
  { id: 4, storeId: 2, name: "Freeze", sortOrder: 2 },
];

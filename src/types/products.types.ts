import { ProductVariant } from "./product-variants.types";
import { ProductAddon } from "./product-addons.types";

export interface Product {
  id: number;
  storeId: number;
  categoryId?: number;
  name: string;
  description?: string;
  basePrice: number;
  imageUrl?: string;
  isAvailable: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  // Relations (optional)
  variants?: ProductVariant[];
  addons?: ProductAddon[];
}

export interface ProductWithDetails extends Product {
  variants: ProductVariant[];
  addons: ProductAddon[];
}

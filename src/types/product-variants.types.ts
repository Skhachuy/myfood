export interface ProductVariant {
  id: number;
  productId: number;
  variantName: string;
  price: number;
  isDefault: boolean;
  sortOrder: number;
}

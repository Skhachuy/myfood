export interface CartItemAddon {
  addonId: number;
  addonName: string;
  priceDelta: number;
}

export interface CartItem {
  id: number;
  cartId: number;
  productId: number;
  variantId?: number;
  quantity: number;
  unitPrice: number;
  note?: string;
  addonsJson?: CartItemAddon[];
  createdAt: string;
}

export interface AddToCartPayload {
  productId: number;
  variantId?: number;
  quantity: number;
  unitPrice: number;
  note?: string;
  addons?: CartItemAddon[];
}

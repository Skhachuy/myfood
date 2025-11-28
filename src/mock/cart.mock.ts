import { Cart, CartItem } from "@/types";

export let MOCK_CART: Cart | null = null;
export let MOCK_CART_ITEMS: CartItem[] = [];

let nextCartItemId = 1;

export const createMockCart = (userId: number, storeId: number): Cart => {
  MOCK_CART = {
    id: 1,
    userId,
    storeId,
    deliveryMethod: "DELIVERY",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  return MOCK_CART;
};

export const addMockCartItem = (
  item: Omit<CartItem, "id" | "createdAt">
): CartItem => {
  // Check if item already exists (same product, variant, addons)
  const existingItem = MOCK_CART_ITEMS.find(
    (i) =>
      i.productId === item.productId &&
      i.variantId === item.variantId &&
      JSON.stringify(i.addonsJson) === JSON.stringify(item.addonsJson)
  );

  if (existingItem) {
    // Update quantity
    existingItem.quantity += item.quantity;
    return existingItem;
  }

  const newItem: CartItem = {
    ...item,
    id: nextCartItemId++,
    createdAt: new Date().toISOString(),
  };
  MOCK_CART_ITEMS.push(newItem);
  return newItem;
};

export const updateMockCartItem = (
  itemId: number,
  quantity: number
): CartItem | null => {
  const item = MOCK_CART_ITEMS.find((i) => i.id === itemId);
  if (item) {
    item.quantity = quantity;
    return item;
  }
  return null;
};

export const removeMockCartItem = (itemId: number): boolean => {
  const index = MOCK_CART_ITEMS.findIndex((i) => i.id === itemId);
  if (index > -1) {
    MOCK_CART_ITEMS.splice(index, 1);
    return true;
  }
  return false;
};

export const clearMockCart = () => {
  MOCK_CART_ITEMS = [];
};

export const getMockCartByStore = (
  userId: number,
  storeId: number
): { cart: Cart | null; items: CartItem[] } => {
  if (!MOCK_CART || MOCK_CART.storeId !== storeId) {
    return { cart: null, items: [] };
  }
  return { cart: MOCK_CART, items: MOCK_CART_ITEMS };
};

export const updateMockCartNote = (note: string) => {
  if (MOCK_CART) {
    MOCK_CART.note = note;
  }
};

export const updateMockCartVoucher = (voucherId: number | undefined) => {
  if (MOCK_CART) {
    MOCK_CART.voucherId = voucherId;
  }
};

export const updateMockCartAddress = (addressId: number | undefined) => {
  if (MOCK_CART) {
    MOCK_CART.addressId = addressId;
  }
};

export const updateMockCartDeliveryMethod = (method: "DELIVERY" | "PICKUP") => {
  if (MOCK_CART) {
    MOCK_CART.deliveryMethod = method;
  }
};

import { apiService } from "./api";
import { Cart, CartItem, AddToCartPayload } from "@/types";
import { APP_CONFIG } from "@/utils/constants";
import {
  MOCK_CART,
  MOCK_CART_ITEMS,
  createMockCart,
  addMockCartItem,
  updateMockCartItem,
  removeMockCartItem,
  clearMockCart,
  getMockCartByStore,
  updateMockCartNote,
  updateMockCartVoucher,
  updateMockCartAddress,
  updateMockCartDeliveryMethod,
} from "@/mock/cart.mock";

class CartService {
  // Get cart by store (or create new)
  async getOrCreateCart(
    userId: number,
    storeId: number
  ): Promise<{ cart: Cart; items: CartItem[] }> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      const existing = getMockCartByStore(userId, storeId);
      if (existing.cart) {
        return existing as { cart: Cart; items: CartItem[] };
      }
      const newCart = createMockCart(userId, storeId);
      return { cart: newCart, items: [] };
    }

    const response = await apiService.get<{ cart: Cart; items: CartItem[] }>(
      `/cart`,
      { storeId }
    );

    if (response.success && response.data) {
      return response.data;
    }

    return { cart: {} as Cart, items: [] };
  }

  // Get current cart
  async getCurrentCart(
    userId: number
  ): Promise<{ cart: Cart | null; items: CartItem[] }> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      if (!MOCK_CART) {
        return { cart: null, items: [] };
      }
      return { cart: MOCK_CART, items: MOCK_CART_ITEMS };
    }

    const response = await apiService.get<{ cart: Cart; items: CartItem[] }>(
      "/cart/current"
    );
    if (response.success && response.data) {
      return response.data;
    }
    return { cart: null, items: [] };
  }

  // Add item to cart
  async addItem(
    cartId: number,
    payload: AddToCartPayload
  ): Promise<CartItem | null> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      const newItem = addMockCartItem({
        cartId,
        productId: payload.productId,
        variantId: payload.variantId,
        quantity: payload.quantity,
        unitPrice: payload.unitPrice,
        note: payload.note,
        addonsJson: payload.addons,
      });
      return newItem;
    }

    const response = await apiService.post<CartItem>("/cart/items", payload);
    return response.success && response.data ? response.data : null;
  }

  // Update item quantity
  async updateItemQuantity(
    itemId: number,
    quantity: number
  ): Promise<CartItem | null> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      return updateMockCartItem(itemId, quantity);
    }

    const response = await apiService.put<CartItem>(`/cart/items/${itemId}`, {
      quantity,
    });
    return response.success && response.data ? response.data : null;
  }

  // Remove item
  async removeItem(itemId: number): Promise<boolean> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      return removeMockCartItem(itemId);
    }

    const response = await apiService.delete(`/cart/items/${itemId}`);
    return response.success;
  }

  // Update cart note
  async updateNote(cartId: number, note: string): Promise<boolean> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      updateMockCartNote(note);
      return true;
    }

    const response = await apiService.put(`/cart/${cartId}`, { note });
    return response.success;
  }

  // Update delivery method
  async updateDeliveryMethod(
    cartId: number,
    method: "DELIVERY" | "PICKUP"
  ): Promise<boolean> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      updateMockCartDeliveryMethod(method);
      return true;
    }

    const response = await apiService.put(`/cart/${cartId}`, {
      deliveryMethod: method,
    });
    return response.success;
  }

  // Apply voucher
  async applyVoucher(cartId: number, voucherId: number): Promise<boolean> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      updateMockCartVoucher(voucherId);
      return true;
    }

    const response = await apiService.put(`/cart/${cartId}/voucher`, {
      voucherId,
    });
    return response.success;
  }

  // Remove voucher
  async removeVoucher(cartId: number): Promise<boolean> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      updateMockCartVoucher(undefined);
      return true;
    }

    const response = await apiService.delete(`/cart/${cartId}/voucher`);
    return response.success;
  }

  // Clear cart
  async clearCart(cartId: number): Promise<boolean> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      clearMockCart();
      return true;
    }

    const response = await apiService.delete(`/cart/${cartId}`);
    return response.success;
  }

  // Get cart item count
  getItemCount(): number {
    if (APP_CONFIG.USE_MOCK_DATA) {
      return MOCK_CART_ITEMS.reduce((sum, item) => sum + item.quantity, 0);
    }
    return 0;
  }
}

export const cartService = new CartService();

import { apiService } from "./api";
import { Order, CreateOrderPayload, OrderItem, OrderStatus } from "@/types";
import { APP_CONFIG } from "@/utils/constants";
import {
  createMockOrder,
  getMockOrdersByUser,
  getMockOrderById,
  MOCK_ORDERS,
} from "@/mock/orders.mock";
import { MOCK_CART_ITEMS, clearMockCart } from "@/mock/cart.mock";
import {
  createMockOrderItems,
  getMockOrderItems,
} from "@/mock/order-items.mock";
import { MOCK_PRODUCTS, MOCK_PRODUCT_VARIANTS } from "@/mock/products.mock";

class OrderService {
  async createOrder(payload: CreateOrderPayload): Promise<Order | null> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      // Get cart items
      const cartItems = [...MOCK_CART_ITEMS]; // Copy để không bị clear mất data

      if (cartItems.length === 0) {
        console.error("Cart is empty");
        return null;
      }

      const subtotal = cartItems.reduce(
        (sum, item) => sum + item.unitPrice * item.quantity,
        0
      );
      const shippingFee = payload.deliveryMethod === "DELIVERY" ? 20000 : 0;
      const discountTotal = 0; // Calculate from voucher if any

      // Create order
      const newOrder = createMockOrder({
        userId: 1, // Mock user ID
        storeId: cartItems[0]?.cartId || 1, // Get from first cart item
        deliveryMethod: payload.deliveryMethod,
        shippingName: payload.shippingName,
        shippingPhone: payload.shippingPhone,
        shippingAddr: payload.shippingAddr,
        subtotal,
        discountTotal,
        shippingFee,
        totalAmount: subtotal + shippingFee - discountTotal,
        paymentMethod: payload.paymentMethod,
        paymentStatus: payload.paymentMethod === "COD" ? "UNPAID" : "UNPAID",
        orderStatus: "PENDING",
        noteUser: payload.noteUser,
      });

      console.log("Created order:", newOrder);

      // Create order items from cart
      const orderItems = cartItems.map((cartItem) => {
        // Find product info
        const product = MOCK_PRODUCTS.find((p) => p.id === cartItem.productId);
        const variant = cartItem.variantId
          ? MOCK_PRODUCT_VARIANTS.find((v) => v.id === cartItem.variantId)
          : undefined;

        return {
          orderId: newOrder.id,
          productId: cartItem.productId,
          productName: product?.name || "Unknown Product",
          variantName: variant?.variantName,
          unitPrice: cartItem.unitPrice,
          quantity: cartItem.quantity,
          lineTotal: cartItem.unitPrice * cartItem.quantity,
          addonsJson: cartItem.addonsJson?.map((addon) => ({
            name: addon.addonName,
            priceDelta: addon.priceDelta,
          })),
        };
      });

      createMockOrderItems(newOrder.id, orderItems);
      console.log("Created order items:", orderItems);

      // Clear cart after creating order
      clearMockCart();

      return newOrder;
    }

    const response = await apiService.post<Order>("/orders", payload);
    return response.success && response.data ? response.data : null;
  }

  async getOrdersByUser(userId: number): Promise<Order[]> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      return getMockOrdersByUser(userId);
    }

    const response = await apiService.get<Order[]>(`/users/${userId}/orders`);
    return response.success && response.data ? response.data : [];
  }

  async getOrderById(
    orderId: number
  ): Promise<{ order: Order; items: OrderItem[] } | null> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      console.log("Getting order by ID:", orderId);
      const order = getMockOrderById(orderId);
      console.log("Found order:", order);

      if (!order) {
        console.error("Order not found:", orderId);
        return null;
      }

      const items = getMockOrderItems(orderId);
      console.log("Found order items:", items);

      return { order, items };
    }

    const response = await apiService.get<{ order: Order; items: OrderItem[] }>(
      `/orders/${orderId}`
    );
    return response.success && response.data ? response.data : null;
  }

  async cancelOrder(orderId: number, reason?: string): Promise<boolean> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      const order = getMockOrderById(orderId);
      if (order) {
        order.orderStatus = "CANCELLED";
        order.noteMerchant = reason;
        order.updatedAt = new Date().toISOString();
        return true;
      }
      return false;
    }

    const response = await apiService.put(`/orders/${orderId}/cancel`, {
      reason,
    });
    return response.success;
  }

  async requestRefund(orderId: number, reason: string): Promise<boolean> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      const order = getMockOrderById(orderId);
      if (order) {
        order.orderStatus = "REFUND_REQUESTED";
        order.noteMerchant = reason;
        order.updatedAt = new Date().toISOString();
        return true;
      }
      return false;
    }

    const response = await apiService.post(`/orders/${orderId}/refund`, {
      reason,
    });
    return response.success;
  }

  // Get order status display info
  getOrderStatusInfo(status: OrderStatus) {
    const statusMap = {
      PENDING: {
        label: "Chờ xác nhận",
        color: "text-yellow-600",
        bgColor: "bg-yellow-50",
        icon: "zi-clock-1",
      },
      CONFIRMED: {
        label: "Đã xác nhận",
        color: "text-blue-600",
        bgColor: "bg-blue-50",
        icon: "zi-check-circle",
      },
      PREPARING: {
        label: "Đang chuẩn bị",
        color: "text-orange-600",
        bgColor: "bg-orange-50",
        icon: "zi-edit",
      },
      SHIPPING: {
        label: "Đang giao",
        color: "text-purple-600",
        bgColor: "bg-purple-50",
        icon: "zi-call-forwarding",
      },
      COMPLETED: {
        label: "Hoàn thành",
        color: "text-green-600",
        bgColor: "bg-green-50",
        icon: "zi-check-circle-solid",
      },
      CANCELLED: {
        label: "Đã hủy",
        color: "text-red-600",
        bgColor: "bg-red-50",
        icon: "zi-close-circle",
      },
      REFUND_REQUESTED: {
        label: "Yêu cầu hoàn tiền",
        color: "text-orange-600",
        bgColor: "bg-orange-50",
        icon: "zi-undo",
      },
      REFUNDED: {
        label: "Đã hoàn tiền",
        color: "text-gray-600",
        bgColor: "bg-gray-50",
        icon: "zi-check-circle",
      },
    };
    return statusMap[status] || statusMap.PENDING;
  }

  // Check if order can be cancelled
  canCancelOrder(order: Order): boolean {
    return ["PENDING", "CONFIRMED"].includes(order.orderStatus);
  }

  // Check if order can request refund
  canRequestRefund(order: Order): boolean {
    return (
      ["SHIPPING", "COMPLETED"].includes(order.orderStatus) &&
      order.paymentStatus === "PAID"
    );
  }
}

export const orderService = new OrderService();

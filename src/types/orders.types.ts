// Import từ common.types thay vì khai báo lại
import { DeliveryMethod, PaymentMethod } from "./common.types";

// Xóa các dòng này:
// export enum DeliveryMethod { ... }
// export enum PaymentMethod { ... }

export enum PaymentStatus {
  UNPAID = "UNPAID",
  PAID = "PAID",
  FAILED = "FAILED",
  REFUNDED = "REFUNDED",
}

export enum OrderStatus {
  PENDING = "PENDING",
  CONFIRMED = "CONFIRMED",
  PREPARING = "PREPARING",
  SHIPPING = "SHIPPING",
  COMPLETED = "COMPLETED",
  CANCELLED = "CANCELLED",
  REFUND_REQUESTED = "REFUND_REQUESTED",
  REFUNDED = "REFUNDED",
}

export interface Order {
  id: number;
  code: string;
  userId: number;
  storeId: number;
  deliveryMethod: DeliveryMethod; // Dùng từ common.types
  shippingName?: string;
  shippingPhone?: string;
  shippingAddr?: string;
  subtotal: number;
  discountTotal: number;
  shippingFee: number;
  totalAmount: number;
  voucherCode?: string;
  paymentMethod: PaymentMethod; // Dùng từ common.types
  paymentStatus: PaymentStatus;
  txnId?: string;
  paidAt?: string;
  orderStatus: OrderStatus;
  noteUser?: string;
  noteMerchant?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderPayload {
  cartId: number;
  deliveryMethod: DeliveryMethod;
  addressId?: number;
  shippingName?: string;
  shippingPhone?: string;
  shippingAddr?: string;
  paymentMethod: PaymentMethod;
  noteUser?: string;
}

import { Order, OrderStatus, PaymentStatus } from "@/types";

export const MOCK_ORDERS: Order[] = [
  {
    id: 1,
    code: "ORD20250125001",
    userId: 1,
    storeId: 1,
    deliveryMethod: "DELIVERY",
    shippingName: "Nguyễn Văn A",
    shippingPhone: "0901234567",
    shippingAddr: "123 Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh",
    subtotal: 85000,
    discountTotal: 0,
    shippingFee: 20000,
    totalAmount: 105000,
    paymentMethod: "COD",
    paymentStatus: "UNPAID",
    orderStatus: "PENDING",
    noteUser: "Giao trước 12h",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 2,
    code: "ORD20250124002",
    userId: 1,
    storeId: 1,
    deliveryMethod: "DELIVERY",
    shippingName: "Nguyễn Văn A",
    shippingPhone: "0901234567",
    shippingAddr: "123 Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh",
    subtotal: 120000,
    discountTotal: 20000,
    shippingFee: 20000,
    totalAmount: 120000,
    voucherCode: "SALE20",
    paymentMethod: "ZALOPAY",
    paymentStatus: "PAID",
    orderStatus: "SHIPPING",
    paidAt: new Date(Date.now() - 3600000).toISOString(),
    createdAt: new Date(Date.now() - 7200000).toISOString(),
    updatedAt: new Date(Date.now() - 1800000).toISOString(),
  },
  {
    id: 3,
    code: "ORD20250123003",
    userId: 1,
    storeId: 2,
    deliveryMethod: "PICKUP",
    subtotal: 78000,
    discountTotal: 0,
    shippingFee: 0,
    totalAmount: 78000,
    paymentMethod: "COD",
    paymentStatus: "PAID",
    orderStatus: "COMPLETED",
    paidAt: new Date(Date.now() - 86400000).toISOString(),
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

let nextOrderId = MOCK_ORDERS.length + 1;

export const createMockOrder = (
  order: Omit<Order, "id" | "code" | "createdAt" | "updatedAt">
): Order => {
  const newOrder: Order = {
    ...order,
    id: nextOrderId++,
    code: `ORD${Date.now()}${Math.random()
      .toString(36)
      .substring(2, 6)
      .toUpperCase()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  MOCK_ORDERS.push(newOrder);
  return newOrder;
};

export const getMockOrdersByUser = (userId: number): Order[] => {
  return MOCK_ORDERS.filter((order) => order.userId === userId).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
};

export const getMockOrderById = (orderId: number): Order | undefined => {
  return MOCK_ORDERS.find((order) => order.id === orderId);
};

import { OrderItem } from "@/types";

export const MOCK_ORDER_ITEMS: { [orderId: number]: OrderItem[] } = {};

export const createMockOrderItems = (
  orderId: number,
  items: Omit<OrderItem, "id">[]
): OrderItem[] => {
  const orderItems: OrderItem[] = items.map((item, index) => ({
    ...item,
    id: Date.now() + index,
  }));

  MOCK_ORDER_ITEMS[orderId] = orderItems;
  return orderItems;
};

export const getMockOrderItems = (orderId: number): OrderItem[] => {
  return MOCK_ORDER_ITEMS[orderId] || [];
};

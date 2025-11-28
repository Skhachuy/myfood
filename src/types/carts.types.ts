export interface Cart {
  id: number;
  userId: number;
  storeId: number;
  deliveryMethod: "DELIVERY" | "PICKUP";
  addressId?: number;
  note?: string;
  voucherId?: number;
  updatedAt: string;
  createdAt: string;
}

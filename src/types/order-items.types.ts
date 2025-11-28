export interface OrderItem {
  id: number;
  orderId: number;
  productId?: number;
  productName: string;
  variantName?: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  addonsJson?: Array<{
    name: string;
    priceDelta: number;
  }>;
}

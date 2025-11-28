export enum VoucherScope {
  GLOBAL = "GLOBAL",
  STORE = "STORE",
}

export enum VoucherDiscountType {
  PERCENT = "PERCENT",
  FIXED = "FIXED",
  FREESHIP = "FREESHIP",
}

export enum VoucherStatus {
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
}

export interface Voucher {
  id: number;
  code: string;
  scope: VoucherScope;
  storeId?: number;
  discountType: VoucherDiscountType;
  discountValue: number;
  maxDiscount?: number;
  minOrderTotal?: number;
  startAt: string;
  endAt: string;
  usageLimit?: number;
  usagePerUser?: number;
  status: VoucherStatus;
  createdAt: string;
}

export enum PreferredPayment {
  ZALOPAY = "ZALOPAY",
  COD = "COD",
}

export interface User {
  id: number;
  zaloUserId: string;
  displayName: string;
  avatarUrl?: string;
  phone?: string;
  email?: string;
  preferredPay: PreferredPayment;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateUserPayload {
  displayName?: string;
  phone?: string;
  email?: string;
  preferredPay?: PreferredPayment;
}

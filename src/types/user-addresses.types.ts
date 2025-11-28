export interface UserAddress {
  id: number;
  userId: number;
  label?: string;
  recipientName: string;
  recipientPhone: string;
  addressLine: string;
  ward?: string;
  district?: string;
  province?: string;
  lat?: number;
  lng?: number;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAddressPayload {
  label?: string;
  recipientName: string;
  recipientPhone: string;
  addressLine: string;
  ward?: string;
  district?: string;
  province?: string;
  lat?: number;
  lng?: number;
  isDefault?: boolean;
}

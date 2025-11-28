export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface Location {
  lat: number;
  lng: number;
}

export interface Address {
  addressLine: string;
  ward?: string;
  district?: string;
  province?: string;
  lat?: number;
  lng?: number;
}

export enum DeliveryMethod {
  DELIVERY = 'DELIVERY',
  PICKUP = 'PICKUP'
}

export enum PaymentMethod {
  ZALOPAY = 'ZALOPAY',
  COD = 'COD'
}
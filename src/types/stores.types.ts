export enum StoreType {
  CAFE = 'CAFE',
  FASTFOOD = 'FASTFOOD',
  RICE = 'RICE',
  TEA = 'TEA',
  OTHER = 'OTHER'
}

export enum StoreStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE'
}

export interface Store {
  id: number;
  name: string;
  slug: string;
  logoUrl?: string;
  coverUrl?: string;
  phone?: string;
  email?: string;
  addressLine: string;
  ward?: string;
  district?: string;
  province?: string;
  lat?: number;
  lng?: number;
  storeType: StoreType;
  priceLevel: number; // 1-4
  openTime: string; // HH:mm format
  closeTime: string;
  avgRating: number;
  ratingCount: number;
  isOpen: boolean;
  status: StoreStatus;
  distance?: number; // Calculated distance from user
  createdAt: string;
  updatedAt: string;
}

export interface StoreFilterParams extends PaginationParams {
  storeType?: StoreType;
  priceLevel?: number;
  minRating?: number;
  lat?: number;
  lng?: number;
  maxDistance?: number; // in km
  isOpen?: boolean;
  sortBy?: 'distance' | 'rating' | 'newest';
}

export interface StoreCategory {
  type: StoreType;
  label: string;
  icon: string;
}

import { PaginationParams } from './common.types';
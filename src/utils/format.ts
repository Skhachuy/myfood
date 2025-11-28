import { APP_CONFIG } from './constants';

export const formatCurrency = (amount: number): string => {
  return `${amount.toLocaleString('vi-VN')}${APP_CONFIG.CURRENCY}`;
};

export const formatDistance = (km: number): string => {
  if (km < 1) {
    return `${Math.round(km * 1000)}m`;
  }
  return `${km.toFixed(1)}km`;
};

export const formatRating = (rating: number): string => {
  return rating.toFixed(1);
};

export const formatTime = (time: string): string => {
  // time format: "HH:mm:ss" or "HH:mm"
  return time.substring(0, 5);
};

export const getPriceLevelSymbol = (level: number): string => {
  return '$'.repeat(Math.min(Math.max(level, 1), 4));
};
export enum NotificationType {
  ORDER = "ORDER",
  PROMOTION = "PROMOTION",
  SYSTEM = "SYSTEM",
}

export enum NotificationStatus {
  UNREAD = "UNREAD",
  READ = "READ",
}

export interface Notification {
  id: number;
  userId: number;
  type: NotificationType;
  title: string;
  message: string;
  imageUrl?: string;
  orderId?: number;
  storeId?: number;
  voucherId?: number;
  status: NotificationStatus;
  createdAt: string;
}

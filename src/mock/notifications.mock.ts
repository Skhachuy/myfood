import { Notification, NotificationType, NotificationStatus } from "@/types";

export let MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: 1,
    userId: 1,
    type: NotificationType.ORDER,
    title: "Đơn hàng đã được xác nhận",
    message: "Đơn hàng #ORD20250125001 đã được xác nhận và đang chuẩn bị.",
    orderId: 1,
    storeId: 1,
    status: NotificationStatus.UNREAD,
    createdAt: new Date(Date.now() - 1800000).toISOString(), // 30 mins ago
  },
  {
    id: 2,
    userId: 1,
    type: NotificationType.PROMOTION,
    title: "🎉 Giảm 50% cho đơn đầu tiên",
    message:
      "Chào mừng bạn đến với MyFood! Sử dụng mã NEWUSER để giảm 50% đơn hàng đầu tiên (tối đa 30k).",
    voucherId: 3,
    imageUrl:
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400",
    status: NotificationStatus.UNREAD,
    createdAt: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
  },
  {
    id: 3,
    userId: 1,
    type: NotificationType.ORDER,
    title: "Đơn hàng đang được giao",
    message:
      "Tài xế đang trên đường giao đơn hàng #ORD20250124002 đến bạn. Dự kiến 15 phút nữa.",
    orderId: 2,
    storeId: 1,
    status: NotificationStatus.READ,
    createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
  },
  {
    id: 4,
    userId: 1,
    type: NotificationType.ORDER,
    title: "Giao hàng thành công",
    message:
      "Đơn hàng #ORD20250123003 đã được giao thành công. Cảm ơn bạn đã sử dụng dịch vụ!",
    orderId: 3,
    storeId: 2,
    status: NotificationStatus.READ,
    createdAt: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
  },
  {
    id: 5,
    userId: 1,
    type: NotificationType.PROMOTION,
    title: "Flash Sale - Giảm 30% hôm nay",
    message:
      "Nhiều cửa hàng đang có chương trình Flash Sale với giảm giá lên đến 30%. Đừng bỏ lỡ!",
    imageUrl: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400",
    status: NotificationStatus.READ,
    createdAt: new Date(Date.now() - 259200000).toISOString(), // 3 days ago
  },
  {
    id: 6,
    userId: 1,
    type: NotificationType.SYSTEM,
    title: "Cập nhật ứng dụng",
    message:
      "Phiên bản mới 1.1.0 đã có mặt với nhiều tính năng thú vị. Cập nhật ngay!",
    status: NotificationStatus.READ,
    createdAt: new Date(Date.now() - 604800000).toISOString(), // 7 days ago
  },
];

export const markNotificationAsRead = (notificationId: number): void => {
  const notification = MOCK_NOTIFICATIONS.find((n) => n.id === notificationId);
  if (notification) {
    notification.status = NotificationStatus.READ;
  }
};

export const markAllNotificationsAsRead = (userId: number): void => {
  MOCK_NOTIFICATIONS.forEach((notification) => {
    if (notification.userId === userId) {
      notification.status = NotificationStatus.READ;
    }
  });
};

export const deleteNotification = (notificationId: number): void => {
  MOCK_NOTIFICATIONS = MOCK_NOTIFICATIONS.filter(
    (n) => n.id !== notificationId
  );
};

export const clearAllNotifications = (userId: number): void => {
  MOCK_NOTIFICATIONS = MOCK_NOTIFICATIONS.filter((n) => n.userId !== userId);
};

export const getMockNotifications = (userId: number): Notification[] => {
  return MOCK_NOTIFICATIONS.filter((n) => n.userId === userId).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
};

export const getUnreadCount = (userId: number): number => {
  return MOCK_NOTIFICATIONS.filter(
    (n) => n.userId === userId && n.status === NotificationStatus.UNREAD
  ).length;
};

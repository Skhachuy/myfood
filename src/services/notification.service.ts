import { apiService } from "./api";
import { Notification, NotificationStatus } from "@/types";
import { APP_CONFIG } from "@/utils/constants";
import {
  MOCK_NOTIFICATIONS,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  clearAllNotifications,
  getMockNotifications,
  getUnreadCount,
} from "@/mock/notifications.mock";

class NotificationService {
  async getNotifications(userId: number): Promise<Notification[]> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      return getMockNotifications(userId);
    }

    const response = await apiService.get<Notification[]>(
      `/users/${userId}/notifications`
    );
    return response.success && response.data ? response.data : [];
  }

  async getUnreadCount(userId: number): Promise<number> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      return getUnreadCount(userId);
    }

    const response = await apiService.get<{ count: number }>(
      `/users/${userId}/notifications/unread-count`
    );
    return response.success && response.data ? response.data.count : 0;
  }

  async markAsRead(notificationId: number): Promise<boolean> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      markNotificationAsRead(notificationId);
      return true;
    }

    const response = await apiService.put(
      `/notifications/${notificationId}/read`
    );
    return response.success;
  }

  async markAllAsRead(userId: number): Promise<boolean> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      markAllNotificationsAsRead(userId);
      return true;
    }

    const response = await apiService.put(
      `/users/${userId}/notifications/read-all`
    );
    return response.success;
  }

  async deleteNotification(notificationId: number): Promise<boolean> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      deleteNotification(notificationId);
      return true;
    }

    const response = await apiService.delete(
      `/notifications/${notificationId}`
    );
    return response.success;
  }

  async clearAll(userId: number): Promise<boolean> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      clearAllNotifications(userId);
      return true;
    }

    const response = await apiService.delete(`/users/${userId}/notifications`);
    return response.success;
  }

  getNotificationIcon(type: string): string {
    const icons: { [key: string]: string } = {
      ORDER: "zi-note",
      PROMOTION: "zi-star",
      SYSTEM: "zi-setting",
    };
    return icons[type] || "zi-notif";
  }

  getNotificationColor(type: string): { bg: string; text: string } {
    const colors: { [key: string]: { bg: string; text: string } } = {
      ORDER: { bg: "bg-blue-100", text: "text-blue-600" },
      PROMOTION: { bg: "bg-orange-100", text: "text-orange-600" },
      SYSTEM: { bg: "bg-gray-100", text: "text-gray-600" },
    };
    return colors[type] || { bg: "bg-gray-100", text: "text-gray-600" };
  }

  formatTimeAgo(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return "Vừa xong";
    if (diffMins < 60) return `${diffMins} phút trước`;
    if (diffHours < 24) return `${diffHours} giờ trước`;
    if (diffDays < 7) return `${diffDays} ngày trước`;
    return date.toLocaleDateString("vi-VN");
  }
}

export const notificationService = new NotificationService();
